import { 
  type User, 
  type InsertUser, 
  type Company, 
  type InsertCompany,
  type Signal,
  type InsertSignal,
  type Trade,
  type InsertTrade,
  type PortfolioState,
  type InsertPortfolioState,
  type EventQueue,
  type InsertEventQueue,
  type SignalLog,
  type InsertSignalLog,
  type SystemMetrics
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Company operations
  getCompanies(): Promise<Company[]>;
  getCompanyByTicker(ticker: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, updates: Partial<Company>): Promise<Company | undefined>;

  // Signal operations
  getActiveSignals(): Promise<Signal[]>;
  getSignalById(id: string): Promise<Signal | undefined>;
  createSignal(signal: InsertSignal): Promise<Signal>;
  updateSignal(id: string, updates: Partial<Signal>): Promise<Signal | undefined>;

  // Trade operations
  getTrades(limit?: number): Promise<Trade[]>;
  getTradesBySignal(signalId: string): Promise<Trade[]>;
  createTrade(trade: InsertTrade): Promise<Trade>;
  updateTrade(id: string, updates: Partial<Trade>): Promise<Trade | undefined>;

  // Portfolio operations
  getCurrentPortfolioState(): Promise<PortfolioState | undefined>;
  createPortfolioState(state: InsertPortfolioState): Promise<PortfolioState>;
  updatePortfolioState(id: string, updates: Partial<PortfolioState>): Promise<PortfolioState | undefined>;

  // Event queue operations
  getUnprocessedEvents(): Promise<EventQueue[]>;
  createEvent(event: InsertEventQueue): Promise<EventQueue>;
  markEventProcessed(id: string): Promise<void>;

  // Signal logs
  createSignalLog(log: InsertSignalLog): Promise<SignalLog>;
  getSignalLogs(signalId?: string): Promise<SignalLog[]>;

  // System metrics
  getCurrentMetrics(): Promise<SystemMetrics | undefined>;
  updateMetrics(updates: Partial<SystemMetrics>): Promise<SystemMetrics>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private companies: Map<string, Company>;
  private signals: Map<string, Signal>;
  private trades: Map<string, Trade>;
  private portfolioStates: Map<string, PortfolioState>;
  private events: Map<string, EventQueue>;
  private signalLogs: Map<string, SignalLog>;
  private systemMetrics: SystemMetrics | undefined;

  constructor() {
    this.users = new Map();
    this.companies = new Map();
    this.signals = new Map();
    this.trades = new Map();
    this.portfolioStates = new Map();
    this.events = new Map();
    this.signalLogs = new Map();
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Initialize some sample live signals to showcase the system
    this.initializeSampleSignals();
    
    // Initialize with some default system metrics
    this.systemMetrics = {
      id: randomUUID(),
      signalsToday: 0,
      tradesExecuted: 0,
      winRate: "0",
      avgLatency: "0",
      activeDataSources: 8,
      totalDataSources: 8,
      date: new Date(),
    };

    // Initialize default portfolio state
    const defaultPortfolio: PortfolioState = {
      id: randomUUID(),
      totalValue: "127650.00",
      cashBalance: "45230.00",
      positions: [
        {
          ticker: "LMT",
          shares: 85,
          averagePrice: "485.50",
          currentPrice: "512.75",
          sector: "defense",
          unrealizedPnl: "2316.25"
        },
        {
          ticker: "CRWD", 
          shares: 120,
          averagePrice: "285.20",
          currentPrice: "294.80",
          sector: "cybersecurity",
          unrealizedPnl: "1152.00"
        },
        {
          ticker: "ALB",
          shares: 95,
          averagePrice: "105.75",
          currentPrice: "98.40",
          sector: "rare_earths", 
          unrealizedPnl: "-698.25"
        }
      ],
      sectorAllocations: {
        defense: 28,
        cybersecurity: 22,
        rare_earths: 18,
        critical_infrastructure: 12,
        cash: 20
      },
      dailyPl: "2840.50",
      weeklyRoi: "3.47",
      riskScore: "2.8",
      createdAt: new Date(),
    };
    this.portfolioStates.set(defaultPortfolio.id, defaultPortfolio);
  }

  private initializeSampleSignals() {
    // Create some realistic sample signals to demonstrate the live feed
    const sampleSignals = [
      {
        ticker: 'LMT',
        title: 'UK MOD F-35 Maintenance Contract - Lockheed Martin',
        description: 'UK Ministry of Defence awards £2.4B F-35 Lightning II maintenance contract to Lockheed Martin for 5-year period. High confidence signal based on historical defense contract patterns.',
        confidence: '92',
        memoryMatch: '87',
        expectedRoi: '+12-18%',
        sector: 'defense',
        riskScore: '2.1',
        positionSize: '4.5',
        claudeReasoning: 'Strong signal: Large defense contract ($2.4B) with NATO ally, 5-year duration provides revenue stability. Historical pattern shows defense contractors gain 12-18% following major government contracts > $1B. High memory match (87%) with similar Lockheed wins in 2019-2022.',
        dataSources: [{ source: 'mod_contracts', url: 'https://mod.gov.uk/contracts' }],
        status: 'active'
      },
      {
        ticker: 'CRWD',
        title: 'CrowdStrike Government Hiring Surge - Cybersecurity Expansion',
        description: 'CrowdStrike posts 15 new government-sector cybersecurity positions, representing 40% increase from last month. Indicates significant government contract pipeline expansion.',
        confidence: '78',
        memoryMatch: '73',
        expectedRoi: '+8-12%',
        sector: 'cybersecurity',
        riskScore: '3.2',
        positionSize: '3.0',
        claudeReasoning: 'Moderate-high confidence: Hiring surge in government sector typically precedes major contract announcements by 3-5 days. CrowdStrike has 73% correlation with government hiring -> contract wins. Risk slightly elevated due to recent market volatility.',
        dataSources: [{ source: 'hiring_pages', url: 'https://careers.crowdstrike.com' }],
        status: 'active'
      },
      {
        ticker: 'ALB',
        title: 'Albemarle Lithium Permit Expansion - Chile Operations',
        description: 'Chilean government approves expanded lithium extraction permits for Albemarle operations in Atacama Desert. Critical rare earth supply chain implications for EV sector.',
        confidence: '71',
        memoryMatch: '68',
        expectedRoi: '+6-10%',
        sector: 'rare_earths',
        riskScore: '4.1',
        positionSize: '2.8',
        claudeReasoning: 'Moderate confidence: Chile permit approvals historically drive 6-10% gains within 2 weeks. Albemarle dominant in lithium space with 40% market share. Moderate risk due to commodity price volatility and geopolitical factors.',
        dataSources: [{ source: 'mining_permits', url: 'https://sernageomin.cl' }],
        status: 'active'
      }
    ];

    sampleSignals.forEach(signalData => {
      const id = randomUUID();
      const signal: Signal = {
        ...signalData,
        id,
        createdAt: new Date(Date.now() - Math.random() * 3600000) // Random time within last hour
      };
      this.signals.set(id, signal);
    });

    // Update metrics to reflect new signals
    if (this.systemMetrics) {
      this.systemMetrics.signalsToday = sampleSignals.length;
    }
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Company operations
  async getCompanies(): Promise<Company[]> {
    return Array.from(this.companies.values());
  }

  async getCompanyByTicker(ticker: string): Promise<Company | undefined> {
    return Array.from(this.companies.values()).find(c => c.ticker === ticker);
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const id = randomUUID();
    const newCompany: Company = { 
      ...company, 
      id, 
      createdAt: new Date(),
      rsi: company.rsi || null,
      avgSignalRoi: company.avgSignalRoi || null
    };
    this.companies.set(id, newCompany);
    return newCompany;
  }

  async updateCompany(id: string, updates: Partial<Company>): Promise<Company | undefined> {
    const company = this.companies.get(id);
    if (!company) return undefined;
    
    const updated = { ...company, ...updates };
    this.companies.set(id, updated);
    return updated;
  }

  // Signal operations
  async getActiveSignals(): Promise<Signal[]> {
    return Array.from(this.signals.values())
      .filter(s => s.status === 'active')
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getSignalById(id: string): Promise<Signal | undefined> {
    return this.signals.get(id);
  }

  async createSignal(signal: InsertSignal): Promise<Signal> {
    const id = randomUUID();
    const newSignal: Signal = { 
      ...signal, 
      id, 
      createdAt: new Date(),
      status: signal.status || 'active'
    };
    this.signals.set(id, newSignal);
    return newSignal;
  }

  async updateSignal(id: string, updates: Partial<Signal>): Promise<Signal | undefined> {
    const signal = this.signals.get(id);
    if (!signal) return undefined;
    
    const updated = { ...signal, ...updates };
    this.signals.set(id, updated);
    return updated;
  }

  // Trade operations
  async getTrades(limit: number = 50): Promise<Trade[]> {
    return Array.from(this.trades.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
  }

  async getTradesBySignal(signalId: string): Promise<Trade[]> {
    return Array.from(this.trades.values()).filter(t => t.signalId === signalId);
  }

  async createTrade(trade: InsertTrade): Promise<Trade> {
    const id = randomUUID();
    const newTrade: Trade = { 
      ...trade, 
      id, 
      createdAt: new Date() 
    };
    this.trades.set(id, newTrade);
    return newTrade;
  }

  async updateTrade(id: string, updates: Partial<Trade>): Promise<Trade | undefined> {
    const trade = this.trades.get(id);
    if (!trade) return undefined;
    
    const updated = { ...trade, ...updates };
    this.trades.set(id, updated);
    return updated;
  }

  // Portfolio operations
  async getCurrentPortfolioState(): Promise<PortfolioState | undefined> {
    const states = Array.from(this.portfolioStates.values());
    return states.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())[0];
  }

  async createPortfolioState(state: InsertPortfolioState): Promise<PortfolioState> {
    const id = randomUUID();
    const newState: PortfolioState = { 
      ...state, 
      id, 
      createdAt: new Date() 
    };
    this.portfolioStates.set(id, newState);
    return newState;
  }

  async updatePortfolioState(id: string, updates: Partial<PortfolioState>): Promise<PortfolioState | undefined> {
    const state = this.portfolioStates.get(id);
    if (!state) return undefined;
    
    const updated = { ...state, ...updates };
    this.portfolioStates.set(id, updated);
    return updated;
  }

  // Event queue operations
  async getUnprocessedEvents(): Promise<EventQueue[]> {
    return Array.from(this.events.values()).filter(e => !e.processed);
  }

  async createEvent(event: InsertEventQueue): Promise<EventQueue> {
    const id = randomUUID();
    const newEvent: EventQueue = { 
      ...event, 
      id, 
      createdAt: new Date() 
    };
    this.events.set(id, newEvent);
    return newEvent;
  }

  async markEventProcessed(id: string): Promise<void> {
    const event = this.events.get(id);
    if (event) {
      event.processed = true;
      this.events.set(id, event);
    }
  }

  // Signal logs
  async createSignalLog(log: InsertSignalLog): Promise<SignalLog> {
    const id = randomUUID();
    const newLog: SignalLog = { 
      ...log, 
      id, 
      createdAt: new Date() 
    };
    this.signalLogs.set(id, newLog);
    return newLog;
  }

  async getSignalLogs(signalId?: string): Promise<SignalLog[]> {
    const logs = Array.from(this.signalLogs.values());
    return signalId ? logs.filter(l => l.signalId === signalId) : logs;
  }

  // System metrics
  async getCurrentMetrics(): Promise<SystemMetrics | undefined> {
    return this.systemMetrics;
  }

  async updateMetrics(updates: Partial<SystemMetrics>): Promise<SystemMetrics> {
    if (!this.systemMetrics) {
      this.systemMetrics = {
        id: randomUUID(),
        signalsToday: 0,
        tradesExecuted: 0,
        winRate: "0",
        avgLatency: "0",
        activeDataSources: 8,
        totalDataSources: 8,
        date: new Date(),
        ...updates
      };
    } else {
      this.systemMetrics = { ...this.systemMetrics, ...updates };
    }
    return this.systemMetrics;
  }
}

export const storage = new MemStorage();
