import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { claudeService } from "./services/claude";
import { ibkrService } from "./services/ibkr";
import { scraperService } from "./services/scrapers";
import { initializeWebSocket, getWebSocketService } from "./services/websocket";
import { insertSignalSchema, insertTradeSchema, insertCompanySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Initialize WebSocket service
  const wsService = initializeWebSocket(httpServer);
  
  // Health check
  app.get("/api/health", async (req, res) => {
    const health = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      services: {
        claude: !!process.env.ANTHROPIC_API_KEY || !!process.env.CLAUDE_API_KEY,
        ibkr: ibkrService.isConnected(),
        scrapers: scraperService.isEnabled(),
        websocket: !!wsService
      }
    };
    res.json(health);
  });

  // Get active signals
  app.get("/api/signals", async (req, res) => {
    try {
      const signals = await storage.getActiveSignals();
      res.json(signals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch signals" });
    }
  });

  // Get signal by ID
  app.get("/api/signals/:id", async (req, res) => {
    try {
      const signal = await storage.getSignalById(req.params.id);
      if (!signal) {
        return res.status(404).json({ error: "Signal not found" });
      }
      res.json(signal);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch signal" });
    }
  });

  // Execute signal (create trade)
  app.post("/api/signals/:id/execute", async (req, res) => {
    try {
      const signal = await storage.getSignalById(req.params.id);
      if (!signal) {
        return res.status(404).json({ error: "Signal not found" });
      }

      if (signal.status !== 'active') {
        return res.status(400).json({ error: "Signal is not active" });
      }

      // Get current portfolio state to calculate position size
      const portfolio = await storage.getCurrentPortfolioState();
      if (!portfolio) {
        return res.status(500).json({ error: "Portfolio state not found" });
      }

      // Calculate shares based on position size percentage
      const portfolioValue = parseFloat(portfolio.totalValue);
      const positionValue = portfolioValue * (parseFloat(signal.positionSize || "0") / 100);
      
      // Get current market price (simulate for now)
      const marketData = await ibkrService.getMarketData(signal.ticker);
      const shares = Math.floor(positionValue / marketData.price);

      if (shares <= 0) {
        return res.status(400).json({ error: "Insufficient funds for position" });
      }

      // Place order with IBKR
      const order = await ibkrService.placeOrder(signal.ticker, 'BUY', shares);

      // Create trade record
      const trade = await storage.createTrade({
        signalId: signal.id,
        ticker: signal.ticker,
        action: 'buy',
        shares,
        price: marketData.price.toString(),
        totalValue: (shares * marketData.price).toString(),
        ibkrOrderId: order.orderId,
        status: 'pending'
      });

      // Update signal status
      await storage.updateSignal(signal.id, { status: 'executed' });

      // Broadcast updates
      wsService.broadcastTradeUpdate(trade);
      const updatedSignals = await storage.getActiveSignals();
      wsService.broadcastSignalUpdate(updatedSignals);

      res.json({ trade, order });

    } catch (error) {
      console.error("Signal execution failed:", error);
      res.status(500).json({ error: (error as Error).message || "Failed to execute signal" });
    }
  });

  // Get portfolio state
  app.get("/api/portfolio", async (req, res) => {
    try {
      const portfolio = await storage.getCurrentPortfolioState();
      if (!portfolio) {
        return res.status(404).json({ error: "Portfolio not found" });
      }
      res.json(portfolio);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch portfolio" });
    }
  });

  // Get trades
  app.get("/api/trades", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const trades = await storage.getTrades(limit);
      res.json(trades);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trades" });
    }
  });

  // Get system metrics
  app.get("/api/metrics", async (req, res) => {
    try {
      const metrics = await storage.getCurrentMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch metrics" });
    }
  });

  // Get companies
  app.get("/api/companies", async (req, res) => {
    try {
      const companies = await storage.getCompanies();
      res.json(companies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch companies" });
    }
  });

  // Create company
  app.post("/api/companies", async (req, res) => {
    try {
      const validatedData = insertCompanySchema.parse(req.body);
      const company = await storage.createCompany(validatedData);
      res.status(201).json(company);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid company data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create company" });
    }
  });

  // Manual signal creation (for testing)
  app.post("/api/signals", async (req, res) => {
    try {
      const validatedData = insertSignalSchema.parse(req.body);
      const signal = await storage.createSignal(validatedData);
      
      // Broadcast new signal
      const signals = await storage.getActiveSignals();
      wsService.broadcastSignalUpdate(signals);
      
      res.status(201).json(signal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid signal data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create signal" });
    }
  });

  // Run scrapers manually
  app.post("/api/scrapers/run", async (req, res) => {
    try {
      console.log("Running scrapers manually...");
      const events = await scraperService.runAllScrapers();
      
      // Process events and generate signals
      let signalsGenerated = 0;
      
      for (const event of events) {
        // Store event in queue
        await storage.createEvent({
          source: event.source,
          rawData: event,
          processed: false
        });

        // Generate signal using Claude
        try {
          const portfolio = await storage.getCurrentPortfolioState();
          const memoryContext = {
            similarEvents: [],
            sectorHistory: {
              sector: event.sector,
              avgRoi: 0.08,
              winRate: 0.75,
              patterns: []
            }
          };

          const evaluation = await claudeService.evaluateSignal(event, memoryContext, portfolio);
          
          if (evaluation.recommendation === 'execute' && evaluation.confidence >= 70) {
            const title = await claudeService.generateSignalTitle(event);
            const description = await claudeService.generateSignalDescription(event, evaluation);
            
            const signal = await storage.createSignal({
              ticker: event.ticker || 'UNKNOWN',
              title,
              description,
              confidence: evaluation.confidence.toString(),
              memoryMatch: evaluation.memoryMatch.toString(),
              expectedRoi: evaluation.expectedRoi,
              sector: event.sector,
              riskScore: evaluation.riskScore.toString(),
              positionSize: evaluation.positionSize.toString(),
              claudeReasoning: evaluation.reasoning,
              dataSources: [{ source: event.source, url: event.url }],
              status: 'active'
            });

            signalsGenerated++;
            console.log(`Generated signal: ${signal.title}`);
          }
        } catch (error) {
          console.error(`Failed to process event from ${event.source}:`, error);
        }
      }

      // Update metrics
      const currentMetrics = await storage.getCurrentMetrics();
      if (currentMetrics) {
        await storage.updateMetrics({
          signalsToday: (currentMetrics.signalsToday || 0) + signalsGenerated
        });
      }

      // Broadcast updates
      const signals = await storage.getActiveSignals();
      wsService.broadcastSignalUpdate(signals);

      res.json({ 
        eventsScraped: events.length, 
        signalsGenerated: signalsGenerated,
        events 
      });

    } catch (error) {
      console.error("Scraper run failed:", error);
      res.status(500).json({ error: "Failed to run scrapers" });
    }
  });

  // Toggle auto trading
  app.post("/api/trading/toggle", async (req, res) => {
    try {
      const { enabled } = req.body;
      
      if (enabled) {
        console.log("Auto trading enabled");
      } else {
        console.log("Auto trading disabled - KILL SWITCH ACTIVATED");
      }

      // Broadcast system status update
      wsService.broadcast({
        type: 'system_status',
        data: { autoTradingEnabled: enabled },
        timestamp: Date.now()
      });

      res.json({ autoTradingEnabled: enabled });

    } catch (error) {
      res.status(500).json({ error: "Failed to toggle auto trading" });
    }
  });

  // Get IBKR account info
  app.get("/api/ibkr/account", async (req, res) => {
    try {
      const accountInfo = await ibkrService.getAccountSummary();
      res.json(accountInfo);
    } catch (error) {
      res.status(500).json({ error: "Failed to get account info" });
    }
  });

  // Start periodic scraping (every 5 minutes)
  setInterval(async () => {
    try {
      console.log("Running periodic scrapers...");
      const events = await scraperService.runAllScrapers();
      
      if (events.length > 0) {
        console.log(`Periodic scrape found ${events.length} events`);
        // Process events similar to manual run but without response
        // This would trigger signal generation and broadcasts
      }
    } catch (error) {
      console.error("Periodic scraping failed:", error);
    }
  }, 5 * 60 * 1000); // 5 minutes

  return httpServer;
}
