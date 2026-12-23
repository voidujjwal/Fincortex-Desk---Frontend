'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, MessagesSquare, Check, Gavel } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { Markdown } from '@/components/shared/markdown';
import { StatusBadge } from '@/components/shared/status-badge';
import { EASE_OUT, GrowBar } from '@/components/shared/motion';
import { ReportBody } from '@/components/analysis/report-body';
import { buildDebateThread, type DebateTurn } from '@/lib/debate-parser';
import { cn } from '@/lib/utils';
import type { AgentOutput, DebateOutput, DebateSide } from '@/lib/types';

type Tab = 'conversation' | 'bull' | 'bear';

function DebateBubble({ turn, index }: { turn: DebateTurn; index: number }) {
  const isBull = turn.speaker === 'Bull';
  const Icon = isBull ? TrendingUp : TrendingDown;
  return (
    <motion.div
      initial={{ opacity: 0, x: isBull ? -12 : 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index, 8) * 0.06, ease: EASE_OUT }}
      className={cn('flex gap-2.5', isBull ? 'justify-start' : 'flex-row-reverse')}
    >
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          isBull ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'
        )}
        aria-hidden
      >
        <Icon className="h-4 w-4" />
      </div>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl border px-3.5 py-2.5',
          isBull ? 'border-success/25 bg-success/[0.06]' : 'border-destructive/25 bg-destructive/[0.06]'
        )}
      >
        <div className={cn('mb-1 text-xs font-semibold', isBull ? 'text-success' : 'text-destructive')}>
          {isBull ? 'Bull' : 'Bear'}
          {turn.side === 'bull' && !isBull && (
            <span className="ml-1.5 font-normal text-muted-foreground">quoted by the bull</span>
          )}
          {turn.side === 'bear' && isBull && (
            <span className="ml-1.5 font-normal text-muted-foreground">quoted by the bear</span>
          )}
        </div>
        <Markdown content={turn.text} className="text-sm leading-relaxed" />
      </div>
    </motion.div>
  );
}

