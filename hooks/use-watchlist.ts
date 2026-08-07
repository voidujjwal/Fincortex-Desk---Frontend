'use client';

import { useCallback, useEffect, useState } from 'react';
import { getCompanyName, getLogoGradient, type WatchStock } from '@/lib/market-data';
import { api } from '@/lib/api';

const STORAGE_KEY = 'fincortex-desk-watchlist';

const DEFAULT_WATCHLIST: WatchStock[] = [
  { ticker: 'AAPL', company: '', market: 'US' },
  { ticker: 'NVDA', company: '', market: 'US' },
  { ticker: 'TSLA', company: '', market: 'US' },
  { ticker: 'MSFT', company: '', market: 'US' },
  { ticker: 'BTC', company: '', market: 'Crypto' },
  { ticker: 'GOOGL', company: '', market: 'US' },
];

function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem('fincortex-desk-demo-user') !== null;
}

/** Fire-and-forget sync of watchlist changes to the backend interests. */
function syncInterest(ticker: string, market: string, remove: boolean) {
  if (isDemoMode()) return;
  if (remove) {
    api.removeInterest(ticker).catch(() => {});
  } else {
    api.addInterest(ticker, market, 'watchlist').catch(() => {});
  }
}

function hydrate(items: WatchStock[]): WatchStock[] {
  return items.map((s) => ({
    ticker: s.ticker.toUpperCase(),
    company: s.company || getCompanyName(s.ticker),
    market: s.market || 'US',
  }));
}

export function useWatchlist() {
  const [items, setItems] = useState<WatchStock[]>(() => {
    if (typeof window === 'undefined') return hydrate(DEFAULT_WATCHLIST);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as WatchStock[]) : null;
      const list = Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_WATCHLIST;
      return hydrate(list);
    } catch {
      return hydrate(DEFAULT_WATCHLIST);
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // storage unavailable — ignore
    }
  }, [items]);

  const add = useCallback((ticker: string, market = 'US') => {
    const t = ticker.trim().toUpperCase();
    if (!t) return false;
    let added = false;
    setItems((prev) => {
      if (prev.some((s) => s.ticker === t)) return prev;
      added = true;
      return [...prev, { ticker: t, company: getCompanyName(t), market }];
    });
    if (added) syncInterest(t, market, false);
    return added;
  }, []);

  const remove = useCallback((ticker: string) => {
    const t = ticker.toUpperCase();
    setItems((prev) => prev.filter((s) => s.ticker !== t));
    syncInterest(t, 'US', true);
  }, []);

  const includes = useCallback(
    (ticker: string) => items.some((s) => s.ticker === ticker.toUpperCase()),
    [items]
  );

  return { items, add, remove, includes, gradientFor: getLogoGradient };
}
