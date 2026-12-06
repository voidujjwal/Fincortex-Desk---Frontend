'use client';

import { useQuery } from '@tanstack/react-query';
import { getApiBase } from './api';

/** Real, anonymized platform activity served by GET /api/public/landing. */

export type Stance = 'bullish' | 'bearish' | 'neutral';

export interface LandingStats {
  completed: number;
  tickers: number;
  markets: number;
  avg_runtime_s: number | null;
  fastest_runtime_s: number | null;
  avg_confidence: number | null;
  models: number;
  stances: Record<Stance, number>;
  last_completed_at: string | null;
}

export interface RecentVerdict {
  ticker: string;
  market: string;
  decision: string | null;
  stance: Stance;
  confidence: number | null;
  risk_level: string | null;
  runtime_s: number | null;
  completed_at: string | null;
}

export interface ShowcaseAgent {
  key: string;
  label: string;
  model: string;
  excerpt: string;
}

export interface DebateSide {
  confidence: number | null;
  arguments: string[];
  excerpt: string;
}

export interface Showcase {
  ticker: string;
  market: string;
  decision: string;
  stance: Stance;
  confidence: number | null;
  risk_level: string | null;
  runtime_s: number | null;
  completed_at: string | null;
  models: string[];
  agents: ShowcaseAgent[];
  bull: DebateSide;
  bear: DebateSide;
  winner: string | null;
  trader: { reasoning: string; risk_reward: string | null; horizon: string | null };
  /** The research manager's ruling on the debate. Absent from older payloads. */
  judge?: { excerpt: string } | null;
  /** The portfolio manager's final reasoning. Absent from older payloads. */
  portfolio_manager?: { excerpt: string } | null;
  /** Seconds per step, keyed technical, social, news, fundamental, bull, bear, judge, trader, risk, portfolio_manager. Older runs have none. */
  timings?: Record<string, number> | null;
}

export interface Quote {
  ticker: string;
  price: number;
  change_pct: number;
}

export interface SeriesPoint {
  date: string;
  close: number;
}

export interface Headline {
  ticker: string;
  headline: string;
  source: string | null;
  url: string | null;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral' | string;
  published_at: string | null;
}

export interface LandingPayload {
  generated_at: string;
  stats: LandingStats;
  recent: RecentVerdict[];
  showcase: Showcase | null;
  quotes: Quote[];
  series: SeriesPoint[];
  /** Six months of daily closes for every ticker in `quotes`. */
  series_by_ticker?: Record<string, SeriesPoint[]>;
  news: Headline[];
}

async function fetchLanding(): Promise<LandingPayload> {
  const res = await fetch(`${getApiBase()}/api/public/landing`);
  if (!res.ok) throw new Error(`Landing data ${res.status}`);
  return res.json();
}

export function useLandingData() {
  return useQuery<LandingPayload>({
    queryKey: ['public-landing'],
    queryFn: fetchLanding,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

/* ------------------------------------------------------------------ */
/*  Formatting                                                         */
/* ------------------------------------------------------------------ */

export const STANCE_TEXT: Record<Stance, string> = {
  bullish: 'text-gain',
  bearish: 'text-loss',
  neutral: 'text-chart-3',
};

export const STANCE_BG: Record<Stance, string> = {
  bullish: 'bg-gain',
  bearish: 'bg-loss',
  neutral: 'bg-chart-3',
};

export const STANCE_TINT: Record<Stance, string> = {
  bullish: 'bg-gain/10 text-gain border-gain/25',
  bearish: 'bg-loss/10 text-loss border-loss/25',
  neutral: 'bg-chart-3/10 text-chart-3 border-chart-3/25',
};

/** "BUY" → "Buy", "UNDERWEIGHT" → "Underweight". */
export function decisionLabel(decision: string | null | undefined): string {
  if (!decision) return 'Pending';
  const d = decision.toLowerCase();
  return d.charAt(0).toUpperCase() + d.slice(1);
}

export function formatRuntime(seconds: number | null | undefined): string {
  if (!seconds && seconds !== 0) return '—';
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s} s`;
  return s ? `${m} min ${s} s` : `${m} min`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatPrice(value: number, ticker?: string): string {
  const inr = ticker?.endsWith('.NS') || ticker?.endsWith('.BO');
  return value.toLocaleString(inr ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: inr ? 'INR' : 'USD',
    maximumFractionDigits: 2,
  });
}

export function formatPct(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}
