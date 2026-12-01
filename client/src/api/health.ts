import { apiFetch } from './client';
import { BackendHealth, DashboardData } from '../types/restaurant';

export async function fetchBackendHealth(): Promise<{ data: BackendHealth; latencyMs: number }> {
  const start = performance.now();
  const rawHealth = await apiFetch<BackendHealth>('/api/health', { timeoutMs: 3000 });
  const latencyMs = Math.round(performance.now() - start);

  return {
    data: {
      ...rawHealth,
      latencyMs,
    },
    latencyMs,
  };
}

export async function fetchDashboardData(): Promise<DashboardData> {
  const response = await apiFetch<{ success: boolean; data: DashboardData }>('/api/v1/dashboard/stats', {
    timeoutMs: 4000,
  });
  return response.data;
}
