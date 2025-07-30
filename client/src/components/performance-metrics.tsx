import { useQuery } from '@tanstack/react-query';
import { useWebSocket } from '@/hooks/use-websocket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { SystemMetrics } from '@/types/trading';

export default function PerformanceMetrics() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const { subscribe } = useWebSocket();

  const { data: initialMetrics } = useQuery<SystemMetrics>({
    queryKey: ['/api/metrics'],
    refetchInterval: 30000,
  });

  // Update metrics when initial data loads
  useEffect(() => {
    if (initialMetrics) {
      setMetrics(initialMetrics);
    }
  }, [initialMetrics]);

  // Subscribe to WebSocket updates
  useEffect(() => {
    const unsubscribe = subscribe('metrics_update', (newMetrics: SystemMetrics) => {
      setMetrics(newMetrics);
    });

    return unsubscribe;
  }, [subscribe]);

  const formatPercentage = (value: string | number | undefined) => {
    if (!value) return '0%';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return `${num.toFixed(1)}%`;
  };

  const formatLatency = (value: string | number | undefined) => {
    if (!value) return '0 min';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return `${num.toFixed(1)} min`;
  };

  const getDataSourceStatus = () => {
    const active = metrics?.activeDataSources || 0;
    const total = metrics?.totalDataSources || 8;
    return `${active}/${total}`;
  };

  const getDataSourceColor = () => {
    const active = metrics?.activeDataSources || 0;
    const total = metrics?.totalDataSources || 8;
    const ratio = active / total;
    
    if (ratio >= 1) return 'text-green-400';
    if (ratio >= 0.75) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getWinRateColor = (winRate: number) => {
    if (winRate >= 70) return 'text-green-400';
    if (winRate >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const winRate = metrics?.winRate ? parseFloat(metrics.winRate.toString()) : 0;

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader className="border-b border-slate-700">
        <CardTitle className="text-sm font-semibold text-white flex items-center">
          <Activity className="mr-2" size={16} />
          Performance Metrics
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-xs text-slate-400">Signals Generated Today</span>
            <span className="text-xs font-mono text-white">
              {metrics?.signalsToday || 0}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-xs text-slate-400">Trades Executed</span>
            <span className="text-xs font-mono text-white">
              {metrics?.tradesExecuted || 0}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-xs text-slate-400">Win Rate (7 days)</span>
            <span className={`text-xs font-mono ${getWinRateColor(winRate)}`}>
              {formatPercentage(winRate)}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-xs text-slate-400">Avg Signal Latency</span>
            <span className="text-xs font-mono text-white">
              {formatLatency(metrics?.avgLatency)}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-xs text-slate-400">Data Sources Active</span>
            <span className={`text-xs font-mono ${getDataSourceColor()}`}>
              {getDataSourceStatus()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
