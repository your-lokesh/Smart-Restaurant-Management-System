import { apiFetch } from './client';
import {
  ServiceRequestDTO,
  ServiceRequestType,
  ServiceRequestStatus,
  WaiterTableOverview,
  WaiterStats,
} from '../types/waiter';

/**
 * Public Customer Assistance API
 */
export async function requestCustomerAssistanceApi(
  tableId: string,
  requestType: ServiceRequestType,
  notes?: string
): Promise<ServiceRequestDTO> {
  const res = await apiFetch<{ success: boolean; message: string; data: ServiceRequestDTO }>(
    '/api/v1/customer/assistance',
    {
      method: 'POST',
      body: JSON.stringify({ tableId, requestType, notes }),
    }
  );
  return res.data;
}

export async function fetchCustomerAssistanceApi(tableId: string): Promise<ServiceRequestDTO[]> {
  const res = await apiFetch<{ success: boolean; data: ServiceRequestDTO[] }>(
    `/api/v1/customer/assistance/${encodeURIComponent(tableId)}`
  );
  return res.data;
}

/**
 * Staff Waiter Dashboard APIs
 */
export async function fetchWaiterTablesApi(
  token: string,
  assignedOnly = false
): Promise<WaiterTableOverview[]> {
  const query = assignedOnly ? '?assignedOnly=true' : '';
  const res = await apiFetch<{ success: boolean; data: WaiterTableOverview[] }>(
    `/api/v1/waiter/tables${query}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}

export async function fetchWaiterRequestsApi(
  token: string,
  status?: string
): Promise<ServiceRequestDTO[]> {
  const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiFetch<{ success: boolean; data: ServiceRequestDTO[] }>(
    `/api/v1/waiter/requests${query}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}

export async function updateServiceRequestStatusApi(
  token: string,
  requestId: string,
  status: ServiceRequestStatus
): Promise<ServiceRequestDTO> {
  const res = await apiFetch<{ success: boolean; message: string; data: ServiceRequestDTO }>(
    `/api/v1/waiter/requests/${requestId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}

export async function serveOrderApi(token: string, orderId: string): Promise<any> {
  const res = await apiFetch<{ success: boolean; message: string; data: any }>(
    `/api/v1/waiter/orders/${orderId}/serve`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}

export async function fetchWaiterStatsApi(token: string): Promise<WaiterStats> {
  const res = await apiFetch<{ success: boolean; data: WaiterStats }>(
    '/api/v1/waiter/stats',
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  return res.data;
}
