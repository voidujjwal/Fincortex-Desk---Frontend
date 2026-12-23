'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAnalysisSummary, useLearning, useRecentAnalyses, useUsage } from '@/hooks/use-data';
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
import { RunBar } from '@/components/dashboard/run-bar';
import { MarketHours } from '@/components/dashboard/market-hours';
import { TrackRecord } from '@/components/dashboard/track-record';
import { DeskActivity } from '@/components/dashboard/desk-activity';
import { MotionConfig } from 'framer-motion';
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
  const { data: recent, isLoading, isError: recentError, refetch: refetchRecent } = useRecentAnalyses(6);
  const { data: usage } = useUsage();
  const { data: summary, isError: summaryError, refetch: refetchSummary } = useAnalysisSummary();
  const { data: learning, isError: learningError } = useLearning();
  const watchlist = useWatchlist();
  const { data: newsData, isLoading: newsLoading, isError: newsError, refetch: refetchNews } = useNews(watchlist.items);
  // Read after mount so server and client render the same first frame.
  const [demo, setDemo] = useState(false);
  useEffect(() => setDemo(isDemoMode()), []);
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

  // Real accounts only ever see the backend feed. Generated headlines are for
  // demo mode alone, and the feed labels them as samples.
  const news = useMemo(
    () => (demo ? generateNews(entities, 9) : newsData?.items ?? []),
    [demo, newsData, entities]
  );

  const newsRefreshing = refreshNews.isPending || newsLoading;

  function handleSelectStock(stock: WatchStock) {
    const verdict = analysisByTicker[stock.ticker];
    if (verdict) {
      router.push(`/analysis/${verdict.id}`);
    } else {
      router.push(`/new-analysis?ticker=${encodeURIComponent(stock.ticker)}&market=${encodeURIComponent(stock.market)}`);
    }
  }

  function handleNewsSelect(ticker: string) {
    const verdict = analysisByTicker[ticker];
    if (verdict) {
      router.push(`/analysis/${verdict.id}`);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 md:px-6 md:py-8">
      {/* what the page is, and the one action it exists for */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your research desk</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            The desk&rsquo;s latest calls on your stocks, then the news and charts behind them.
          </p>
          <MarketHours className="mt-3" />
        </div>
        <RunBar
          remaining={usage === undefined ? undefined : usage.remaining}
          dailyLimit={usage?.daily_limit}
        />
      </header>

      {/* the calls come first: they are what the desk produces */}
      <RecentResearch
        analyses={analyses}
        isLoading={isLoading}
        isError={recentError}
        onRetry={() => refetchRecent()}
      />

      <UsageStats
        summary={summary ?? null}
        failed={summaryError}
        learning={learningError ? null : learning}
        onRetry={() => refetchSummary()}
      />

      {/* how the calls held up, and what the desk did lately */}
      <div className="grid gap-6 lg:grid-cols-5">
        <TrackRecord className="lg:col-span-3" learning={learningError ? null : learning} />
        <DeskActivity className="lg:col-span-2" analyses={analyses} learning={learningError ? null : learning} />
      </div>

      {/* watchlist + news: 25 / 75 split on desktop */}
      <div className="grid gap-6 lg:grid-cols-4">
        <WatchlistPanel
          className="lg:col-span-1"
          items={watchlist.items}
          onSelect={handleSelectStock}
          onAdd={(ticker, market) => {
            watchlist.add(ticker, market);
            toast.success(`${ticker.toUpperCase()} added to watchlist`);
          }}
          onRemove={(stock) => {
            watchlist.remove(stock.ticker);
            toast(`${stock.ticker} removed from watchlist`, {
              action: { label: 'Undo', onClick: () => watchlist.add(stock.ticker, stock.market) },
            });
          }}
          decisions={analysisByTicker}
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
          sample={demo}
          status={demo ? 'ready' : newsLoading ? 'loading' : newsError ? 'error' : 'ready'}
          onRetry={() => refetchNews()}
        />
      </div>

      {/* price context for the most recent run */}
      {lastResearched && (
        <HeroChart
          ticker={lastResearched.ticker}
          market={lastResearched.market}
          decision={analysisByTicker[lastResearched.ticker]?.decision}
          confidence={analysisByTicker[lastResearched.ticker]?.confidence}
          calledAt={analyses.find((a) => a.ticker === lastResearched.ticker && a.decision)?.created_at}
          href={analysisByTicker[lastResearched.ticker] ? `/analysis/${analysisByTicker[lastResearched.ticker].id}` : undefined}
        />
      )}
    </div>
    </MotionConfig>
  );
}
