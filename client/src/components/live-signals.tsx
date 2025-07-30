import { useQuery } from '@tanstack/react-query';
import { useWebSocket } from '@/hooks/use-websocket';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import type { Signal } from '@/types/trading';

interface LiveSignalsProps {
  onSignalDetails: (signal: Signal) => void;
}

export default function LiveSignals({ onSignalDetails }: LiveSignalsProps) {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [isGeneratingSignals, setIsGeneratingSignals] = useState(false);
  const { toast } = useToast();
  const { subscribe } = useWebSocket();

  const { data: initialSignals, isLoading } = useQuery<Signal[]>({
    queryKey: ['/api/signals'],
    refetchInterval: 30000,
  });

  // Update signals when initial data loads
  useEffect(() => {
    if (initialSignals) {
      setSignals(initialSignals);
    }
  }, [initialSignals]);

  // Subscribe to WebSocket updates
  useEffect(() => {
    const unsubscribe = subscribe('signal_update', (newSignals: Signal[]) => {
      setSignals(newSignals);
    });

    return unsubscribe;
  }, [subscribe]);

  const handleExecuteSignal = async (signalId: string) => {
    try {
      await apiRequest('POST', `/api/signals/${signalId}/execute`);
      
      toast({
        title: "Signal Executed",
        description: "Trade order has been placed successfully",
      });

      // Update signal status locally
      setSignals(prev => 
        prev.map(signal => 
          signal.id === signalId 
            ? { ...signal, status: 'executed' as const }
            : signal
        )
      );

    } catch (error) {
      toast({
        title: "Execution Failed",
        description: (error as Error).message || "Failed to execute signal",
        variant: "destructive",
      });
    }
  };

  const handleGenerateSignals = async () => {
    setIsGeneratingSignals(true);
    try {
      const response = await apiRequest('POST', '/api/scrapers/run');
      
      toast({
        title: "Signals Generated",
        description: `Found ${response.eventsScraped} events, generated ${response.signalsGenerated} new signals`,
      });

    } catch (error) {
      toast({
        title: "Signal Generation Failed",
        description: (error as Error).message || "Failed to generate signals",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingSignals(false);
    }
  };

  const getConfidenceLevel = (confidence: number): 'high' | 'medium' | 'low' => {
    if (confidence >= 80) return 'high';
    if (confidence >= 60) return 'medium';
    return 'low';
  };

  const getConfidenceBadgeVariant = (level: 'high' | 'medium' | 'low') => {
    switch (level) {
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
    }
  };

  const getSectorColor = (sector: string) => {
    switch (sector.toLowerCase()) {
      case 'defense': return 'sector-defense';
      case 'cybersecurity': return 'sector-cybersecurity';
      case 'rare_earths': return 'sector-rare-earths';
      default: return 'sector-infrastructure';
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Live Signals Feed</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-700 rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-slate-600 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-slate-600 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader className="border-b border-slate-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white">Live Signals Feed</CardTitle>
          <div className="flex items-center space-x-3">
            <Button
              onClick={handleGenerateSignals}
              disabled={isGeneratingSignals}
              size="sm"
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-600"
            >
              {isGeneratingSignals ? (
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Search className="mr-2 h-4 w-4" />
              )}
              {isGeneratingSignals ? 'Scanning...' : 'Generate Signals'}
            </Button>
            <div className="flex items-center space-x-2">
              <div className="status-dot status-active" />
              <span className="text-sm text-slate-400">Real-time updates</span>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {signals.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-400">No active signals at the moment</p>
            <p className="text-sm text-slate-500 mt-2">
              Scrapers are monitoring for new opportunities...
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {signals.map((signal) => {
              const confidenceLevel = getConfidenceLevel(parseFloat(signal.confidence.toString()));
              const confidenceText = confidenceLevel.toUpperCase() + ' CONFIDENCE';
              
              return (
                <div
                  key={signal.id}
                  className={`bg-slate-700 rounded-lg p-4 ${
                    confidenceLevel === 'high' ? 'signal-confidence-high' : 
                    confidenceLevel === 'medium' ? 'signal-confidence-medium' : 
                    'signal-confidence-low'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Badge 
                          variant={getConfidenceBadgeVariant(confidenceLevel)}
                          className={confidenceLevel === 'high' ? 'bg-green-500 text-white' : 
                                   confidenceLevel === 'medium' ? 'bg-yellow-500 text-black' : 
                                   'bg-slate-500 text-white'}
                        >
                          {confidenceText}
                        </Badge>
                        
                        <span className="text-xs text-slate-400 font-mono">
                          {new Date(signal.createdAt).toLocaleString()}
                        </span>
                        
                        <Badge className={getSectorColor(signal.sector)}>
                          {signal.sector.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <h3 className="text-white font-medium mb-1">{signal.title}</h3>
                      
                      <p className="text-slate-300 text-sm mb-3">
                        {signal.description}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-sm">
                        <div>
                          <span className="text-slate-400">Confidence:</span>
                          <span className="text-white font-mono ml-1">
                            {parseFloat(signal.confidence.toString()).toFixed(0)}%
                          </span>
                        </div>
                        
                        <div>
                          <span className="text-slate-400">Memory Match:</span>
                          <span className="text-white font-mono ml-1">
                            {parseFloat(signal.memoryMatch.toString()).toFixed(0)}%
                          </span>
                        </div>
                        
                        <div>
                          <span className="text-slate-400">Expected ROI:</span>
                          <span className="text-green-400 font-mono ml-1">
                            {signal.expectedRoi}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      {signal.status === 'active' && (
                        <Button
                          onClick={() => handleExecuteSignal(signal.id)}
                          className={`${
                            confidenceLevel === 'high' ? 'bg-green-600 hover:bg-green-700' :
                            confidenceLevel === 'medium' ? 'bg-yellow-600 hover:bg-yellow-700' :
                            'bg-slate-600 hover:bg-slate-500'
                          } text-white`}
                          size="sm"
                        >
                          {confidenceLevel === 'high' ? 'Execute Trade' : 
                           confidenceLevel === 'medium' ? 'Execute Trade' : 
                           'Continue Monitoring'}
                        </Button>
                      )}
                      
                      {signal.status === 'executed' && (
                        <Badge variant="secondary" className="bg-blue-500 text-white">
                          Executed
                        </Badge>
                      )}
                      
                      <Button
                        onClick={() => onSignalDetails(signal)}
                        variant="outline"
                        size="sm"
                        className="border-slate-600 text-slate-300 hover:bg-slate-600"
                      >
                        Details
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
