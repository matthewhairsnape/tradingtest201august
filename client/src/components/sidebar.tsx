import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChartLine, Briefcase, Shield, History, Brain } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function Sidebar() {
  const [autoTradingEnabled, setAutoTradingEnabled] = useState(true);
  const [riskMode, setRiskMode] = useState('Conservative');

  const { data: health } = useQuery({
    queryKey: ['/api/health'],
    refetchInterval: 30000,
  });

  const navigationItems = [
    { id: 'signals', icon: ChartLine, label: 'Live Signals', active: true },
    { id: 'portfolio', icon: Briefcase, label: 'Portfolio', active: false },
    { id: 'risk', icon: Shield, label: 'Risk Monitor', active: false },
    { id: 'history', icon: History, label: 'Trade History', active: false },
    { id: 'memory', icon: Brain, label: 'Memory Insights', active: false },
  ];

  const systemStatus = [
    { name: 'Claude API', status: (health as any)?.services?.claude ? 'connected' : 'disconnected' },
    { name: 'IBKR Connection', status: (health as any)?.services?.ibkr ? 'connected' : 'disconnected' },
    { name: 'Scrapers Active', status: (health as any)?.services?.scrapers ? 'connected' : 'disconnected' },
    { name: 'WebSocket', status: (health as any)?.services?.websocket ? 'connected' : 'warning' },
  ];

  return (
    <nav className="w-64 bg-slate-800 border-r border-slate-700 p-4">
      <div className="space-y-6">
        {/* Navigation Menu */}
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Navigation
          </h3>
          <div className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href="#"
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    item.active
                      ? 'text-white bg-slate-700'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  <Icon className={`mr-3 ${item.active ? 'text-primary' : ''}`} size={16} />
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>

        {/* Quick Controls */}
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Quick Controls
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Auto Trading</span>
              <Switch
                checked={autoTradingEnabled}
                onCheckedChange={setAutoTradingEnabled}
                className="data-[state=checked]:bg-green-600"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Risk Mode</span>
              <Select value={riskMode} onValueChange={setRiskMode}>
                <SelectTrigger className="w-28 h-8 bg-slate-700 border-slate-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="Conservative">Conservative</SelectItem>
                  <SelectItem value="Moderate">Moderate</SelectItem>
                  <SelectItem value="Aggressive">Aggressive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* System Status */}
        <div>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
            System Status
          </h3>
          <div className="space-y-2">
            {systemStatus.map((service) => (
              <div key={service.name} className="flex items-center space-x-2">
                <div
                  className={`status-dot ${
                    service.status === 'connected'
                      ? 'status-active'
                      : service.status === 'warning'
                      ? 'status-warning'
                      : 'status-error'
                  }`}
                />
                <span className="text-sm text-slate-300">{service.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
