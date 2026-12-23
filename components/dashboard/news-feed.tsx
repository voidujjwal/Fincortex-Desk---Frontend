'use client';

import { useEffect, useMemo, useState } from 'react';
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
import { type NewsItem, type Impact, type Sentiment } from '@/lib/market-data';
import type { WatchDecision } from '@/components/dashboard/watchlist-panel';
import { cn } from '@/lib/utils';
import { DECISION_STYLES } from '@/lib/constants';

type SortKey = 'relevant' | 'recent' | 'impact';

const PAGE = 5;
const SORT_KEY = 'fincortex-news-sort';

const SENTIMENT_STYLES: Record<Sentiment, string> = {
  Bullish: 'bg-success/15 text-success border-success/30',
  Bearish: 'bg-destructive/15 text-destructive border-destructive/30',
  Neutral: 'bg-muted/60 text-muted-foreground border-border/60',
};

const IMPACT_STYLES: Record<Impact, string> = {
  High: 'bg-warning/15 text-warning border-warning/30',
  Medium: 'bg-muted/60 text-muted-foreground border-border/60',
  Low: 'bg-muted/40 text-muted-foreground border-border/60',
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
  const [sort, setSortState] = useState<SortKey>('relevant');
  // Keep the reader's sort between visits.
  useEffect(() => {
    const saved = window.localStorage.getItem(SORT_KEY);
    if (saved === 'recent' || saved === 'impact' || saved === 'relevant') setSortState(saved);
  }, []);
  function setSort(v: SortKey) {
    setSortState(v);
    window.localStorage.setItem(SORT_KEY, v);
  }
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  function toggleExpand(id: string) {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const [limit, setLimit] = useState(PAGE);
  const [only, setOnly] = useState<string | null>(null);
  const tickers = useMemo(() => Array.from(new Set(items.map((n) => n.ticker))), [items]);

  const sorted = useMemo(() => {
    const list = only ? items.filter((n) => n.ticker === only) : [...items];
    if (sort === 'recent') {
      list.sort((a, b) => +new Date(b.time) - +new Date(a.time));
    } else if (sort === 'impact') {
      const rank = { High: 0, Medium: 1, Low: 2 } as const;
      list.sort((a, b) => rank[a.impact] - rank[b.impact] || +new Date(b.time) - +new Date(a.time));
    }
    return list;
  }, [items, sort, only]);

  return (
    <div className={className}>
      <GlassCard className="flex h-full flex-col overflow-hidden rounded-2xl">
        {/* header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">News on your stocks</h2>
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

        {/* one stock at a time */}
        {tickers.length > 1 && (
          <div role="group" aria-label="Filter news by stock" className="flex flex-wrap gap-1.5 border-b border-border/60 px-4 py-2.5">
            {[null, ...tickers].map((t) => {
              const active = only === t;
              return (
                <button
                  key={t ?? 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setOnly(t);
                    setLimit(PAGE);
                  }}
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    t && 'font-mono',
                    active
                      ? 'border-primary/60 bg-primary/15 text-foreground'
                      : 'border-border/60 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  {t ?? 'All'}
                </button>
              );
            })}
          </div>
        )}

        {/* feed */}
        <div className="flex-1 space-y-2.5 p-3">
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
              {sorted.slice(0, limit).map((news) => {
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
                    className={cn(
                      'group relative rounded-xl border p-3.5 transition-[border-color,background-color] duration-200 focus-within:ring-2 focus-within:ring-ring',
                      expanded
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border/60 bg-card/40 hover:border-primary/30'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {/* company mark */}
                      <div
                        aria-hidden
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/60 font-mono text-[11px] font-bold text-foreground"
                      >
                        {news.ticker.slice(0, 2)}
                      </div>

                      {/* content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold">{news.ticker}</span>
                          <span className="min-w-0 truncate text-xs text-muted-foreground">
                            {news.company}
                          </span>
                          {verdict && (
                            <button
                              type="button"
                              onClick={() => onSelectTicker(news.ticker)}
                              className={cn(
                                'relative z-10 shrink-0 rounded-full border px-2 py-px text-[11px] font-semibold transition-colors hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                DECISION_STYLES[verdict.decision].bg,
                                DECISION_STYLES[verdict.decision].text,
                                DECISION_STYLES[verdict.decision].border
                              )}
                              aria-label={`Open the desk's ${verdict.decision.toLowerCase()} call on ${news.ticker}`}
                            >
                              Desk: {verdict.decision.charAt(0) + verdict.decision.slice(1).toLowerCase()}
                              {verdict.confidence != null && ` ${verdict.confidence}%`}
                            </button>
                          )}
                        </div>
                        <h3 className="mt-1 text-sm font-medium leading-snug">
                          <button
                            type="button"
                            onClick={() => toggleExpand(news.id)}
                            aria-expanded={expanded}
                            className="text-left outline-none transition-colors after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] group-hover:text-primary"
                          >
                            {news.headline}
                          </button>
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
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          {news.url ? (
                            <a
                              href={news.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative z-10 flex items-center gap-1 transition-colors hover:text-primary"
                            >
                              <Building2 className="h-3.5 w-3.5" /> {news.source}
                              <ArrowUpRight className="h-2.5 w-2.5" />
                            </a>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3.5 w-3.5" /> {news.source}
                            </span>
                          )}
                          <span>{timeAgo(news.time)}</span>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-px text-[11px] font-medium',
                              SENTIMENT_STYLES[news.sentiment]
                            )}
                          >
                            {news.sentiment}
                          </span>
                          <span
                            className={cn(
                              'rounded-full border px-2 py-px text-[11px] font-medium',
                              IMPACT_STYLES[news.impact]
                            )}
                          >
                            {news.impact} impact
                          </span>
                        </div>
                      </div>

                      <div aria-hidden className="shrink-0 pt-1">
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
        {sorted.length > PAGE && (
          <div className="border-t border-border/60 p-2">
            <button
              type="button"
              onClick={() => setLimit((n) => (n >= sorted.length ? PAGE : n + PAGE))}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {limit >= sorted.length
                ? 'Show fewer'
                : `Show ${Math.min(PAGE, sorted.length - limit)} more`}
            </button>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
