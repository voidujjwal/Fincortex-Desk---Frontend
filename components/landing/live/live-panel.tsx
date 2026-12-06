'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { CandlestickChart, Landmark, MessageSquare, Newspaper, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  STANCE_BG,
  STANCE_TEXT,
  decisionLabel,
  formatDate,
  formatPct,
  formatPrice,
  formatRuntime,
  type LandingPayload,
} from '@/lib/landing-data';
import { PriceChart } from './price-chart';

const AGENT_ICON: Record<string, typeof CandlestickChart> = {
  technical: CandlestickChart,
  fundamental: Landmark,
  news: Newspaper,
  social: MessageSquare,
};

function ConfidenceRing({ value, stance }: { value: number; stance: 'bullish' | 'bearish' | 'neutral' }) {
  const reduce = useReducedMotion();
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden>
      <circle cx="40" cy="40" r={r} fill="none" stroke="white" strokeOpacity="0.08" strokeWidth="6" />
      <motion.circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className={cn(
          stance === 'bullish' ? 'stroke-gain' : stance === 'bearish' ? 'stroke-loss' : 'stroke-chart-3'
        )}
        strokeDasharray={c}
        initial={reduce ? false : { strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - value / 100) }}
        transition={{ duration: 1.4, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

export function LivePanelSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-stage-raised p-5 lg:grid-cols-[1.6fr_1fr]" aria-busy>
      <div className="h-[300px] animate-pulse rounded-xl bg-white/[0.04]" />
      <div className="space-y-4">
        <div className="h-[140px] animate-pulse rounded-xl bg-white/[0.04]" />
        <div className="h-[140px] animate-pulse rounded-xl bg-white/[0.04]" />
      </div>
    </div>
  );
}

export function LiveOffline() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-stage-raised px-6 py-16 text-center">
      <WifiOff className="h-6 w-6 text-white/40" />
      <p className="text-base font-medium text-white">The live desk feed is offline</p>
      <p className="max-w-sm text-sm leading-relaxed text-white/55">
        Real runs and prices load from the research backend. Start it on port 8000, then refresh.
      </p>
    </div>
  );
}

/**
 * Hero panel: the most recent complete run, its real price history,
 * the verdict and the agents (with the model each one ran on).
 */
export function LivePanel({ data }: { data: LandingPayload }) {
  const s = data.showcase;
  if (!s) return <LiveOffline />;
  const quote = data.quotes.find((q) => q.ticker === s.ticker);
  const bull = s.bull.confidence ?? 0;
  const bear = s.bear.confidence ?? 0;
  const bullShare = bull + bear ? (bull / (bull + bear)) * 100 : 50;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-stage-raised text-left shadow-[0_40px_120px_-40px_hsl(var(--brand)/0.35)]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-3 text-[12px] text-white/50">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gain/60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-gain" />
        </span>
        Latest completed run
        <span className="ml-auto">{formatDate(s.completed_at)}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr]">
        {/* chart */}
        <div className="min-w-0 border-b border-white/[0.06] p-5 lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
            <p className="text-2xl font-medium tracking-tight text-white">{s.ticker}</p>
            {quote && (
              <>
                <p className="font-mono text-lg text-white/80">{formatPrice(quote.price, s.ticker)}</p>
                <p className={cn('font-mono text-sm', quote.change_pct >= 0 ? 'text-gain' : 'text-loss')}>
                  {formatPct(quote.change_pct)} today
                </p>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-white/40">Last three months of closes. Hover to read a day.</p>
          {data.series.length > 1 ? (
            <PriceChart series={data.series} ticker={s.ticker} className="mt-4 h-[220px]" />
          ) : (
            <div className="mt-4 grid h-[220px] place-items-center rounded-lg bg-white/[0.03] text-sm text-white/40">
              Price history is unavailable for {s.ticker}
            </div>
          )}
        </div>

        {/* verdict */}
        <div className="flex min-w-0 flex-col gap-5 p-5">
          <div className="flex items-center gap-4">
            <div className="relative grid place-items-center">
              <ConfidenceRing value={s.confidence ?? 0} stance={s.stance} />
              <span className="absolute font-mono text-sm text-white">{s.confidence ?? '—'}%</span>
            </div>
            <div>
              <p className="text-xs text-white/45">Final call</p>
              <p className={cn('text-3xl font-medium tracking-tight', STANCE_TEXT[s.stance])}>
                {decisionLabel(s.decision)}
              </p>
              <p className="text-xs text-white/45">
                {s.risk_level ? `${decisionLabel(s.risk_level)} risk` : 'Risk not rated'}, {formatRuntime(s.runtime_s)} run
              </p>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-white/50">
              <span>Bull {bull}%</span>
              <span>Bear {bear}%</span>
            </div>
            <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.span
                className="h-full bg-gain"
                initial={{ width: '50%' }}
                animate={{ width: `${bullShare}%` }}
                transition={{ duration: 1.2, delay: 1.3, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className="h-full flex-1 bg-loss/80" />
            </div>
            <p className="mt-1.5 text-[11px] text-white/40">
              {s.winner ? `The ${s.winner} case won the debate` : 'Debate result not recorded'}
            </p>
          </div>

          <ul className="space-y-2">
            {s.agents.map((a, i) => {
              const Icon = AGENT_ICON[a.key] ?? CandlestickChart;
              return (
                <motion.li
                  key={a.key}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.12, duration: 0.5 }}
                  className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2"
                >
                  <Icon className="h-3.5 w-3.5 text-brand-soft" />
                  <span className="whitespace-nowrap text-[12px] text-white/80">{a.label}</span>
                  <span className="ml-auto truncate font-mono text-[10.5px] text-white/35">{a.model}</span>
                  <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', STANCE_BG.bullish)} aria-label="done" />
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
