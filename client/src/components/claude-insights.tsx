import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain } from 'lucide-react';
import type { SystemMetrics } from '@/types/trading';

export default function ClaudeInsights() {
  const { data: metrics } = useQuery<SystemMetrics>({
    queryKey: ['/api/metrics'],
    refetchInterval: 30000,
  });

  // Mock AI insights data - in real app, this would come from Claude service
  const aiInsights = {
    memoryAccuracy: 87.3,
    bestPerformingPattern: 'Defense contracts > $1B with NATO involvement',
    recentLearning: 'Cybersecurity hiring spikes lead sector rotations by 3-5 days',
    signalQueueSize: 23
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader className="border-b border-slate-700">
        <CardTitle className="text-sm font-semibold text-white flex items-center">
          <Brain className="mr-2" size={16} />
          AI Learning Insights
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="text-xs">
            <div className="text-slate-400 mb-1">Memory Accuracy (30 days)</div>
            <div className="text-white font-mono">{aiInsights.memoryAccuracy}%</div>
          </div>
          
          <div className="text-xs">
            <div className="text-slate-400 mb-1">Best Performing Pattern</div>
            <div className="text-white text-xs leading-relaxed">
              {aiInsights.bestPerformingPattern}
            </div>
          </div>

          <div className="text-xs">
            <div className="text-slate-400 mb-1">Recent Learning</div>
            <div className="text-slate-300 text-xs leading-relaxed">
              {aiInsights.recentLearning}
            </div>
          </div>

          <div className="text-xs pt-2 border-t border-slate-700">
            <div className="text-slate-400 mb-1">Signal Queue</div>
            <div className="text-primary font-mono">
              {aiInsights.signalQueueSize} events processing
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
