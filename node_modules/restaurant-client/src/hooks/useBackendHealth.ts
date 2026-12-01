import { useState, useEffect, useCallback } from 'react';
import { BackendHealth } from '../types/restaurant';
import { fetchBackendHealth } from '../api/health';

export interface UseBackendHealthResult {
  health: BackendHealth | null;
  status: 'connecting' | 'online' | 'offline';
  latencyMs: number | null;
  lastChecked: Date | null;
  recheck: () => Promise<void>;
  errorMessage: string | null;
}

export function useBackendHealth(pollIntervalMs: number = 10000): UseBackendHealthResult {
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [status, setStatus] = useState<'connecting' | 'online' | 'offline'>('connecting');
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const { data, latencyMs: ping } = await fetchBackendHealth();
      setHealth(data);
      setStatus('online');
      setLatencyMs(ping);
      setErrorMessage(null);
      setLastChecked(new Date());
    } catch (err: unknown) {
      setStatus('offline');
      setErrorMessage(err instanceof Error ? err.message : 'Unable to connect to API backend');
      setLastChecked(new Date());
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, pollIntervalMs);
    return () => clearInterval(interval);
  }, [checkHealth, pollIntervalMs]);

  return {
    health,
    status,
    latencyMs,
    lastChecked,
    recheck: checkHealth,
    errorMessage,
  };
}
