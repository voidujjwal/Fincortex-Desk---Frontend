'use client';

import { motion } from 'framer-motion';
import { GlassCard } from '@/components/shared/glass-card';
import { CountUp, Reveal, revealItem } from '@/components/shared/motion';
import type { LearningSummary } from '@/lib/types';
import { cn } from '@/lib/utils';

type Summary = {
  total: number;
  today: number;
  week: { BUY: number; HOLD: number; SELL: number };
};

function Stat({ label, children, sub }: { label: string; children: React.ReactNode; sub: string }) {
  return (
    <motion.div variants={revealItem}>
    <GlassCard className="h-full p-4">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums text-foreground">{children}</div>
      <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
    </GlassCard>
    </motion.div>
  );
}

/**
 * What the desk has said lately and how its past calls played out.
 * `summary` is null while loading or when the count failed; `learning` is null
 * when the server has no scored calls to report.
 */
export function UsageStats({
  summary,
  failed = false,
  learning,
  onRetry,
}: {
  summary: Summary | null;
  failed?: boolean;
  learning: LearningSummary | null | undefined;
  onRetry?: () => void;
}) {
  if (failed) {
    return (
      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-muted-foreground">Your research totals didn&rsquo;t load.</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Try again
          </button>
        )}
      </GlassCard>
    );
  }

  const week = summary?.week;
  const weekTotal = week ? week.BUY + week.HOLD + week.SELL : 0;
  const days = learning?.holding_days ?? 20;
  const hit = learning?.hit_rate;

  return (
    <Reveal as="section" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Stat label="Calls this week" sub={weekTotal ? 'Completed runs in the last 7 days' : 'No completed calls in the last 7 days'}>
        {week ? (
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className={cn(week.BUY ? 'text-success' : 'text-muted-foreground')}><CountUp value={week.BUY} /> Buy</span>
            <span className={cn(week.HOLD ? 'text-warning' : 'text-muted-foreground')}><CountUp value={week.HOLD} /> Hold</span>
            <span className={cn(week.SELL ? 'text-destructive' : 'text-muted-foreground')}><CountUp value={week.SELL} /> Sell</span>
          </span>
        ) : (
          '…'
        )}
      </Stat>
      <Stat
        label="Track record"
        sub={
          learning && learning.scored_calls > 0
            ? `${learning.scored_calls} call${learning.scored_calls === 1 ? '' : 's'} checked ${days} trading days after the call`
            : `Each call is checked ${days} trading days after it is made`
        }
      >
        {learning === undefined
          ? '…'
          : hit != null
            ? <><CountUp value={Math.round(hit * 100)} suffix="%" /> right</>
            : 'Not scored yet'}
      </Stat>
      <Stat
        label="Lessons learned"
        sub={
          learning && learning.lessons > 0
            ? 'Reviewed past calls feed into new runs on the same stock'
            : 'Agents write a lesson once a call has been checked'
        }
      >
        {learning === undefined ? '…' : <CountUp value={learning ? learning.lessons : 0} />}
      </Stat>
    </Reveal>
  );
}
