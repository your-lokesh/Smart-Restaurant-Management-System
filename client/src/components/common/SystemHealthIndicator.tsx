import React, { useState } from 'react';
import { Activity, Server, CheckCircle2, AlertCircle, RefreshCw, ChevronDown } from 'lucide-react';
import { UseBackendHealthResult } from '../../hooks/useBackendHealth';

interface SystemHealthIndicatorProps {
  healthState: UseBackendHealthResult;
}

export const SystemHealthIndicator: React.FC<SystemHealthIndicatorProps> = ({ healthState }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { health, status, latencyMs, recheck } = healthState;

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await recheck();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#16181f] border border-[#272a33] hover:border-[#ff6200]/40 transition-all text-xs text-neutral-300 group"
        title="Click to view Express Backend Connection Details"
      >
        <span className="relative flex h-2 w-2">
          {status === 'online' && (
            <>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </>
          )}
          {status === 'connecting' && (
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400 animate-pulse" />
          )}
          {status === 'offline' && (
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
          )}
        </span>

        <span className="font-medium hidden sm:inline">
          {status === 'online' && 'API Live'}
          {status === 'connecting' && 'Connecting...'}
          {status === 'offline' && 'API Demo Mode'}
        </span>

        {status === 'online' && latencyMs !== null && (
          <span className="text-[11px] text-neutral-400 font-mono bg-[#0e1014] px-1.5 py-0.5 rounded border border-[#22242b]">
            {latencyMs}ms
          </span>
        )}

        <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
      </button>

      {/* Expanded Health Popover */}
      {showDetails && (
        <div className="absolute right-0 mt-2 w-72 rounded-xl bg-[#14161d] border border-[#272a34] p-4 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between pb-3 border-b border-[#232630]">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-[#ff6200]" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Backend Health</h4>
            </div>
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="p-1 rounded hover:bg-[#20232d] text-neutral-400 hover:text-white transition"
              title="Ping Backend Now"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#ff6200]' : ''}`} />
            </button>
          </div>

          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Status</span>
              <span className="flex items-center gap-1 font-semibold">
                {status === 'online' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Connected (HTTP 200)</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-rose-400">Fallback Local Mode</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Endpoint</span>
              <span className="font-mono text-[11px] text-neutral-300">GET /api/health</span>
            </div>

            {health && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Server Service</span>
                  <span className="text-white font-medium">{health.service}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">API Version</span>
                  <span className="text-[#ff6200] font-mono">v{health.version}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Server Uptime</span>
                  <span className="text-neutral-300 font-mono">{formatUptime(health.uptime)}</span>
                </div>
                {health.system && (
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400">Node / Memory</span>
                    <span className="text-neutral-300 font-mono text-[11px]">
                      {health.system.nodeVersion} • {health.system.memoryUsageMB}MB
                    </span>
                  </div>
                )}
              </>
            )}

            <div className="pt-2 mt-2 border-t border-[#232630] flex items-center justify-between text-[11px] text-neutral-500">
              <span className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-[#ff6200]" />
                Auto-polled every 10s
              </span>
              <span className="font-mono">Port 5000</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
