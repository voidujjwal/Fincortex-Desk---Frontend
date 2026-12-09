'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Clock, Cpu, ArrowUpRight } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { Badge } from '@/components/ui/badge';
import { DECISION_STYLES } from '@/lib/constants';
import type { AnalysisRow, Decision } from '@/lib/types';
import { cn } from '@/lib/utils';

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDuration(ms: number | null) {
  if (!ms) return '—';
  if (ms < 1000) return `${ms}ms`;
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

/** The portfolio manager's five-level rating (Buy, Overweight, Hold, Underweight, Sell), else the three-way call. */
function ratingLabel(rating: string | null | undefined, decision: string): string {
  const r = (rating || '').trim().toUpperCase();
  const five = ['BUY', 'OVERWEIGHT', 'HOLD', 'UNDERWEIGHT', 'SELL'];
  const v = five.includes(r) ? r : decision;
  return v.charAt(0) + v.slice(1).toLowerCase();
}

/** A run with no result yet: what is actually happening to it. */
function runState(a: AnalysisRow): { label: string; tone: string; hint?: string } | null {
  if (a.status === 'completed') return null;
  if (a.status === 'failed') return { label: 'Failed', tone: 'border-destructive/40 bg-destructive/10 text-destructive' };
  if (a.status === 'canceled') return { label: 'Canceled', tone: 'border-border bg-muted/40 text-muted-foreground' };
  const ageMin = (Date.now() - new Date(a.created_at).getTime()) / 60000;
  // Runs time out after 15 minutes on the server; anything far older never reported back.
  if (ageMin > 30) return { label: 'Stalled', tone: 'border-warning/40 bg-warning/10 text-warning', hint: 'No result after 30 minutes' };
  if (a.status === 'running') return { label: 'Running', tone: 'border-primary/40 bg-primary/10 text-primary', hint: 'Open to watch it live' };
  return { label: 'Queued', tone: 'border-border bg-muted/40 text-muted-foreground', hint: 'Waiting to start' };
}

export function AnalysisCard({ analysis, index = 0 }: { analysis: AnalysisRow; index?: number }) {
  const decision = analysis.decision;
  const style = decision ? DECISION_STYLES[decision as Decision] : null;
  const state = decision ? null : runState(analysis);
  const retryHref = `/new-analysis?ticker=${encodeURIComponent(analysis.ticker)}&market=${encodeURIComponent(analysis.market)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <GlassCard hover className="group relative p-5 focus-within:ring-2 focus-within:ring-ring">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div aria-hidden className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted/60 font-mono text-sm font-bold">
                {analysis.ticker.slice(0, 4)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  {/* The ticker is the card's link; its ::after covers the whole card. */}
                  <Link
                    href={`/analysis/${analysis.id}`}
                    className="font-semibold outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
                  >
                    {analysis.ticker}
                  </Link>
                  <Badge variant="outline" className="text-[10px] font-normal">
                    {analysis.market}
                  </Badge>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatDate(analysis.created_at)}
                </div>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </div>

          <div className="mt-4 flex items-center gap-2">
            {decision && style ? (
              <span
                className={cn(
                  'rounded-md border px-2.5 py-1 text-xs font-bold',
                  style.bg,
                  style.text,
                  style.border
                )}
              >
                {ratingLabel(analysis.rating, decision)}
              </span>
            ) : state ? (
              <>
                <span className={cn('rounded-md border px-2.5 py-1 text-xs font-medium', state.tone)}>
                  {state.label}
                </span>
                {state.hint && <span className="text-xs text-muted-foreground">{state.hint}</span>}
              </>
            ) : (
              <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                No call recorded
              </span>
            )}
            {analysis.confidence != null && (
              <span className="text-xs text-muted-foreground">
                {analysis.confidence}% confidence
              </span>
            )}
            {analysis.risk_level && (
              <span className="text-xs text-muted-foreground">
                · {analysis.risk_level} risk
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Cpu className="h-3 w-3" />
              {(analysis.models_used || []).slice(0, 3).join(', ')}
              {(analysis.models_used || []).length > 3 && '…'}
            </div>
            <span className="text-xs text-muted-foreground">
              {formatDuration(analysis.duration_ms)}
            </span>
          </div>
        {state && (state.label === 'Failed' || state.label === 'Stalled' || state.label === 'Canceled') && (
          <Link
            href={retryHref}
            className="relative z-10 mt-3 inline-flex rounded-md border border-border px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Run {analysis.ticker} again
          </Link>
        )}
      </GlassCard>
    </motion.div>
  );
}
