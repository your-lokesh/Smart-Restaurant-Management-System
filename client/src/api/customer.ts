import { apiFetch } from './client';
import { CustomerMenuData, PlacedOrder } from '../types/customer';

export async function fetchCustomerMenuApi(tableIdOrNumber: string): Promise<CustomerMenuData> {
  const res = await apiFetch<{ success: boolean; data: CustomerMenuData }>(
    `/api/v1/customer/menu/${encodeURIComponent(tableIdOrNumber)}`
  );
  return res.data;
}

export async function placeCustomerOrderApi(payload: {
  tableId: string;
  customerName?: string;
  customerPhone?: string;
  specialNotes?: string;
  items: Array<{
    menuItemId: string;
    quantity: number;
    specialNotes?: string;
  }>;
}): Promise<PlacedOrder> {
  const res = await apiFetch<{ success: boolean; message: string; data: PlacedOrder }>(
    '/api/v1/customer/order',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function fetchOrderDetailsApi(orderId: string): Promise<PlacedOrder> {
  const res = await apiFetch<{ success: boolean; data: PlacedOrder }>(
    `/api/v1/customer/order/${encodeURIComponent(orderId)}`
  );
  return res.data;
}
