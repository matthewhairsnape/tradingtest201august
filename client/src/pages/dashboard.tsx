import { useState } from 'react';
import Header from '@/components/header';
import Sidebar from '@/components/sidebar';
import LiveSignals from '@/components/live-signals';
import PortfolioOverview from '@/components/portfolio-overview';
import RiskMonitor from '@/components/risk-monitor';
import ClaudeInsights from '@/components/claude-insights';
import PerformanceMetrics from '@/components/performance-metrics';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Signal } from '@/types/trading';

export default function Dashboard() {
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  const [isSignalModalOpen, setIsSignalModalOpen] = useState(false);

  const handleSignalDetails = (signal: Signal) => {
    setSelectedSignal(signal);
    setIsSignalModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsSignalModalOpen(false);
    setSelectedSignal(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Header />
      
      <div className="flex h-[calc(100vh-80px)]">
        <Sidebar />
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Live Signals Section - Prominently displayed */}
            <LiveSignals onSignalDetails={handleSignalDetails} />
            
            {/* Grid Layout for Secondary Information */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Portfolio Overview - Takes 2/3 of the width */}
              <div className="lg:col-span-2">
                <PortfolioOverview />
              </div>
              
              {/* Right sidebar with metrics and insights */}
              <div className="space-y-6">
                <RiskMonitor />
                <ClaudeInsights />
                <PerformanceMetrics />
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Signal Details Modal */}
      <Dialog open={isSignalModalOpen} onOpenChange={setIsSignalModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-slate-800 border border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Signal Analysis Details</DialogTitle>
          </DialogHeader>
          
          {selectedSignal && (
            <div className="space-y-4 p-2">
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-2">Claude's Reasoning</h3>
                <p className="text-sm text-slate-300">
                  {selectedSignal.claudeReasoning || 'Analysis reasoning not available.'}
                </p>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-2">Data Sources</h3>
                <ul className="text-sm text-slate-300 space-y-1">
                  {selectedSignal.dataSources?.map((source, index) => (
                    <li key={index}>• {source.source} {source.url && `- ${source.url}`}</li>
                  )) || <li>No data sources available</li>}
                </ul>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-2">Risk Assessment</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-400">Risk Score:</span>
                    <span className="text-white font-mono ml-2">{selectedSignal.riskScore}/10</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Position Size:</span>
                    <span className="text-white font-mono ml-2">{selectedSignal.positionSize}%</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Confidence:</span>
                    <span className="text-white font-mono ml-2">{selectedSignal.confidence}%</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Memory Match:</span>
                    <span className="text-white font-mono ml-2">{selectedSignal.memoryMatch}%</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
