import { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "../storage";

export interface WebSocketMessage {
  type: 'signal_update' | 'portfolio_update' | 'metrics_update' | 'trade_update' | 'system_status';
  data: any;
  timestamp: number;
}

export class TradingWebSocketService {
  private wss: WebSocketServer;
  private clients: Set<WebSocket>;

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.clients = new Set();
    this.setupWebSocket();
    this.startPeriodicUpdates();
  }

  private setupWebSocket() {
    this.wss.on('connection', (ws: WebSocket) => {
      console.log('New WebSocket connection established');
      this.clients.add(ws);

      // Send initial data
      this.sendInitialData(ws);

      ws.on('message', (message: string) => {
        try {
          const data = JSON.parse(message);
          this.handleClientMessage(ws, data);
        } catch (error) {
          console.error('Invalid WebSocket message:', error);
        }
      });

      ws.on('close', () => {
        console.log('WebSocket connection closed');
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });
    });
  }

  private async sendInitialData(ws: WebSocket) {
    try {
      // Send current signals
      const signals = await storage.getActiveSignals();
      this.sendToClient(ws, {
        type: 'signal_update',
        data: signals,
        timestamp: Date.now()
      });

      // Send portfolio state
      const portfolio = await storage.getCurrentPortfolioState();
      this.sendToClient(ws, {
        type: 'portfolio_update',
        data: portfolio,
        timestamp: Date.now()
      });

      // Send system metrics
      const metrics = await storage.getCurrentMetrics();
      this.sendToClient(ws, {
        type: 'metrics_update',
        data: metrics,
        timestamp: Date.now()
      });

    } catch (error) {
      console.error('Failed to send initial data:', error);
    }
  }

  private handleClientMessage(ws: WebSocket, message: any) {
    switch (message.type) {
      case 'subscribe':
        // Handle subscription preferences
        break;
      case 'execute_signal':
        // Handle signal execution request
        this.handleSignalExecution(message.signalId);
        break;
      default:
        console.log('Unknown WebSocket message type:', message.type);
    }
  }

  private async handleSignalExecution(signalId: string) {
    try {
      const signal = await storage.getSignalById(signalId);
      if (!signal) {
        throw new Error('Signal not found');
      }

      // Update signal status
      await storage.updateSignal(signalId, { status: 'executed' });

      // Broadcast the update
      this.broadcast({
        type: 'signal_update',
        data: { signalId, status: 'executed' },
        timestamp: Date.now()
      });

    } catch (error) {
      console.error('Signal execution failed:', error);
    }
  }

  private sendToClient(ws: WebSocket, message: WebSocketMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  public broadcast(message: WebSocketMessage) {
    this.clients.forEach(client => {
      this.sendToClient(client, message);
    });
  }

  public broadcastSignalUpdate(signals: any[]) {
    this.broadcast({
      type: 'signal_update',
      data: signals,
      timestamp: Date.now()
    });
  }

  public broadcastPortfolioUpdate(portfolio: any) {
    this.broadcast({
      type: 'portfolio_update',
      data: portfolio,
      timestamp: Date.now()
    });
  }

  public broadcastMetricsUpdate(metrics: any) {
    this.broadcast({
      type: 'metrics_update',
      data: metrics,
      timestamp: Date.now()
    });
  }

  public broadcastTradeUpdate(trade: any) {
    this.broadcast({
      type: 'trade_update',
      data: trade,
      timestamp: Date.now()
    });
  }

  private startPeriodicUpdates() {
    // Update metrics every 30 seconds
    setInterval(async () => {
      try {
        const metrics = await storage.getCurrentMetrics();
        if (metrics) {
          this.broadcastMetricsUpdate(metrics);
        }
      } catch (error) {
        console.error('Failed to broadcast periodic metrics update:', error);
      }
    }, 30000);

    // Update portfolio every minute
    setInterval(async () => {
      try {
        const portfolio = await storage.getCurrentPortfolioState();
        if (portfolio) {
          this.broadcastPortfolioUpdate(portfolio);
        }
      } catch (error) {
        console.error('Failed to broadcast periodic portfolio update:', error);
      }
    }, 60000);
  }
}

let wsService: TradingWebSocketService | null = null;

export function initializeWebSocket(server: Server): TradingWebSocketService {
  if (!wsService) {
    wsService = new TradingWebSocketService(server);
  }
  return wsService;
}

export function getWebSocketService(): TradingWebSocketService | null {
  return wsService;
}
