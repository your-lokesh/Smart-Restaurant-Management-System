import { apiFetch } from './client';
import { KitchenOrderTicket, KitchenStats, KitchenOrderStatus } from '../types/kitchen';

export async function fetchKitchenOrdersApi(
  token: string,
  status?: string
): Promise<KitchenOrderTicket[]> {
  const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiFetch<{ success: boolean; data: KitchenOrderTicket[] }>(
    `/api/v1/kitchen/orders${query}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}

export async function updateKitchenOrderStatusApi(
  token: string,
  orderId: string,
  status: KitchenOrderStatus
): Promise<KitchenOrderTicket> {
  const res = await apiFetch<{ success: boolean; message: string; data: KitchenOrderTicket }>(
    `/api/v1/kitchen/orders/${orderId}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}

export async function fetchKitchenStatsApi(token: string): Promise<KitchenStats> {
  const res = await apiFetch<{ success: boolean; data: KitchenStats }>(
    '/api/v1/kitchen/stats',
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}
