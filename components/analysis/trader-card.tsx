'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Expand } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { EASE_OUT } from '@/components/shared/motion';
import { ReportBody, ReaderDialog } from '@/components/analysis/report-body';
import { DECISION_STYLES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { TraderOutput, Decision, Market } from '@/lib/types';

export function formatPrice(n: number, market?: Market | string) {
  const currency = market === 'India' ? 'INR' : 'USD';
  return new Intl.NumberFormat(market === 'India' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: n < 10 ? 4 : 2,
  }).format(n);
}

function titleCase(s: string) {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

/** Stop, entry and target on one line, spaced by price, so the trade's shape is visible. */
function PriceLadder({
  entry,
  target,
  stop,
  market,
}: {
  entry?: number;
  target?: number;
  stop?: number;
  market?: string;
}) {
  const points = [
    stop != null && { key: 'stop', label: 'Stop', value: stop, tone: 'bg-destructive', text: 'text-destructive' },
    entry != null && { key: 'entry', label: 'Entry', value: entry, tone: 'bg-foreground', text: 'text-foreground' },
    target != null && { key: 'target', label: 'Target', value: target, tone: 'bg-success', text: 'text-success' },
  ].filter(Boolean) as { key: string; label: string; value: number; tone: string; text: string }[];
  if (points.length < 2) return null;

  const values = points.map((p) => p.value);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const at = (v: number) => 8 + ((v - lo) / span) * 84; // keep labels inside the track

  const upside = entry != null && target != null ? ((target - entry) / entry) * 100 : null;
  const downside = entry != null && stop != null ? ((stop - entry) / entry) * 100 : null;

  return (
    <div className="mt-5">
      <div className="relative h-14">
        <div className="absolute inset-x-0 top-[22px] h-px bg-border" aria-hidden />
        {points.map((p, i) => (
          <motion.div
            key={p.key}
            className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
            initial={{ left: '50%', opacity: 0 }}
            animate={{ left: `${at(p.value)}%`, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.08 * i, ease: EASE_OUT }}
          >
            <span className={cn('text-xs', p.text)}>{p.label}</span>
            <span className={cn('mt-1 h-2.5 w-2.5 rounded-full ring-2 ring-background', p.tone)} aria-hidden />
            <span className="mt-1 whitespace-nowrap font-mono text-xs font-semibold">{formatPrice(p.value, market)}</span>
          </motion.div>
        ))}
      </div>
      {(upside != null || downside != null) && (
        <p className="mt-3 text-xs text-muted-foreground">
          {upside != null && (
            <>
              <span className="font-medium text-success">{upside >= 0 ? '+' : ''}{upside.toFixed(1)}%</span> to target
            </>
          )}
          {upside != null && downside != null && ' · '}
          {downside != null && (
            <>
              <span className="font-medium text-destructive">{downside.toFixed(1)}%</span> to stop
            </>
          )}
        </p>
      )}
    </div>
  );
}

/**
 * The trader's proposal. It is a proposal: the portfolio manager makes the call,
 * so it stays quieter than the verdict and says so when it was overruled.
 */
export function TraderCard({
  trader,
  status = 'idle',
  liveText,
  market,
  finalDecision,
}: {
  trader: TraderOutput | null;
  status?: 'idle' | 'connecting' | 'running' | 'completed' | 'failed';
  /** Streamed text while the trader is still writing. */
  liveText?: string;
  market?: Market | string;
  finalDecision?: Decision;
}) {
  const [reading, setReading] = useState(false);
  const decision = trader?.decision;
  const style = decision ? DECISION_STYLES[decision] : null;
  const running = !trader && (status === 'running' || status === 'connecting');
  const overruled = decision && finalDecision && finalDecision !== decision;
  const full = trader?.reasoning || trader?.plan || liveText || '';

  return (
    <GlassCard className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Trader&rsquo;s plan</h3>
          <StatusBadge status={status} pulse={running} />
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => setReading(true)}
          disabled={!full}
          aria-label="Open the trader's full reasoning"
        >
          <Expand className="h-4 w-4" />
        </Button>
      </div>

      {trader ? (
        <div className="px-4 pb-2 pt-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-sm text-muted-foreground">Proposed</span>
            <span
              className={cn(
                'rounded-md border px-2 py-0.5 text-sm font-semibold',
                style ? cn(style.text, style.border) : 'border-border',
                overruled && 'line-through decoration-2 opacity-70'
              )}
            >
              {titleCase(trader.decision)}
            </span>
            {trader.confidence != null && (
              <span className="text-sm text-muted-foreground">{trader.confidence}% confidence</span>
            )}
          </div>
          {overruled && (
            <motion.p
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: 0.3, ease: EASE_OUT }}
              className="mt-2 text-sm"
            >
              The portfolio manager overruled this:{' '}
              <span className={cn('font-semibold', DECISION_STYLES[finalDecision!].text)}>
                {titleCase(finalDecision!)}
              </span>
            </motion.p>
          )}

          <PriceLadder entry={trader.entryPrice} target={trader.targetPrice} stop={trader.stopLoss} market={market} />

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-border/60 pt-3 text-sm">
            <dt className="text-muted-foreground">Risk to reward</dt>
            <dd className="text-right font-medium">{trader.riskReward || 'Not stated'}</dd>
            <dt className="text-muted-foreground">Holding period</dt>
            <dd className="text-right font-medium">{trader.timeHorizon || 'Not stated'}</dd>
          </dl>
        </div>
      ) : null}

      {(!trader || trader.reasoning) && (
      <ReportBody
        content={trader ? trader.reasoning || '' : liveText || ''}
        running={running}
        clampPx={140}
        empty={
          status === 'failed'
            ? 'The trader failed to produce a plan.'
            : trader
              ? null
              : 'Drafts a plan once the debate is settled.'
        }
      />
      )}

      <ReaderDialog
        open={reading}
        onOpenChange={setReading}
        title="Trader's plan"
        subtitle="The trader's full reasoning"
        content={full}
      />
    </GlassCard>
  );
}
