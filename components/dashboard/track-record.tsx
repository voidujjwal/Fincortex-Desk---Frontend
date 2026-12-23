'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/shared/glass-card';
import { CountUp, GrowBar, revealGroup, revealItem } from '@/components/shared/motion';
import type { LearningSummary, ScoredCall } from '@/lib/types';
import { cn } from '@/lib/utils';

function num(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

function fmt(n: number | null) {
  if (n == null) return '—';
  return `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
}

function word(d: string | null) {
  const v = (d || '').toUpperCase();
  return v ? v.charAt(0) + v.slice(1).toLowerCase() : 'Call';
}

/** One scored call: what the desk said, and what the position made against the market. */
function Row({ call, scale, i }: { call: ScoredCall; scale: number; i: number }) {
  const pos = num(call.outcome_position_return_pct);
  const mkt = num(call.outcome_benchmark_return_pct);
  const hold = (call.decision || '').toUpperCase() === 'HOLD';
  const won = pos != null && pos > 0;
  const pct = pos == null ? 0 : (Math.abs(pos) / scale) * 50;
  return (
    <motion.li variants={revealItem} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3 py-2.5">
      <div className="min-w-0">
        <div className="truncate font-mono text-sm font-semibold">{call.ticker}</div>
        <div className="text-xs text-muted-foreground">
          {word(call.decision)} ·{' '}
          {new Date(call.analysis_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>
      </div>
      {/* a centred track: gains grow right, losses grow left */}
      <div className="relative h-2 rounded-full bg-muted/50" aria-hidden>
        <span className="absolute inset-y-0 left-1/2 w-px bg-border" />
        {pos != null && pos !== 0 && (
          <span className={cn('absolute inset-y-0 flex', pos > 0 ? 'left-1/2' : 'right-1/2 justify-end')} style={{ width: '50%' }}>
            <GrowBar
              pct={(pct / 50) * 100}
              origin={pos > 0 ? 'left' : 'right'}
              delay={0.1 + i * 0.05}
              className={cn('block h-full rounded-full', pos > 0 ? 'bg-success' : 'bg-destructive')}
            />
          </span>
        )}
      </div>
      <div className="text-right">
        <div
          className={cn(
            'text-sm font-semibold tabular-nums',
            hold ? 'text-muted-foreground' : won ? 'text-success' : 'text-destructive'
          )}
        >
          {hold ? 'Held' : fmt(pos)}
        </div>
        <div className="text-xs tabular-nums text-muted-foreground">market {fmt(mkt)}</div>
      </div>
    </motion.li>
  );
}

/** How the desk's past calls played out once their holding period ended. */
export function TrackRecord({ learning, className }: { learning: LearningSummary | null | undefined; className?: string }) {
  const days = learning?.holding_days ?? 20;
  const calls = (learning?.recent ?? []).slice(0, 5);
  const scale = Math.max(5, ...calls.map((c) => Math.abs(num(c.outcome_position_return_pct) ?? 0)));
  const avg = num(learning?.avg_position_return_pct);

  return (
    <GlassCard className={cn('flex flex-col p-4 md:p-5', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">How past calls played out</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Each call is checked {days} trading days later, against the market.
          </p>
        </div>
        {avg != null && (
          <div className="text-right">
            <div className={cn('text-lg font-semibold tabular-nums', avg >= 0 ? 'text-success' : 'text-destructive')}>
              <CountUp value={avg} decimals={1} prefix={avg > 0 ? '+' : ''} suffix="%" />
            </div>
            <div className="text-xs text-muted-foreground">average per directional call</div>
          </div>
        )}
      </div>

      {learning === undefined ? (
        <div className="mt-4 space-y-3" aria-busy="true" aria-label="Loading track record">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-9 animate-pulse rounded-md bg-muted/50" />
          ))}
        </div>
      ) : calls.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col justify-center rounded-lg border border-dashed border-border p-5 text-sm text-muted-foreground">
          <p>No call has reached its {days}-day check yet.</p>
          <p className="mt-1 text-xs">
            Once one does, you&rsquo;ll see what the position made here, and the agents write a lesson they recall on the
            next run.{' '}
            <Link href="/new-analysis" className="font-medium text-primary underline-offset-4 hover:underline">
              Start research
            </Link>
          </p>
        </div>
      ) : (
        <motion.ul variants={revealGroup} initial="hidden" animate="show" className="mt-2 divide-y divide-border/50">
          {calls.map((c, i) => (
            <Row key={c.id} call={c} scale={scale} i={i} />
          ))}
        </motion.ul>
      )}
    </GlassCard>
  );
}
