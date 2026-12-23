'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { NewsItem, WatchStock } from '@/lib/market-data';

const NEWS_STALE_MS = 4 * 60 * 60 * 1000;

function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem('fincortex-desk-demo-user') !== null;
}

export interface NewsFeedData {
  items: NewsItem[];
  fetched_at: string | null;
  interests: string[];
}

/**
 * Personalized news feed for the current user.
 *
 * On first load with no registered interests, seeds them from the local
 * watchlist (defaults included) so the feed is populated immediately.
 * Data is considered fresh for 4 hours; the scheduler keeps it updated.
 */
export function useNews(watchlistItems: WatchStock[]) {
  return useQuery({
    queryKey: ['news'],
    queryFn: async (): Promise<NewsFeedData> => {
      // Demo accounts have no backend feed; the dashboard shows labelled samples.
      if (isDemoMode()) return { items: [], fetched_at: null, interests: [] };
      // Errors propagate so the feed can say it failed instead of looking empty.
      const data = await api.getNews(false);
      if (data.items.length === 0 && data.interests.length === 0 && watchlistItems.length > 0) {
        await api.syncInterests(
          watchlistItems.map((s) => ({ ticker: s.ticker, market: s.market }))
        );
        return api.getNews(false);
      }
      return data;
    },
    retry: 1,
    staleTime: NEWS_STALE_MS,
    refetchInterval: NEWS_STALE_MS,
  });
}

/** Force a fresh yfinance fetch via GET /api/news?refresh=true. */
export function useRefreshNews() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<NewsFeedData> => api.getNews(true),
    onSuccess: (data) => {
      qc.setQueryData(['news'], data);
      qc.invalidateQueries({ queryKey: ['news'] });
    },
  });
}

/** Register a stock as an interest (watchlist add). */
export function useAddInterest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ticker, market }: { ticker: string; market?: string }) =>
      api.addInterest(ticker, market, 'watchlist'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  });
}

/** Remove a stock from interests (watchlist remove). */
export function useRemoveInterest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ticker: string) => api.removeInterest(ticker),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['news'] }),
  });
}
