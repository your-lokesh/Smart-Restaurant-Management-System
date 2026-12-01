import {
  AnalyticsFilterParams,
  AnalyticsOverviewResponse,
  SubmitFeedbackPayload,
  CustomerFeedbackDTO,
  FeedbackSummaryDTO,
} from '../types/analytics';

const API_BASE_URL = '/api/v1/analytics';
const CUSTOMER_BASE_URL = '/api/v1/customer';

const getAuthHeaders = (token: string | null) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

/**
 * Fetch complete analytics overview with real database metrics and Recharts points
 */
export async function fetchAnalyticsOverviewApi(
  filter: AnalyticsFilterParams,
  token: string | null
): Promise<AnalyticsOverviewResponse> {
  const params = new URLSearchParams();
  if (filter.range) params.set('range', filter.range);
  if (filter.startDate) params.set('startDate', filter.startDate);
  if (filter.endDate) params.set('endDate', filter.endDate);

  const res = await fetch(`${API_BASE_URL}/overview?${params.toString()}`, {
    headers: getAuthHeaders(token),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch analytics overview.');
  return json.data;
}

/**
 * Download CSV report (sales, dishes, or feedback)
 */
export async function downloadReportCsvApi(
  type: 'sales' | 'dishes' | 'feedback',
  filter: AnalyticsFilterParams,
  token: string | null
): Promise<void> {
  const params = new URLSearchParams();
  if (filter.range) params.set('range', filter.range);
  if (filter.startDate) params.set('startDate', filter.startDate);
  if (filter.endDate) params.set('endDate', filter.endDate);

  const res = await fetch(`${API_BASE_URL}/export/${type}?${params.toString()}`, {
    headers: getAuthHeaders(token),
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.message || `Failed to download ${type} CSV report.`);
  }

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Aura_OS_${type.toUpperCase()}_Report_${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

/**
 * Submit Customer Dining Feedback
 */
export async function submitFeedbackApi(payload: SubmitFeedbackPayload): Promise<CustomerFeedbackDTO> {
  const res = await fetch(`${CUSTOMER_BASE_URL}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to submit feedback.');
  return json.data;
}

/**
 * Fetch Customer Feedback Stats & Recent Reviews
 */
export async function fetchFeedbackStatsApi(): Promise<{
  summary: FeedbackSummaryDTO;
  recent: CustomerFeedbackDTO[];
}> {
  const res = await fetch(`${CUSTOMER_BASE_URL}/feedback/stats`);
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch feedback stats.');
  return json.data;
}
