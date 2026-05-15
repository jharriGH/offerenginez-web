const API_BASE = import.meta.env.VITE_API_BASE || 'https://kjwidgetz-api.onrender.com';

type FetchOpts = { method?: string; body?: unknown; headers?: Record<string, string> };

async function request<T = unknown>(path: string, opts: FetchOpts = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const init: RequestInit = {
    method: opts.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.headers ?? {}),
    },
  };
  if (opts.body !== undefined) init.body = JSON.stringify(opts.body);
  const res = await fetch(url, init);
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`API ${res.status} ${path}: ${text.slice(0, 200)}`);
  }
  try {
    return text ? (JSON.parse(text) as T) : ({} as T);
  } catch {
    return text as unknown as T;
  }
}

export type Niche = { slug: string; name: string; vertical?: string };
export type Subscriber = { id: string; email: string; name?: string; tier: string; created_at?: string };
export type Tier = 'solo' | 'agency' | 'whitelabel';

export type CampaignStatus =
  | 'queued'
  | 'processing'
  | 'building'
  | 'ready'
  | 'sent'
  | 'live'
  | 'hot'
  | 'closed'
  | 'failed';

export type Campaign = {
  id: string;
  subscriber_id?: string;
  business_name: string;
  niche?: string;
  status: CampaignStatus;
  hot_events?: number;
  created_at?: string;
  assets?: Record<string, unknown>;
};

export type ReportingSummary = {
  campaigns_total?: number;
  campaigns_live?: number;
  hot_leads?: number;
  revenue_estimated?: number;
};

export const api = {
  base: API_BASE,
  health: () => request<{ status: string }>('/health'),
  niches: () => request<Niche[] | { niches?: Niche[] }>('/niches'),
  reportingSummary: (subscriberId?: string) =>
    request<ReportingSummary>(
      `/reporting/summary${subscriberId ? `?subscriber_id=${encodeURIComponent(subscriberId)}` : ''}`,
    ),
  subscribe: (payload: { email: string; name?: string; tier: Tier }) =>
    request<Subscriber>('/subscribers', { method: 'POST', body: payload }),
  startCheckout: (payload: { tier: Tier; email?: string }) =>
    request<{ url?: string; checkout_url?: string }>('/offerenginez/billing/checkout', {
      method: 'POST',
      body: payload,
    }),
  listCampaigns: (subscriberId?: string) =>
    request<Campaign[] | { campaigns?: Campaign[] }>(
      `/offerenginez/campaigns${subscriberId ? `?subscriber_id=${encodeURIComponent(subscriberId)}` : ''}`,
    ),
  createCampaign: (payload: {
    subscriber_id: string;
    business_name: string;
    business_url?: string;
    niche: string;
    city?: string;
    state?: string;
    notes?: string;
  }) =>
    request<Campaign>('/offerenginez/campaigns', {
      method: 'POST',
      body: payload,
    }),
  generateCampaign: (id: string) =>
    request<Campaign>(`/offerenginez/campaigns/${encodeURIComponent(id)}/generate`, {
      method: 'POST',
    }),
  getCampaign: (id: string) => request<Campaign>(`/offerenginez/campaigns/${encodeURIComponent(id)}`),
  getCampaignAssets: (id: string) =>
    request<Record<string, unknown>>(`/offerenginez/campaigns/${encodeURIComponent(id)}/assets`),
  hotLeads: (subscriberId?: string) =>
    request<Campaign[] | { leads?: Campaign[] }>(
      `/offerenginez/leads/hot${subscriberId ? `?subscriber_id=${encodeURIComponent(subscriberId)}` : ''}`,
    ),
  sendCloseLink: (campaignId: string) =>
    request<{ ok: boolean }>(
      `/offerenginez/campaigns/${encodeURIComponent(campaignId)}/close-link`,
      { method: 'POST' },
    ),
  fireCloseSequence: (campaignId: string) =>
    request<{ ok: boolean }>(
      `/offerenginez/campaigns/${encodeURIComponent(campaignId)}/close-sequence`,
      { method: 'POST' },
    ),
};

export function unwrapNiches(data: Niche[] | { niches?: Niche[] }): Niche[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.niches)) return data.niches;
  return [];
}

export function unwrapCampaigns(data: Campaign[] | { campaigns?: Campaign[] }): Campaign[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.campaigns)) return data.campaigns;
  return [];
}

export function unwrapHotLeads(data: Campaign[] | { leads?: Campaign[] }): Campaign[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.leads)) return data.leads;
  return [];
}
