import {
  BillDTO,
  BillableOrderDTO,
  GenerateBillPayload,
  ProcessPaymentPayload,
  SimulatedUPIQrResponse,
  BillingHistoryFilterParams,
  BillingStatsDTO,
  PaymentDTO,
} from '../types/billing';

const API_BASE_URL = '/api/v1/billing';

const getAuthHeaders = (token: string | null) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

/**
 * Fetch billable active orders
 */
export async function fetchBillableOrdersApi(token: string | null): Promise<BillableOrderDTO[]> {
  const res = await fetch(`${API_BASE_URL}/billable-orders`, {
    headers: getAuthHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch billable orders.');
  return json.data;
}

/**
 * Generate bill from order
 */
export async function generateBillApi(payload: GenerateBillPayload, token: string | null): Promise<BillDTO> {
  const res = await fetch(`${API_BASE_URL}/generate`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to generate invoice.');
  return json.data;
}

/**
 * Fetch bill by ID
 */
export async function fetchBillByIdApi(id: string, token: string | null): Promise<BillDTO> {
  const res = await fetch(`${API_BASE_URL}/invoices/${id}`, {
    headers: getAuthHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch invoice.');
  return json.data;
}

/**
 * Fetch bill by Order ID
 */
export async function fetchBillByOrderIdApi(orderId: string, token: string | null): Promise<BillDTO | null> {
  const res = await fetch(`${API_BASE_URL}/orders/${orderId}/bill`, {
    headers: getAuthHeaders(token),
  });
  if (res.status === 404) return null;
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch bill for order.');
  return json.data;
}

/**
 * Fetch simulated UPI QR code
 */
export async function fetchSimulatedUPIQrApi(
  billId: string,
  amount?: number,
  token?: string | null
): Promise<SimulatedUPIQrResponse> {
  const query = amount ? `?amount=${amount}` : '';
  const res = await fetch(`${API_BASE_URL}/invoices/${billId}/upi-qr${query}`, {
    headers: getAuthHeaders(token || null),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to generate simulated UPI QR.');
  return json.data;
}

/**
 * Process Cash or Simulated UPI payment
 */
export async function processPaymentApi(
  payload: ProcessPaymentPayload,
  token: string | null
): Promise<{ payment: PaymentDTO; bill: BillDTO; changeReturned?: number }> {
  const res = await fetch(`${API_BASE_URL}/pay`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Payment processing failed.');
  return json.data;
}

/**
 * Split bill into equal shares
 */
export async function splitBillApi(
  billId: string,
  splitCount: number,
  token: string | null
): Promise<BillDTO> {
  const res = await fetch(`${API_BASE_URL}/invoices/${billId}/split`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify({ splitCount }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to split bill.');
  return json.data;
}

/**
 * Fetch billing history
 */
export async function fetchBillingHistoryApi(
  params: BillingHistoryFilterParams,
  token: string | null
): Promise<{ bills: BillDTO[]; total: number; page: number; limit: number }> {
  const searchParams = new URLSearchParams();
  if (params.status) searchParams.set('status', params.status);
  if (params.paymentMethod) searchParams.set('paymentMethod', params.paymentMethod);
  if (params.search) searchParams.set('search', params.search);
  if (params.startDate) searchParams.set('startDate', params.startDate);
  if (params.endDate) searchParams.set('endDate', params.endDate);
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.limit) searchParams.set('limit', params.limit.toString());

  const res = await fetch(`${API_BASE_URL}/history?${searchParams.toString()}`, {
    headers: getAuthHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch billing history.');
  return json.data;
}

/**
 * Fetch shift billing stats
 */
export async function fetchBillingStatsApi(token: string | null): Promise<BillingStatsDTO> {
  const res = await fetch(`${API_BASE_URL}/stats`, {
    headers: getAuthHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch billing metrics.');
  return json.data;
}
