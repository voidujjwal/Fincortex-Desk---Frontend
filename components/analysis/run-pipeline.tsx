'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { EASE_OUT } from '@/components/shared/motion';
import { cn } from '@/lib/utils';

export type StageState = 'idle' | 'running' | 'done' | 'failed';

export interface PipelineStage {
  key: string;
  label: string;
  /** e.g. "3 of 4" for the analysts */
  detail?: string;
  state: StageState;
}

function elapsed(fromIso?: string | null, now = Date.now()) {
  if (!fromIso) return null;
  const s = Math.max(0, Math.round((now - new Date(fromIso).getTime()) / 1000));
  const m = Math.floor(s / 60);
  return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
}

/** One node: a ring that fills when the stage finishes, and breathes while it works. */
function Node({ stage, index }: { stage: PipelineStage; index: number }) {
  const { state } = stage;
  return (
    <li className="relative flex min-w-0 flex-1 flex-col items-center text-center">
      <div className="relative flex h-9 w-9 items-center justify-center">
        {state === 'running' && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border border-primary"
            initial={{ opacity: 0.6, scale: 1 }}
            animate={{ opacity: 0, scale: 1.5 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <motion.span
          className={cn(
            'relative flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold tabular-nums',
            state === 'done' && 'border-primary bg-primary text-primary-foreground',
            state === 'running' && 'border-primary bg-primary/10 text-primary',
            state === 'failed' && 'border-destructive bg-destructive/15 text-destructive',
            state === 'idle' && 'border-border bg-muted/30 text-muted-foreground'
          )}
          initial={false}
          animate={{ scale: state === 'done' ? [1, 1.12, 1] : 1 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
        >
          {state === 'done' ? (
            <Check className="h-4 w-4" aria-hidden />
          ) : state === 'failed' ? (
            <X className="h-4 w-4" aria-hidden />
          ) : (
            index + 1
          )}
        </motion.span>
      </div>
      <span
        className={cn(
          'mt-2 text-xs font-medium',
          state === 'idle' ? 'text-muted-foreground' : 'text-foreground'
        )}
      >
        {stage.label}
      </span>
      <span className="text-xs text-muted-foreground">
        {stage.detail ??
          (state === 'done' ? 'Done' : state === 'running' ? 'Working' : state === 'failed' ? 'Failed' : 'Waiting')}
      </span>
      <span className="sr-only">
        {stage.label}: {state === 'done' ? 'done' : state === 'running' ? 'in progress' : state === 'failed' ? 'failed' : 'waiting'}
      </span>
    </li>
  );
}

/**
 * Where the desk is in a live run: analysts, debate, trader, risk team, then the call.
 * Connectors fill as each stage hands over to the next.
 */
export function RunPipeline({
  stages,
  label,
  startedAt,
}: {
  stages: PipelineStage[];
  /** What the desk is doing right now, in words. */
  label: string;
  startedAt?: string | null;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const done = stages.filter((s) => s.state === 'done').length;

  return (
    <GlassCard className="p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">The desk is working</h2>
          <p className="mt-0.5 text-sm text-muted-foreground" aria-live="polite">
            {label}
          </p>
        </div>
        <div className="text-right text-xs text-muted-foreground tabular-nums">
          {elapsed(startedAt, now) && <div>Elapsed {elapsed(startedAt, now)}</div>}
          <div>
            {done} of {stages.length} stages done
          </div>
        </div>
      </div>

      <div className="relative mt-6">
        {/* connector track behind the nodes, filled up to the last finished stage */}
        <div aria-hidden className="absolute left-[10%] right-[10%] top-[18px] h-0.5 rounded-full bg-border">
          <motion.div
            className="h-full origin-left rounded-full bg-primary"
            initial={false}
            animate={{ scaleX: stages.length > 1 ? Math.min(done, stages.length - 1) / (stages.length - 1) : 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          />
        </div>
        <ol className="relative flex gap-1" aria-label="Run progress">
          {stages.map((s, i) => (
            <Node key={s.key} stage={s} index={i} />
          ))}
        </ol>
      </div>
    </GlassCard>
  );
}
