'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useProfile, useRecentAnalyses, useUsage } from '@/hooks/use-data';
import { useWatchlist } from '@/hooks/use-watchlist';
import { useNews, useRefreshNews } from '@/hooks/use-news';
import { HeroChart } from '@/components/dashboard/hero-chart';
import {
  WatchlistPanel,
  type WatchDecision,
} from '@/components/dashboard/watchlist-panel';
import { NewsFeed } from '@/components/dashboard/news-feed';
import { UsageStats } from '@/components/dashboard/usage-stats';
import { RecentResearch } from '@/components/dashboard/recent-research';
import {
  generateNews,
  getCompanyName,
  type NewsEntity,
  type WatchStock,
} from '@/lib/market-data';
import type { AnalysisRow } from '@/lib/types';

function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem('fincortex-desk-demo-user') !== null;
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const { data: recent, isLoading } = useRecentAnalyses(6);
  const { data: usage } = useUsage();
  const watchlist = useWatchlist();
  const { data: newsData, isLoading: newsLoading } = useNews(watchlist.items);
  const refreshNews = useRefreshNews();

  const analyses = useMemo(
    () => (recent || []) as AnalysisRow[],
    [recent]
  );

  // previously researched stock (most recent analysis first)
  const lastResearched = analyses[0];

  // latest AI verdict per ticker (for chips + navigation)
  const analysisByTicker = useMemo(() => {
    const map: Record<string, WatchDecision> = {};
    for (const a of analyses) {
      if (a.decision && !map[a.ticker]) {
        map[a.ticker] = {
          decision: a.decision,
          confidence: a.confidence ?? null,
          id: a.id,
        };
      }
    }
    return map;
  }, [analyses]);

  // fallback entities (demo mode / API failure / empty feed)
  const entities = useMemo(() => {
    const list: NewsEntity[] = [];
    const seen = new Set<string>();
    for (const s of watchlist.items) {
      list.push({
        ticker: s.ticker,
        company: s.company,
        decision: analysisByTicker[s.ticker]?.decision ?? null,
      });
      seen.add(s.ticker);
    }
    for (const a of analyses) {
      if (!seen.has(a.ticker)) {
        list.push({
          ticker: a.ticker,
          company: a.company_name || getCompanyName(a.ticker),
          decision: a.decision ?? null,
        });
        seen.add(a.ticker);
      }
    }
    return list;
  }, [watchlist.items, analyses, analysisByTicker]);

  // real personalized news from the backend; fall back to synthetic feed
  const news = useMemo(() => {
    if (!isDemoMode() && newsData && newsData.items.length > 0) {
      return newsData.items;
    }
    return generateNews(entities, 9);
  }, [newsData, entities]);

  const newsRefreshing = refreshNews.isPending || newsLoading;

  function handleSelectStock(stock: WatchStock) {
    const verdict = analysisByTicker[stock.ticker];
    if (verdict) {
      router.push(`/analysis/${verdict.id}`);
    } else {
      toast.info(`No AI research for ${stock.ticker} yet — run one to see a verdict.`);
    }
  }

  function handleNewsSelect(ticker: string) {
    const verdict = analysisByTicker[ticker];
    if (verdict) {
      router.push(`/analysis/${verdict.id}`);
    }
  }

  // stats
  const todayAnalyses = analyses.filter((a) => {
    const d = new Date(a.created_at);
    return d.toDateString() === new Date().toDateString();
  }).length;
  const completed = analyses.filter((a) => a.status === 'completed');
  // Average only over runs where the trader stated a confidence.
  const rated = completed.filter((a) => a.confidence != null);
  const avgConfidence = rated.length
    ? Math.round(rated.reduce((s, a) => s + (a.confidence as number), 0) / rated.length)
    : null;
  // null means the plan has no daily limit.
  const dailyLimit: number | null = usage ? usage.daily_limit : (profile?.daily_limit ?? 4);
  const used = usage?.used_today ?? todayAnalyses;
  const remaining: number | null =
    dailyLimit == null ? null : (usage?.remaining ?? Math.max(0, dailyLimit - used));

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 md:px-6 md:py-8">
      {/* hero — TradingView chart of the last researched stock */}
      <HeroChart ticker={lastResearched?.ticker ?? 'AAPL'} market={lastResearched?.market ?? 'US'} />

      {/* watchlist + news — 25 / 75 split on desktop */}
      <div className="grid gap-6 lg:grid-cols-4">
        <WatchlistPanel
          className="lg:col-span-1"
          items={watchlist.items}
          onSelect={handleSelectStock}
          onAdd={(ticker, market) => {
            watchlist.add(ticker, market);
            toast.success(`${ticker.toUpperCase()} added to watchlist`);
          }}
          onRemove={watchlist.remove}
        />
        <NewsFeed
          className="lg:col-span-3"
          items={news}
          decisions={analysisByTicker}
          onSelectTicker={handleNewsSelect}
          onRefresh={() => {
            refreshNews.mutate();
            toast.info('Refreshing news…');
          }}
          refreshing={newsRefreshing}
        />
      </div>

      {/* daily usage + stats */}
      <UsageStats
        used={used}
        dailyLimit={dailyLimit}
        remaining={remaining}
        total={analyses.length}
        today={todayAnalyses}
        avgConfidence={avgConfidence}
        completedCount={completed.length}
      />

      {/* recent research */}
      <RecentResearch analyses={analyses} isLoading={isLoading} />
    </div>
  );
}
