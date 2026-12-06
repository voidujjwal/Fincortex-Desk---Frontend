import type {
  Analysis,
  AnalysisRow,
  ModelsResponse,
  SSEEvent,
} from './types';
import type { NewsItem } from './market-data';
import { getSupabase } from './supabase-singleton';

export function getApiBase(): string {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem('api_endpoint');
    if (stored) return stored.replace(/\/$/, '');
  }
  return process.env.NEXT_PUBLIC_API_ENDPOINT || 'http://localhost:8000';
}

async function authHeaders(): Promise<Record<string, string>> {
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getApiBase();
  const headers = { ...(init?.headers as Record<string, string>), ...(await authHeaders()) };
  const res = await fetch(`${base}${path}`, { ...init, headers });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let detail = text || res.statusText;
    try {
      const j = JSON.parse(text);
      if (typeof j?.detail === 'string') detail = j.detail;
      // FastAPI validation errors: a list of { loc, msg }.
      else if (Array.isArray(j?.detail))
        detail = j.detail
          .map((d: { loc?: unknown[]; msg?: string }) => {
            const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : '';
            const msg = (d.msg || '').replace(/^Value error, /, '');
            return field ? `${String(field)}: ${msg}` : msg;
          })
          .join('; ');
      else if (j?.detail) detail = JSON.stringify(j.detail);
    } catch {
      // not JSON
    }
    const err = new Error(`API ${res.status}: ${detail}`) as Error & { status?: number; detail?: string };
    err.status = res.status;
    // The server's own message, for showing to the user.
    err.detail = detail;
    throw err;
  }
  return res.json() as Promise<T>;
}

export const api = {
  async getModels(): Promise<ModelsResponse> {
    return request('/api/models');
  },

  /** daily_limit and remaining are null on plans without a daily limit. */
  async getUsage(): Promise<{ used_today: number; remaining: number | null; daily_limit: number | null }> {
    return request('/api/usage');
  },

  async getNews(refresh = false): Promise<{
    items: NewsItem[];
    fetched_at: string | null;
    interests: string[];
  }> {
    return request(`/api/news${refresh ? '?refresh=true' : ''}`);
  },

  async addInterest(ticker: string, market = 'US', source = 'watchlist'): Promise<{ ok: boolean }> {
    return request('/api/interests', {
      method: 'POST',
      body: JSON.stringify({ ticker, market, source }),
    });
  },

  async removeInterest(ticker: string): Promise<{ ok: boolean }> {
    return request(`/api/interests/${encodeURIComponent(ticker)}`, {
      method: 'DELETE',
    });
  },

  async syncInterests(
    tickers: { ticker: string; market?: string; source?: string }[]
  ): Promise<{ ok: boolean; count: number }> {
    return request('/api/interests/sync', {
      method: 'POST',
      body: JSON.stringify({ tickers }),
    });
  },

  async createAnalysis(payload: {
    ticker: string;
    market: string;
    analysis_date: string;
    investment_horizon: string;
    research_depth?: string;
    quick_think_llm?: string;
    deep_think_llm?: string;
    selected_analysts?: string[];
    notes?: string;
    model_selection?: Record<string, string>;
    models?: Record<string, string>;
  }): Promise<{ job_id: string }> {
    return request('/api/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getAnalysis(jobId: string): Promise<Analysis> {
    return request(`/api/analysis/${jobId}`);
  },

  async listAnalyses(params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }): Promise<{ items: AnalysisRow[]; total: number }> {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.status && params.status !== 'all') q.set('status', params.status);
    if (params?.page) q.set('page', String(params.page));
    if (params?.limit) q.set('limit', String(params.limit));
    if (params?.sort) q.set('sort', params.sort);
    return request(`/api/analyses?${q.toString()}`);
  },

  async deleteAnalysis(jobId: string): Promise<void> {
    await request(`/api/analysis/${jobId}`, { method: 'DELETE' });
  },

  streamAnalysis(
    jobId: string,
    handlers: {
      onEvent: (event: SSEEvent) => void;
      onOpen?: () => void;
      onError?: (err: unknown) => void;
      onClose?: () => void;
    }
  ): { close: () => void } {
    const base = getApiBase();
    const url = `${base}/api/analysis/${jobId}/stream`;

    let es: EventSource | null = null;
    let closed = false;

    const retry = () =>
      setTimeout(() => {
        if (!closed) open();
      }, 2000);

    // EventSource cannot send an Authorization header, so every (re)connect
    // first trades the session token for a one-time stream ticket.
    const open = async () => {
      let ticket: string;
      try {
        ({ ticket } = await request<{ ticket: string }>(`/api/analysis/${jobId}/stream-ticket`, { method: 'POST' }));
      } catch (err) {
        if (closed) return;
        handlers.onError?.(err);
        const status = (err as { status?: number }).status;
        // Not found or not yours: reconnecting will not help.
        if (status === 404 || status === 403) return;
        retry();
        return;
      }
      if (closed) return;
      es = new EventSource(`${url}?ticket=${encodeURIComponent(ticket)}`);

      es.onopen = () => handlers.onOpen?.();

      es.onmessage = (msg) => {
        try {
          const event = JSON.parse(msg.data) as SSEEvent;
          handlers.onEvent(event);
        } catch {
          // ignore malformed keepalive lines
        }
      };

      es.onerror = (err) => {
        if (closed) return;
        handlers.onError?.(err);
        es?.close();
        // auto-reconnect after delay unless explicitly closed
        retry();
      };
    };

    void open();

    return {
      close: () => {
        closed = true;
        es?.close();
        handlers.onClose?.();
      },
    };
  },
};
