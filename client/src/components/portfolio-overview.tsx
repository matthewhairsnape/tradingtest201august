import { useQuery } from '@tanstack/react-query';
import { useWebSocket } from '@/hooks/use-websocket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useEffect, useState } from 'react';
import type { PortfolioState, Trade, Position } from '@/types/trading';

export default function PortfolioOverview() {
  const [portfolio, setPortfolio] = useState<PortfolioState | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const { subscribe } = useWebSocket();

  const { data: initialPortfolio } = useQuery<PortfolioState>({
    queryKey: ['/api/portfolio'],
    refetchInterval: 60000,
  });

  const { data: initialTrades } = useQuery<Trade[]>({
    queryKey: ['/api/trades'],
    refetchInterval: 30000,
  });

  // Update portfolio when initial data loads
  useEffect(() => {
    if (initialPortfolio) {
      setPortfolio(initialPortfolio);
    }
  }, [initialPortfolio]);

  useEffect(() => {
    if (initialTrades) {
      setTrades(initialTrades);
    }
  }, [initialTrades]);

  // Subscribe to WebSocket updates
  useEffect(() => {
    const unsubscribePortfolio = subscribe('portfolio_update', (newPortfolio: PortfolioState) => {
      setPortfolio(newPortfolio);
    });

    const unsubscribeTrades = subscribe('trade_update', (newTrade: Trade) => {
      setTrades(prev => [newTrade, ...prev.slice(0, 9)]); // Keep latest 10 trades
    });

    return () => {
      unsubscribePortfolio();
      unsubscribeTrades();
    };
  }, [subscribe]);

  const formatCurrency = (value: string | number | undefined) => {
    if (!value) return '$0';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(num);
  };

  // Mock positions for display (in real app, these would come from IBKR)
  const mockPositions: Position[] = [
    {
      symbol: 'LMT',
      shares: 25,
      avgCost: 452.30,
      current: 468.75,
      pl: 411.25,
      signalDate: 'Jan 12',
      marketValue: 11718.75,
      unrealizedPL: 411.25
    },
    {
      symbol: 'CRWD',
      shares: 15,
      avgCost: 284.50,
      current: 291.20,
      pl: 100.50,
      signalDate: 'Jan 10',
      marketValue: 4368.00,
      unrealizedPL: 100.50
    },
    {
      symbol: 'MP',
      shares: 50,
      avgCost: 41.80,
      current: 39.25,
      pl: -127.50,
      signalDate: 'Jan 8',
      marketValue: 1962.50,
      unrealizedPL: -127.50
    }
  ];

  const sectorAllocations = portfolio?.sectorAllocations || {
    defense: 28,
    cybersecurity: 22,
    rare_earths: 18,
    cash: 32
  };

  const getSectorColor = (sector: string) => {
    switch (sector) {
      case 'defense': return 'bg-blue-500';
      case 'cybersecurity': return 'bg-purple-500';
      case 'rare_earths': return 'bg-green-500';
      case 'cash': return 'bg-slate-400';
      default: return 'bg-slate-500';
    }
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader className="border-b border-slate-700">
        <CardTitle className="text-white">Portfolio Overview</CardTitle>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Portfolio Value Chart Placeholder */}
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-4">Portfolio Value (7 Days)</h3>
            <div className="h-32 bg-slate-700 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">
                  {formatCurrency(portfolio?.totalValue)}
                </div>
                <div className={`text-sm ${parseFloat(portfolio?.weeklyRoi?.toString() || '0') >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {parseFloat(portfolio?.weeklyRoi?.toString() || '0') >= 0 ? '+' : ''}
                  {parseFloat(portfolio?.weeklyRoi?.toString() || '0').toFixed(2)}% this week
                </div>
              </div>
            </div>
          </div>
          
          {/* Sector Allocation */}
          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-4">Sector Allocation</h3>
            <div className="space-y-3">
              {Object.entries(sectorAllocations).map(([sector, percentage]) => (
                <div key={sector} className="flex items-center justify-between">
                  <span className="text-sm text-slate-300 capitalize">{sector}</span>
                  <div className="flex items-center space-x-2">
                    <Progress 
                      value={percentage} 
                      className="w-16 h-2"
                    />
                    <span className="text-xs font-mono text-slate-400 w-8">
                      {percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Positions */}
        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-4">Active Positions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="text-xs text-slate-400 border-b border-slate-700">
                  <th className="text-left py-2">Symbol</th>
                  <th className="text-left py-2">Shares</th>
                  <th className="text-left py-2">Avg Cost</th>
                  <th className="text-left py-2">Current</th>
                  <th className="text-left py-2">P&L</th>
                  <th className="text-left py-2">Signal Date</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {mockPositions.map((position) => (
                  <tr key={position.symbol} className="border-b border-slate-700">
                    <td className="py-2 font-mono font-medium text-white">
                      {position.symbol}
                    </td>
                    <td className="py-2 font-mono text-slate-300">
                      {position.shares}
                    </td>
                    <td className="py-2 font-mono text-slate-300">
                      ${position.avgCost.toFixed(2)}
                    </td>
                    <td className="py-2 font-mono text-slate-300">
                      ${position.current.toFixed(2)}
                    </td>
                    <td className={`py-2 font-mono ${position.pl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {position.pl >= 0 ? '+' : ''}${position.pl.toFixed(2)}
                    </td>
                    <td className="py-2 text-slate-400">
                      {position.signalDate}
                    </td>
                  </tr>
                ))}
                
                {mockPositions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-slate-400">
                      No active positions
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
