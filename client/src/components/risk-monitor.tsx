import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, CheckCircle } from 'lucide-react';
import type { PortfolioState } from '@/types/trading';

export default function RiskMonitor() {
  const { data: portfolio } = useQuery<PortfolioState>({
    queryKey: ['/api/portfolio'],
    refetchInterval: 60000,
  });

  const riskScore = portfolio?.riskScore ? parseFloat(portfolio.riskScore.toString()) : 2.3;
  const sectorAllocations = portfolio?.sectorAllocations || {
    defense: 28,
    cybersecurity: 22,
    rare_earths: 18,
    cash: 32
  };

  // Calculate max sector exposure
  const maxSectorExposure = Math.max(
    ...Object.entries(sectorAllocations)
      .filter(([sector]) => sector !== 'cash')
      .map(([, percentage]) => percentage)
  );
  
  const maxSectorName = Object.entries(sectorAllocations)
    .filter(([sector]) => sector !== 'cash')
    .find(([, percentage]) => percentage === maxSectorExposure)?.[0] || 'defense';

  const cashBuffer = sectorAllocations.cash || 0;

  const getRiskColor = (score: number) => {
    if (score <= 3) return 'text-green-400';
    if (score <= 6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getRiskLevel = (score: number) => {
    if (score <= 3) return 'Low';
    if (score <= 6) return 'Medium';
    return 'High';
  };

  const getRiskProgress = (score: number) => {
    return (score / 10) * 100;
  };

  const getProgressColor = (value: number, threshold: number) => {
    if (value <= threshold * 0.7) return 'bg-green-500';
    if (value <= threshold) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const riskAlerts = [
    {
      type: maxSectorExposure <= 30 ? 'success' : 'warning',
      message: maxSectorExposure <= 30 ? 'All sectors within limits' : `${maxSectorName} sector over 30% limit`
    },
    {
      type: cashBuffer >= 25 ? 'success' : 'warning',
      message: cashBuffer >= 25 ? 'Sufficient cash reserves' : 'Low cash buffer - consider reducing exposure'
    }
  ];

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader className="border-b border-slate-700">
        <CardTitle className="text-sm font-semibold text-white">Risk Monitor</CardTitle>
      </CardHeader>
      
      <CardContent className="p-4 space-y-4">
        {/* Portfolio Risk Score */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Portfolio Risk Score</span>
            <span className={`text-xs font-mono ${getRiskColor(riskScore)}`}>
              {getRiskLevel(riskScore)} ({riskScore.toFixed(1)}/10)
            </span>
          </div>
          <Progress 
            value={getRiskProgress(riskScore)} 
            className="h-2"
          />
        </div>
        
        {/* Max Sector Exposure */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Max Sector Exposure</span>
            <span className={`text-xs font-mono ${maxSectorExposure <= 30 ? 'text-green-400' : 'text-yellow-400'}`}>
              {maxSectorExposure}% ({maxSectorName})
            </span>
          </div>
          <Progress 
            value={(maxSectorExposure / 30) * 100} 
            className="h-2"
          />
        </div>

        {/* Cash Buffer */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-400">Cash Buffer</span>
            <span className={`text-xs font-mono ${cashBuffer >= 25 ? 'text-green-400' : 'text-yellow-400'}`}>
              {cashBuffer}%
            </span>
          </div>
          <Progress 
            value={cashBuffer} 
            className="h-2"
          />
        </div>

        {/* Risk Alerts */}
        <div className="pt-2 border-t border-slate-700">
          <h4 className="text-xs font-medium text-slate-400 mb-2">Risk Alerts</h4>
          <div className="space-y-1">
            {riskAlerts.map((alert, index) => (
              <div key={index} className="flex items-center space-x-2">
                {alert.type === 'success' ? (
                  <CheckCircle className="w-3 h-3 text-green-500" />
                ) : (
                  <AlertCircle className="w-3 h-3 text-yellow-500" />
                )}
                <span className="text-xs text-slate-300">{alert.message}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
