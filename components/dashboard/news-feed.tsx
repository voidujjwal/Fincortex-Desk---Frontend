'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Newspaper,
  ArrowUpRight,
  ChevronDown,
  SlidersHorizontal,
  Building2,
  RefreshCw,
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getLogoGradient, type NewsItem, type Impact, type Sentiment } from '@/lib/market-data';
import type { WatchDecision } from '@/components/dashboard/watchlist-panel';
import { cn } from '@/lib/utils';

type SortKey = 'relevant' | 'recent' | 'impact';

const SENTIMENT_STYLES: Record<Sentiment, string> = {
  Bullish: 'bg-success/15 text-success border-success/30',
  Bearish: 'bg-destructive/15 text-destructive border-destructive/30',
  Neutral: 'bg-muted/60 text-muted-foreground border-border/60',
};

const IMPACT_STYLES: Record<Impact, string> = {
  High: 'bg-warning/15 text-warning border-warning/30',
  Medium: 'bg-muted/60 text-muted-foreground border-border/60',
  Low: 'bg-muted/40 text-muted-foreground/70 border-border/40',
};

function timeAgo(iso: string): string {
  const date = new Date(iso);
  if (!iso || isNaN(date.getTime())) return 'recent';
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function NewsFeed({
  items,
  decisions,
  onSelectTicker,
  onRefresh,
  refreshing = false,
  status = 'ready',
  sample = false,
  onRetry,
  className,
}: {
  items: NewsItem[];
  /** loading: first fetch; error: the feed could not be reached. */
  status?: 'loading' | 'error' | 'ready';
  /** Demo accounts see generated headlines; they are labelled as samples. */
  sample?: boolean;
  onRetry?: () => void;
  decisions: Record<string, WatchDecision>;
  onSelectTicker: (ticker: string) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  className?: string;
}) {
  const [sort, setSort] = useState<SortKey>('relevant');
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  function toggleExpand(id: string) {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleCardClick(news: NewsItem) {
    if (decisions[news.ticker]) {
      onSelectTicker(news.ticker);
    } else {
      toggleExpand(news.id);
    }
  }

  const sorted = useMemo(() => {
    const list = [...items];
    if (sort === 'recent') {
      list.sort((a, b) => +new Date(b.time) - +new Date(a.time));
    } else if (sort === 'impact') {
      const rank = { High: 0, Medium: 1, Low: 2 } as const;
      list.sort((a, b) => rank[a.impact] - rank[b.impact] || +new Date(b.time) - +new Date(a.time));
    }
    return list;
  }, [items, sort]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className={className}
    >
      <GlassCard className="flex h-full flex-col overflow-hidden rounded-2xl">
        {/* header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold">News For Your Interest</h2>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {sample
                ? 'Sample headlines for demo mode. Real accounts see live news for their watchlist.'
                : 'Based on your watchlist and recently researched companies'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Refresh news"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 bg-muted/30 text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"
              >
                <RefreshCw
                  className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')}
                />
              </button>
            )}
            <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="h-8 w-[150px] border-border/60 bg-muted/30 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevant">Most relevant</SelectItem>
                <SelectItem value="recent">Most recent</SelectItem>
                <SelectItem value="impact">Highest impact</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* feed */}
        <div className="scrollbar-thin max-h-[640px] flex-1 space-y-2.5 overflow-y-auto p-3">
          {status === 'loading' && sorted.length === 0 ? (
            <div className="space-y-2.5" aria-busy="true" aria-label="Loading news">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-muted/50" />
              ))}
            </div>
          ) : status === 'error' && sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
              <Newspaper className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Couldn&rsquo;t load news</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  The news service didn&rsquo;t respond. Your research is unaffected.
                </p>
              </div>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  disabled={refreshing}
                  className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:opacity-60"
                >
                  {refreshing ? 'Trying again…' : 'Try again'}
                </button>
              )}
            </div>
          ) : sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
              <Newspaper className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No recent news for your watchlist yet. Add stocks to your watchlist, or check back after the next refresh.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {sorted.map((news) => {
                const verdict = decisions[news.ticker];
                const expanded = expandedIds.includes(news.id);
                return (
                  <motion.div
                    key={news.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={() => handleCardClick(news)}
                    role="button"
                    tabIndex={0}
                    aria-expanded={verdict ? undefined : expanded}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCardClick(news);
                      }
                    }}
                    className={cn(
                      'group cursor-pointer rounded-xl border p-3.5 transition-[border-color,background-color,box-shadow,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      expanded
                        ? 'border-primary/40 bg-primary/5 shadow-md shadow-primary/5'
                        : 'border-border/60 bg-card/40 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* company mark */}
                      <div
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-bold text-white',
                          getLogoGradient(news.ticker)
                        )}
                      >
                        {news.ticker.slice(0, 2)}
                      </div>

                      {/* content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold">{news.ticker}</span>
                          <span className="truncate text-[11px] text-muted-foreground">
                            {news.company}
                          </span>
                          {verdict && (
                            <span className="rounded-full bg-primary/10 px-1.5 py-px text-[9px] font-semibold text-primary">
                              AI: {verdict.decision}
                              {verdict.confidence != null && ` ${verdict.confidence}%`}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-sm font-medium leading-snug group-hover:text-primary transition-colors">
                          {news.headline}
                        </h3>

                        <AnimatePresence initial={false}>
                          {expanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <p className="mt-2 rounded-lg border border-border/40 bg-muted/20 p-2.5 text-xs leading-relaxed text-muted-foreground">
                                {news.summary}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* meta */}
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                          {news.url ? (
                            <a
                              href={news.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1 transition-colors hover:text-primary"
                            >
                              <Building2 className="h-3 w-3" /> {news.source}
                              <ArrowUpRight className="h-2.5 w-2.5" />
                            </a>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" /> {news.source}
                            </span>
                          )}
                          <span>{timeAgo(news.time)}</span>
                          <span
                            className={cn(
                              'rounded-full border px-1.5 py-px text-[9px] font-semibold',
                              SENTIMENT_STYLES[news.sentiment]
                            )}
                          >
                            {news.sentiment}
                          </span>
                          <span
                            className={cn(
                              'rounded-full border px-1.5 py-px text-[9px] font-semibold',
                              IMPACT_STYLES[news.impact]
                            )}
                          >
                            {news.impact} impact
                          </span>
                        </div>
                      </div>

                      {/* thumbnail placeholder */}
                      <div className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                        <div className="flex h-12 w-16 items-center justify-center overflow-hidden rounded-lg border border-border/40 bg-muted/30">
                          <ArrowUpRight className="h-4 w-4 text-muted-foreground/50" />
                        </div>
                        <ChevronDown
                          className={cn(
                            'h-3.5 w-3.5 text-muted-foreground transition-transform',
                            expanded && 'rotate-180'
                          )}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}
