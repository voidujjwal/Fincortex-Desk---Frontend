'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  STANCE_BG,
  STANCE_TINT,
  decisionLabel,
  formatDate,
  formatRuntime,
  type RecentVerdict,
  type Stance,
} from '@/lib/landing-data';

const FILTERS: { key: 'all' | Stance; label: string }[] = [
  { key: 'all', label: 'All calls' },
  { key: 'bullish', label: 'Bullish' },
  { key: 'neutral', label: 'Hold' },
  { key: 'bearish', label: 'Bearish' },
];

/** The desk's most recent real verdicts, filterable by stance. */
export function VerdictLedger({ items }: { items: RecentVerdict[] }) {
  const [filter, setFilter] = useState<'all' | Stance>('all');
  const rows = useMemo(
    () => items.map((v, i) => ({ ...v, id: `${v.ticker}-${v.completed_at ?? i}` })).filter((v) => filter === 'all' || v.stance === filter),
    [items, filter]
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length, bullish: 0, bearish: 0, neutral: 0 };
    items.forEach((v) => (c[v.stance] += 1));
    return c;
  }, [items]);

  return (
    <div>
      <LayoutGroup id="ledger-filter">
        <div role="tablist" aria-label="Filter verdicts" className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'relative rounded-full px-4 py-2 text-sm transition-colors',
                filter === f.key ? 'text-stage' : 'text-white/60 hover:text-white'
              )}
            >
              {filter === f.key && (
                <motion.span
                  layoutId="ledger-pill"
                  className="absolute inset-0 rounded-full bg-white"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">
                {f.label} <span className="font-mono text-xs opacity-60">{counts[f.key]}</span>
              </span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08]">
        <div className="hidden grid-cols-[1fr_1fr_1.4fr_0.8fr_0.9fr_1fr] gap-4 border-b border-white/[0.08] bg-white/[0.03] px-6 py-3 text-xs text-white/45 md:grid">
          <span>Ticker</span>
          <span>Call</span>
          <span>Confidence</span>
          <span>Risk</span>
          <span>Run time</span>
          <span className="text-right">Finished</span>
        </div>
        <ul>
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((v) => (
              <motion.li
                key={v.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 items-center gap-x-4 gap-y-2 border-b border-white/[0.05] px-6 py-4 transition-colors last:border-b-0 hover:bg-white/[0.025] md:grid-cols-[1fr_1fr_1.4fr_0.8fr_0.9fr_1fr]"
              >
                <span className="font-medium text-white">
                  {v.ticker}
                  <span className="ml-2 text-xs text-white/35">{v.market}</span>
                </span>
                <span className="justify-self-end md:justify-self-start">
                  <span className={cn('rounded-full border px-2.5 py-1 text-xs', STANCE_TINT[v.stance])}>
                    {decisionLabel(v.decision)}
                  </span>
                </span>
                <span className="col-span-2 flex items-center gap-3 md:col-span-1">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.span
                      className={cn('block h-full rounded-full', STANCE_BG[v.stance])}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${v.confidence ?? 0}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </span>
                  <span className="w-10 text-right font-mono text-xs text-white/70">
                    {v.confidence != null ? `${Math.round(v.confidence)}%` : '—'}
                  </span>
                </span>
                <span className="text-sm text-white/60">{v.risk_level ? decisionLabel(v.risk_level) : 'Not rated'}</span>
                <span className="font-mono text-sm text-white/60">{formatRuntime(v.runtime_s)}</span>
                <span className="text-sm text-white/45 md:text-right">{formatDate(v.completed_at)}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {rows.length === 0 && (
          <p className="px-6 py-10 text-center text-sm text-white/45">No calls of this kind yet.</p>
        )}
      </div>
    </div>
  );
}
