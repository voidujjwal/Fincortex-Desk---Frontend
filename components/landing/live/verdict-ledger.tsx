'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, LineChart } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  STANCE_BG,
  STANCE_TEXT,
  decisionLabel,
  formatDate,
  formatRuntime,
  type RecentVerdict,
  type Stance,
} from '@/lib/landing-data';

const FILTERS: { key: 'all' | Stance; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'bullish', label: 'Bullish' },
  { key: 'neutral', label: 'Hold' },
  { key: 'bearish', label: 'Bearish' },
];

type SortKey = 'completed_at' | 'confidence' | 'runtime_s';
const COLS = 'md:grid-cols-[1.1fr_0.9fr_1.6fr_0.8fr_0.9fr_1fr_40px]';
const SPRING = { type: 'spring', bounce: 0, duration: 0.35 } as const;

/**
 * The desk's most recent real verdicts. Filter by stance, sort by any number,
 * and open a ticker's chart in the console above.
 */
export function VerdictLedger({
  items,
  onOpen,
  chartable,
}: {
  items: RecentVerdict[];
  onOpen?: (ticker: string) => void;
  chartable?: Set<string>;
}) {
  const [filter, setFilter] = useState<'all' | Stance>('all');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'completed_at', dir: -1 });

  const rows = useMemo(() => {
    const val = (v: RecentVerdict) => {
      const x = v[sort.key];
      return typeof x === 'string' ? Date.parse(x) : x ?? -Infinity;
    };
    return items
      .map((v, i) => ({ ...v, id: `${v.ticker}-${v.completed_at ?? i}-${i}` }))
      .filter((v) => filter === 'all' || v.stance === filter)
      .sort((a, b) => (val(a) - val(b)) * sort.dir);
  }, [items, filter, sort]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length, bullish: 0, bearish: 0, neutral: 0 };
    items.forEach((v) => (c[v.stance] += 1));
    return c;
  }, [items]);

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: -1 }));

  const sortHead = (k: SortKey, label: string, className?: string) => (
    <button
      type="button"
      onClick={() => toggleSort(k)}
      aria-label={`Sort by ${label.toLowerCase()}`}
      className={cn(
        'inline-flex items-center gap-1 rounded outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
        sort.key === k && 'text-foreground',
        className
      )}
    >
      {label}
      {sort.key === k && (sort.dir === 1 ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />)}
    </button>
  );

  return (
    <div>
      <LayoutGroup id="ledger-filter">
        <div role="tablist" aria-label="Filter calls by stance" className="inline-flex rounded-md bg-muted p-0.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'relative rounded px-3.5 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                filter === f.key ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {filter === f.key && (
                <motion.span layoutId="ledger-pill" className="absolute inset-0 rounded bg-card shadow-sm" transition={SPRING} />
              )}
              <span className="relative">
                {f.label} <span className="tabular-nums text-muted-foreground">{counts[f.key]}</span>
              </span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <div className={cn('hidden gap-4 border-b border-border px-5 py-3 text-xs text-muted-foreground md:grid', COLS)}>
          <span>Ticker</span>
          <span>Call</span>
          {sortHead('confidence', 'Confidence', 'justify-self-start')}
          <span>Risk</span>
          {sortHead('runtime_s', 'Run time', 'justify-self-start')}
          {sortHead('completed_at', 'Finished', 'justify-self-end')}
          <span className="sr-only">Chart</span>
        </div>
        <ul>
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((v) => {
              const canOpen = !!onOpen && (!chartable || chartable.has(v.ticker));
              return (
                <motion.li
                  key={v.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ layout: SPRING, opacity: { duration: 0.15 } }}
                  className={cn(
                    'group grid grid-cols-2 items-center gap-x-4 gap-y-2 border-b border-border px-5 py-3.5 last:border-b-0',
                    COLS,
                    canOpen && 'cursor-pointer transition-colors hover:bg-muted/60'
                  )}
                  onClick={canOpen ? () => onOpen!(v.ticker) : undefined}
                >
                  <span className="text-sm font-medium text-foreground">
                    {v.ticker}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">{v.market}</span>
                  </span>
                  <span className={cn('justify-self-end text-sm font-medium md:justify-self-start', STANCE_TEXT[v.stance])}>
                    {decisionLabel(v.decision)}
                  </span>
                  <span className="col-span-2 flex items-center gap-3 md:col-span-1">
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                      <motion.span
                        className={cn('block h-full origin-left rounded-full', STANCE_BG[v.stance])}
                        style={{ width: `${v.confidence ?? 0}%` }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </span>
                    <span className="w-10 text-right text-xs tabular-nums text-foreground/90">
                      {v.confidence != null ? `${Math.round(v.confidence)}%` : '—'}
                    </span>
                  </span>
                  <span className="text-sm text-muted-foreground">{v.risk_level ? decisionLabel(v.risk_level) : 'Not rated'}</span>
                  <span className="text-sm tabular-nums text-muted-foreground">{formatRuntime(v.runtime_s)}</span>
                  <span className="text-sm text-muted-foreground md:text-right">{formatDate(v.completed_at)}</span>
                  <span className="hidden justify-self-end md:block">
                    {canOpen && (
                      <button
                        type="button"
                        aria-label={`Show ${v.ticker} chart`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpen!(v.ticker);
                        }}
                        className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground opacity-0 outline-none transition-opacity focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover:opacity-100"
                      >
                        <LineChart className="h-4 w-4" />
                      </button>
                    )}
                  </span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        {rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-muted-foreground">No calls of this kind yet.</p>}
      </div>
    </div>
  );
}
