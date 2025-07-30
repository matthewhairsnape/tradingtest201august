export interface Signal {
  id: string;
  ticker: string;
  title: string;
  description: string;
  confidence: number;
  memoryMatch: number;
  expectedRoi: string;
  sector: string;
  riskScore: number;
  positionSize: number;
  claudeReasoning: string;
  dataSources: Array<{ source: string; url?: string }>;
  status: 'active' | 'executed' | 'expired' | 'monitoring';
  createdAt: Date;
}

export interface Trade {
  id: string;
  signalId: string;
  ticker: string;
  action: 'buy' | 'sell';
  shares: number;
  price: number;
  totalValue: number;
  fees: number;
  status: 'pending' | 'executed' | 'failed' | 'cancelled';
  ibkrOrderId?: string;
  executedAt?: Date;
  createdAt: Date;
}

export interface Position {
  symbol: string;
  shares: number;
  avgCost: number;
  current: number;
  pl: number;
  signalDate: string;
  marketValue: number;
  unrealizedPL: number;
}

export interface PortfolioState {
  id: string;
  totalValue: number;
  cashBalance: number;
  positions: Position[];
  sectorAllocations: {
    defense: number;
    cybersecurity: number;
    rare_earths: number;
    infrastructure: number;
    cash: number;
  };
  dailyPl: number;
  weeklyRoi: number;
  riskScore: number;
  createdAt: Date;
}

export interface SystemMetrics {
  id: string;
  signalsToday: number;
  tradesExecuted: number;
  winRate: number;
  avgLatency: number; // in minutes
  activeDataSources: number;
  totalDataSources: number;
  date: Date;
}

export interface RiskMetrics {
  portfolioRiskScore: number;
  maxSectorExposure: number;
  maxSectorName: string;
  cashBuffer: number;
  alerts: Array<{
    type: 'info' | 'warning' | 'error';
    message: string;
  }>;
}

export interface AIInsights {
  memoryAccuracy: number;
  bestPerformingPattern: string;
  recentLearning: string;
  signalQueueSize: number;
}

export interface WebSocketMessage {
  type: 'signal_update' | 'portfolio_update' | 'metrics_update' | 'trade_update' | 'system_status';
  data: any;
  timestamp: number;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type SectorType = 'defense' | 'cybersecurity' | 'rare_earths' | 'infrastructure';
