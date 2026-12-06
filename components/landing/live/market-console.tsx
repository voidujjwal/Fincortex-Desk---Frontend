'use client';

import { useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion, AnimatePresence } from 'framer-motion';
import { WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  STANCE_TEXT,
  decisionLabel,
  formatDate,
  formatPct,
  formatPrice,
  type LandingPayload,
} from '@/lib/landing-data';
import { PriceChart } from './price-chart';

const RANGES = [
  { key: '1M', days: 22 },
  { key: '3M', days: 64 },
  { key: '6M', days: 999 },
] as const;
type RangeKey = (typeof RANGES)[number]['key'];

const SPRING = { type: 'spring', bounce: 0, duration: 0.35 } as const;

export function MarketConsoleSkeleton() {
  return (
    <div className="grid h-[440px] grid-cols-1 overflow-hidden rounded-xl border border-border bg-card md:grid-cols-[240px_1fr]" aria-busy>
      <div className="hidden space-y-2 border-r border-border p-3 md:block">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
      <div className="p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-[300px] animate-pulse rounded bg-muted/60" />
      </div>
    </div>
  );
}

export function MarketConsoleOffline() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <WifiOff className="h-5 w-5 text-muted-foreground" />
      <p className="text-base font-medium text-foreground">Live market data is offline</p>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        Prices and research runs load from the research backend. Start it on port 8000, then refresh this page.
      </p>
    </div>
  );
}

/**
 * The hero's working surface: every ticker the desk has researched, its real
 * price history, and the desk's most recent call pinned on the date it was made.
 */
export function MarketConsole({
  data,
  selected,
  onSelect,
}: {
  data: LandingPayload;
  selected: string | null;
  onSelect: (ticker: string) => void;
}) {
  const quotes = data.quotes;
  const [range, setRange] = useState<RangeKey>('6M');
  const listRef = useRef<HTMLDivElement>(null);
  const ticker = selected && quotes.some((q) => q.ticker === selected) ? selected : quotes[0]?.ticker;
  const quote = quotes.find((q) => q.ticker === ticker);

  const full = useMemo(
    () => (ticker ? data.series_by_ticker?.[ticker] ?? (ticker === data.showcase?.ticker ? data.series : []) : []),
    [data, ticker]
  );
  const days = RANGES.find((r) => r.key === range)!.days;
  const series = useMemo(() => full.slice(-days), [full, days]);

  const call = useMemo(() => data.recent.find((r) => r.ticker === ticker) ?? null, [data.recent, ticker]);
  const sinceCall = useMemo(() => {
    if (!call?.completed_at || !full.length) return null;
    const t = call.completed_at.slice(0, 10);
    const at = full.find((p) => p.date >= t);
    if (!at) return null;
    const last = full[full.length - 1].close;
    return { price: at.close, pct: ((last - at.close) / at.close) * 100 };
  }, [call, full]);

  if (!quotes.length || !ticker) return <MarketConsoleOffline />;

  const onKey = (e: React.KeyboardEvent) => {
    const i = quotes.findIndex((q) => q.ticker === ticker);
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const q = quotes[(next + quotes.length) % quotes.length];
    onSelect(q.ticker);
    listRef.current?.querySelector<HTMLButtonElement>(`[data-ticker="${q.ticker}"]`)?.focus();
  };

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-border bg-card text-left shadow-[0_1px_0_hsl(var(--border)),0_24px_64px_-32px_hsl(var(--foreground)/0.25)] md:grid-cols-[240px_1fr]">
      {/* ticker list */}
      <LayoutGroup id="console-tickers">
        <div
          ref={listRef}
          role="tablist"
          aria-label="Researched tickers"
          aria-orientation="vertical"
          onKeyDown={onKey}
          className="flex gap-1 overflow-x-auto border-b border-border p-2 md:flex-col md:overflow-visible md:border-b-0 md:border-r"
        >
          {quotes.map((q) => {
            const on = q.ticker === ticker;
            return (
              <button
                key={q.ticker}
                role="tab"
                data-ticker={q.ticker}
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onPointerDown={() => onSelect(q.ticker)}
                onClick={() => onSelect(q.ticker)}
                className="relative flex min-w-[140px] shrink-0 items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left outline-none transition-[transform] duration-100 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] md:min-w-0"
              >
                {on && (
                  <motion.span layoutId="console-active" transition={SPRING} className="absolute inset-0 rounded-md bg-muted" />
                )}
                <span className="relative">
                  <span className="block text-sm font-medium text-foreground">{q.ticker}</span>
                  <span className="block text-xs tabular-nums text-muted-foreground">{formatPrice(q.price, q.ticker)}</span>
                </span>
                <span className={cn('relative text-xs tabular-nums', q.change_pct >= 0 ? 'text-gain' : 'text-loss')}>
                  {formatPct(q.change_pct)}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* chart */}
      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={ticker}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              <p className="text-sm text-muted-foreground">{ticker}</p>
              {quote && (
                <p className="mt-0.5 flex items-baseline gap-3">
                  <span className="text-3xl font-medium tracking-tight tabular-nums text-foreground">
                    {formatPrice(quote.price, ticker)}
                  </span>
                  <span className={cn('text-sm tabular-nums', quote.change_pct >= 0 ? 'text-gain' : 'text-loss')}>
                    {formatPct(quote.change_pct)} last session
                  </span>
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          <LayoutGroup id="console-range">
            <div role="radiogroup" aria-label="Chart range" className="inline-flex rounded-md bg-muted p-0.5">
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  role="radio"
                  aria-checked={range === r.key}
                  onClick={() => setRange(r.key)}
                  className={cn(
                    'relative rounded px-3 py-1 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                    range === r.key ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {range === r.key && (
                    <motion.span layoutId="range-active" transition={SPRING} className="absolute inset-0 rounded bg-card shadow-sm" />
                  )}
                  <span className="relative">{r.key}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        {series.length > 1 ? (
          <PriceChart
            series={series}
            ticker={ticker}
            marker={call ? { date: call.completed_at ?? '', label: `${decisionLabel(call.decision)} call`, stance: call.stance } : null}
            className="mt-6 h-[260px] sm:h-[300px]"
          />
        ) : (
          <div className="mt-6 grid h-[260px] place-items-center rounded-md bg-muted/50 text-sm text-muted-foreground">
            Price history is unavailable for {ticker}
          </div>
        )}

        <div className="mt-5 border-t border-border pt-4 text-sm">
          {call ? (
            <p className="text-muted-foreground">
              Latest desk call on {ticker}:{' '}
              <span className={cn('font-medium', STANCE_TEXT[call.stance])}>{decisionLabel(call.decision)}</span>
              {call.confidence != null && <> at {Math.round(call.confidence)}% confidence</>}, {formatDate(call.completed_at)}.
              {sinceCall && (
                <>
                  {' '}
                  Price since the call:{' '}
                  <span className={cn('tabular-nums', sinceCall.pct >= 0 ? 'text-gain' : 'text-loss')}>
                    {formatPct(sinceCall.pct)}
                  </span>
                  .
                </>
              )}
            </p>
          ) : (
            <p className="text-muted-foreground">The desk has not completed a run on {ticker} yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
