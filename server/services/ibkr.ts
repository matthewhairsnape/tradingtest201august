export interface IBKRPosition {
  symbol: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  unrealizedPL: number;
  marketValue: number;
}

export interface IBKROrder {
  orderId: string;
  symbol: string;
  action: 'BUY' | 'SELL';
  quantity: number;
  orderType: 'MKT' | 'LMT';
  limitPrice?: number;
  status: 'Submitted' | 'Filled' | 'Cancelled' | 'Rejected';
}

export class IBKRService {
  private connected: boolean = false;
  private paperTrading: boolean = true;

  constructor() {
    this.initialize();
  }

  private async initialize() {
    try {
      // Initialize IBKR connection
      // For now, simulate connection since actual IBKR API requires special setup
      console.log('Initializing IBKR connection...');
      this.connected = true;
      console.log('IBKR connection established (paper trading mode)');
    } catch (error) {
      console.error('IBKR initialization failed:', error);
      this.connected = false;
    }
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public isPaperTrading(): boolean {
    return this.paperTrading;
  }

  async placeOrder(
    symbol: string,
    action: 'BUY' | 'SELL',
    quantity: number,
    orderType: 'MKT' | 'LMT' = 'MKT',
    limitPrice?: number
  ): Promise<IBKROrder> {
    if (!this.connected) {
      throw new Error('IBKR not connected');
    }

    try {
      // Simulate order placement
      const orderId = `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const order: IBKROrder = {
        orderId,
        symbol,
        action,
        quantity,
        orderType,
        limitPrice,
        status: 'Submitted'
      };

      console.log(`Placing ${this.paperTrading ? 'paper' : 'live'} order:`, order);

      // Simulate order processing delay
      setTimeout(() => {
        order.status = 'Filled';
        console.log(`Order ${orderId} filled`);
      }, 2000);

      return order;

    } catch (error) {
      console.error('Order placement failed:', error);
      throw new Error(`Failed to place order: ${error.message}`);
    }
  }

  async getPositions(): Promise<IBKRPosition[]> {
    if (!this.connected) {
      throw new Error('IBKR not connected');
    }

    try {
      // Simulate positions - in real implementation, this would fetch from IBKR
      const positions: IBKRPosition[] = [];
      
      return positions;

    } catch (error) {
      console.error('Failed to get positions:', error);
      throw new Error(`Failed to get positions: ${error.message}`);
    }
  }

  async getAccountSummary(): Promise<{
    totalCashValue: number;
    netLiquidation: number;
    grossPositionValue: number;
    dayTradesRemaining: number;
  }> {
    if (!this.connected) {
      throw new Error('IBKR not connected');
    }

    try {
      // Simulate account summary
      return {
        totalCashValue: 70000,
        netLiquidation: 100000,
        grossPositionValue: 30000,
        dayTradesRemaining: 3
      };

    } catch (error) {
      console.error('Failed to get account summary:', error);
      throw new Error(`Failed to get account summary: ${error.message}`);
    }
  }

  async cancelOrder(orderId: string): Promise<boolean> {
    if (!this.connected) {
      throw new Error('IBKR not connected');
    }

    try {
      console.log(`Cancelling order ${orderId}`);
      return true;

    } catch (error) {
      console.error('Order cancellation failed:', error);
      return false;
    }
  }

  async getMarketData(symbol: string): Promise<{
    symbol: string;
    price: number;
    change: number;
    changePercent: number;
    volume: number;
    timestamp: Date;
  }> {
    if (!this.connected) {
      throw new Error('IBKR not connected');
    }

    try {
      // Simulate market data - in real implementation, this would fetch live data
      const basePrice = Math.random() * 100 + 50; // Random price between 50-150
      const change = (Math.random() - 0.5) * 10; // Random change -5 to +5
      
      return {
        symbol,
        price: Number(basePrice.toFixed(2)),
        change: Number(change.toFixed(2)),
        changePercent: Number(((change / basePrice) * 100).toFixed(2)),
        volume: Math.floor(Math.random() * 1000000),
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Failed to get market data:', error);
      throw new Error(`Failed to get market data: ${error.message}`);
    }
  }

  async enablePaperTrading(enable: boolean = true) {
    this.paperTrading = enable;
    console.log(`Paper trading ${enable ? 'enabled' : 'disabled'}`);
  }
}

export const ibkrService = new IBKRService();