/** One side's case at a glance: conviction and its strongest points. */
function CaseColumn({ side, which, won, onOpen }: { side?: DebateSide; which: 'bull' | 'bear'; won: boolean; onOpen: () => void }) {
  const isBull = which === 'bull';
  const Icon = isBull ? TrendingUp : TrendingDown;
  const points = (side?.arguments || []).slice(0, 3);
  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition-colors',
        won ? (isBull ? 'border-success/40' : 'border-destructive/40') : 'border-border/60'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn('flex items-center gap-1.5 text-sm font-semibold', isBull ? 'text-success' : 'text-destructive')}>
          <Icon className="h-4 w-4" aria-hidden /> {isBull ? 'The bull case' : 'The bear case'}
        </span>
        {won && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [0.8, 1.08, 1], opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.6, ease: EASE_OUT }}
            className="flex items-center gap-1 text-xs font-medium text-foreground"
          >
            <Check className="h-3.5 w-3.5" aria-hidden /> Won
          </motion.span>
        )}
      </div>
      {side?.confidence != null && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Conviction</span>
            <span className="font-medium tabular-nums text-foreground">{side.confidence}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <GrowBar pct={side.confidence} className={cn('block h-full rounded-full', isBull ? 'bg-success' : 'bg-destructive')} />
          </div>
        </div>
      )}
      {points.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {points.map((p, i) => (
            <li key={i} className="flex gap-2 text-sm leading-snug">
              <span className={cn('mt-2 h-1 w-1 shrink-0 rounded-full', isBull ? 'bg-success' : 'bg-destructive')} aria-hidden />
              <span className="line-clamp-3">{p.replace(/\*\*/g, '')}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <button
        type="button"
        onClick={onOpen}
        className="mt-3 rounded text-sm font-medium text-primary hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Read the {isBull ? 'bull' : 'bear'}&rsquo;s full argument
      </button>
    </div>
  );
}

function SideReport({
  side,
  live,
  which,
}: {
  side?: DebateSide;
  live?: AgentOutput;
  which: 'bull' | 'bear';
}) {
  const status = side?.status || live?.status || 'idle';
  const running = !side && (status === 'running' || status === 'connecting');
  return (
    <div className="-mx-4">
      <div className="flex items-center justify-between px-4 pb-1">
        <span className="text-xs text-muted-foreground">{side?.model || live?.model || ''}</span>
        <StatusBadge status={status} pulse={running} />
      </div>
      <ReportBody
        content={side?.content || live?.content || ''}
        running={running}
        clampPx={420}
        empty={which === 'bull' ? 'The bull speaks once the analysts finish.' : 'The bear answers the bull.'}
      />
    </div>
  );
}

export function DebateCard({
  debate,
  liveBull,
  liveBear,
}: {
  debate: DebateOutput | null;
  /** Streamed text while each side is still arguing. */
  liveBull?: AgentOutput;
  liveBear?: AgentOutput;
}) {
  const bull = debate?.bull;
  const bear = debate?.bear;
  const winner = debate?.winner;

  const thread = useMemo(() => buildDebateThread(bull?.content || '', bear?.content || ''), [bull?.content, bear?.content]);
  const hasThread = thread.total > 0;
  const arguing = !debate && (liveBull?.status === 'running' || liveBear?.status === 'running' || !!liveBull?.content);

  // Open where there is something to read.
  const [tab, setTab] = useState<Tab | null>(null);
  const current: Tab = tab ?? (arguing ? (liveBear?.content ? 'bear' : 'bull') : 'conversation');

  const tabs: { id: Tab; label: string; icon: typeof MessagesSquare }[] = [
    { id: 'conversation', label: hasThread ? 'Exchange' : 'Both cases', icon: MessagesSquare },
    { id: 'bull', label: 'Bull case', icon: TrendingUp },
    { id: 'bear', label: 'Bear case', icon: TrendingDown },
  ];

  return (
    <GlassCard className="flex flex-col overflow-hidden">
      {/* who won, decided by the research manager */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <h3 className="text-sm font-semibold">Research debate</h3>
        {winner && winner !== 'tie' && (
          <span
            className={cn(
              'flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
              winner === 'bull' ? 'bg-success/15 text-success' : 'bg-destructive/15 text-destructive'
            )}
          >
            <Gavel className="h-3.5 w-3.5" aria-hidden />
            {winner === 'bull' ? 'The bull won' : 'The bear won'}
          </span>
        )}
        {winner === 'tie' && (
          <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            <Minus className="h-3.5 w-3.5" aria-hidden /> Split decision
          </span>
        )}
      </div>

      {debate?.summary && (
        <div className="border-b border-border/60 px-4 py-3">
          <p className="max-w-[68ch] text-sm leading-relaxed">
            <span className="font-medium">The research manager&rsquo;s ruling: </span>
            {debate.summary}
          </p>
        </div>
      )}

      <div role="tablist" aria-label="Debate views" className="flex items-center gap-1 border-b border-border/60 px-3 py-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={current === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              current === t.id && 'text-foreground'
            )}
          >
            {current === t.id && (
              <motion.span
                layoutId="debate-tab"
                className="absolute inset-0 rounded-md bg-muted"
                transition={{ duration: 0.2, ease: EASE_OUT }}
                aria-hidden
              />
            )}
            <t.icon className="relative h-3.5 w-3.5" aria-hidden />
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="p-4" role="tabpanel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {current === 'conversation' &&
              (hasThread ? (
                <div className="scrollbar-thin max-h-[560px] space-y-4 overflow-y-auto pr-1">
                  {[...thread.bullTurns, ...thread.bearTurns].map((turn, i) => (
                    <DebateBubble key={turn.id} turn={turn} index={i} />
                  ))}
                </div>
              ) : debate ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <CaseColumn side={bull} which="bull" won={winner === 'bull'} onOpen={() => setTab('bull')} />
                  <CaseColumn side={bear} which="bear" won={winner === 'bear'} onOpen={() => setTab('bear')} />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {arguing ? 'The two sides are still arguing. Follow along in the Bull case and Bear case tabs.' : 'The debate starts once all the analysts have reported.'}
                </p>
              ))}
            {current === 'bull' && <SideReport side={bull} live={liveBull} which="bull" />}
            {current === 'bear' && <SideReport side={bear} live={liveBear} which="bear" />}
          </motion.div>
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
