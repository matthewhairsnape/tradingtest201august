import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ChartLine, Power, User } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import type { SystemMetrics, PortfolioState } from '@/types/trading';

export default function Header() {
  const [autoTradingEnabled, setAutoTradingEnabled] = useState(true);
  const { toast } = useToast();

  const { data: metrics } = useQuery<SystemMetrics>({
    queryKey: ['/api/metrics'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: portfolio } = useQuery<PortfolioState>({
    queryKey: ['/api/portfolio'],
    refetchInterval: 60000, // Refresh every minute
  });

  const handleKillSwitch = async () => {
    try {
      await apiRequest('POST', '/api/trading/toggle', { enabled: false });
      setAutoTradingEnabled(false);
      toast({
        title: "KILL SWITCH ACTIVATED",
        description: "All automated trading has been disabled",
        variant: "destructive",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to activate kill switch",
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (value: string | number | undefined) => {
    if (!value) return '$0';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatPercentage = (value: string | number | undefined) => {
    if (!value) return '0%';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    const sign = num >= 0 ? '+' : '';
    return `${sign}${num.toFixed(2)}%`;
  };

  const weeklyROI = portfolio?.weeklyRoi ? parseFloat(portfolio.weeklyRoi.toString()) : 0;
  const totalPL = portfolio?.dailyPl ? parseFloat(portfolio.dailyPl.toString()) : 0;

  return (
    <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* System Logo and Status */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <ChartLine className="text-white" size={16} />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">RAW SIGNAL v2</h1>
                <div className="flex items-center space-x-2">
                  <div className={`status-dot ${autoTradingEnabled ? 'status-active' : 'status-error'}`} />
                  <span className="text-xs text-slate-400">
                    {autoTradingEnabled ? 'Live Trading Active' : 'Trading Disabled'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Metrics Header */}
          <div className="flex items-center space-x-8">
            <div className="text-center">
              <div className="text-xs text-slate-400 uppercase tracking-wide">Weekly ROI</div>
              <div className={`text-xl font-semibold ${weeklyROI >= 0 ? 'metric-positive' : 'metric-negative'}`}>
                {formatPercentage(weeklyROI)}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-slate-400 uppercase tracking-wide">Total P&L</div>
              <div className={`text-xl font-semibold font-mono ${totalPL >= 0 ? 'metric-positive' : 'metric-negative'}`}>
                {formatCurrency(Math.abs(totalPL))}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-slate-400 uppercase tracking-wide">Active Signals</div>
              <div className="text-xl font-semibold text-primary">
                {metrics?.signalsToday || 0}
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-xs text-slate-400 uppercase tracking-wide">Signal Latency</div>
              <div className="text-xl font-semibold text-slate-300 font-mono">
                {metrics?.avgLatency ? `${metrics.avgLatency}m` : '0m'}
              </div>
            </div>
          </div>

          {/* User Controls */}
          <div className="flex items-center space-x-4">
            <Button 
              onClick={handleKillSwitch}
              variant="destructive"
              size="sm"
              className="bg-red-600 hover:bg-red-700"
              disabled={!autoTradingEnabled}
            >
              <Power className="mr-2" size={16} />
              Kill Switch
            </Button>
            
            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
              <User className="text-slate-300" size={16} />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
