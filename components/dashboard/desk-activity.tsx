'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/shared/glass-card';
import { revealGroup, revealItem } from '@/components/shared/motion';
import type { AnalysisRow, LearningSummary } from '@/lib/types';
import { cn } from '@/lib/utils';

type Event = { key: string; at: number; tone: string; text: React.ReactNode; href?: string };

function ago(ms: number) {
  const m = Math.max(1, Math.round((Date.now() - ms) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function word(d: string) {
  return d.charAt(0) + d.slice(1).toLowerCase();
}

/** What the desk has done lately: calls made, runs in flight, calls checked. */
export function DeskActivity({
  analyses,
  learning,
  className,
}: {
  analyses: AnalysisRow[];
  learning: LearningSummary | null | undefined;
  className?: string;
}) {
  const events: Event[] = [];
  for (const a of analyses) {
    const at = new Date(a.created_at).getTime();
    if (a.decision) {
      events.push({
        key: `c-${a.id}`,
        at: new Date(a.completed_at || a.created_at).getTime(),
        tone: a.decision === 'BUY' ? 'bg-success' : a.decision === 'SELL' ? 'bg-destructive' : 'bg-warning',
        text: (
          <>
            Desk called <span className="font-medium text-foreground">{word(a.decision)}</span> on{' '}
            <span className="font-mono text-foreground">{a.ticker}</span>
            {a.confidence != null && <> at {a.confidence}%</>}
          </>
        ),
        href: `/analysis/${a.id}`,
      });
    } else if (a.status === 'failed') {
      events.push({ key: `f-${a.id}`, at, tone: 'bg-destructive', text: <>Run on <span className="font-mono text-foreground">{a.ticker}</span> failed</>, href: `/analysis/${a.id}` });
    } else if (a.status === 'running' || a.status === 'pending') {
      const stale = Date.now() - at > 30 * 60000;
      events.push({
        key: `r-${a.id}`,
        at,
        tone: stale ? 'bg-muted-foreground' : 'bg-primary',
        text: stale ? (
          <>Run on <span className="font-mono text-foreground">{a.ticker}</span> stopped reporting</>
        ) : (
          <>Desk is working on <span className="font-mono text-foreground">{a.ticker}</span></>
        ),
        href: `/analysis/${a.id}`,
      });
    }
  }
  for (const c of learning?.recent ?? []) {
    if (!c.outcome_exit_date) continue;
    const pos = Number(c.outcome_position_return_pct);
    const hold = (c.decision || '').toUpperCase() === 'HOLD';
    events.push({
      key: `s-${c.id}`,
      at: new Date(c.outcome_exit_date).getTime(),
      tone: hold ? 'bg-muted-foreground' : pos > 0 ? 'bg-success' : 'bg-destructive',
      text: (
        <>
          <span className="font-mono text-foreground">{c.ticker}</span> {word((c.decision || 'call').toUpperCase())} call checked
          {!hold && Number.isFinite(pos) && (
            <>
              :{' '}
              <span className={cn('tabular-nums', pos > 0 ? 'text-success' : 'text-destructive')}>
                {pos > 0 ? '+' : ''}
                {pos.toFixed(1)}%
              </span>
            </>
          )}
          , lesson written
        </>
      ),
    });
  }
  events.sort((a, b) => b.at - a.at);
  const shown = events.slice(0, 7);

  return (
    <GlassCard className={cn('flex flex-col p-4 md:p-5', className)}>
      <h2 className="text-base font-semibold">Desk activity</h2>
      <p className="mt-0.5 text-xs text-muted-foreground">Calls made and checked, newest first</p>
      {shown.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Nothing yet. Your first run will show up here.</p>
      ) : (
        <motion.ol variants={revealGroup} initial="hidden" animate="show" className="relative mt-4 space-y-3">
          {/* the timeline spine */}
          <span aria-hidden className="absolute bottom-1 left-[3px] top-1 w-px bg-border" />
          {shown.map((e) => {
            const body = (
              <>
                <span aria-hidden className={cn('relative mt-1.5 h-[7px] w-[7px] shrink-0 rounded-full ring-4 ring-card', e.tone)} />
                <span className="min-w-0 flex-1 text-sm text-muted-foreground">{e.text}</span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{ago(e.at)}</span>
              </>
            );
            return (
              <motion.li key={e.key} variants={revealItem}>
                {e.href ? (
                  <Link
                    href={e.href}
                    className="-mx-1.5 flex items-start gap-3 rounded-md px-1.5 py-0.5 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="flex items-start gap-3">{body}</div>
                )}
              </motion.li>
            );
          })}
        </motion.ol>
      )}
    </GlassCard>
  );
}
