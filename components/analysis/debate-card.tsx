'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Trophy,
  Minus,
  Expand,
  Minimize2,
  MessagesSquare,
  FileText,
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { Markdown } from '@/components/shared/markdown';
import { StatusBadge } from '@/components/shared/status-badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { buildDebateThread, type DebateTurn } from '@/lib/debate-parser';
import { cn } from '@/lib/utils';
import type { DebateOutput } from '@/lib/types';

type Tab = 'conversation' | 'bull' | 'bear';

function DebateBubble({
  turn,
  highlight,
}: {
  turn: DebateTurn;
  highlight?: boolean;
}) {
  const isBull = turn.speaker === 'Bull';
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex gap-2.5', isBull ? 'justify-start' : 'justify-end')}
    >
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
          isBull
            ? 'bg-success/15 text-success'
            : 'bg-destructive/15 text-destructive'
        )}
      >
        {isBull ? 'B' : 'R'}
      </div>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl border px-3.5 py-2.5',
          isBull
            ? 'border-success/25 bg-success/[0.06]'
            : 'border-destructive/25 bg-destructive/[0.06]'
        )}
      >
        <div
          className={cn(
            'mb-1 text-[10px] font-semibold uppercase tracking-wide',
            isBull ? 'text-success' : 'text-destructive'
          )}
        >
          {isBull ? 'Bull Agent' : 'Bear Agent'}
          {turn.side === 'bull' && !isBull && (
            <span className="ml-1.5 normal-case text-muted-foreground">
              (objection quoted by bull)
            </span>
          )}
          {turn.side === 'bear' && isBull && (
            <span className="ml-1.5 normal-case text-muted-foreground">
              (claim quoted by bear)
            </span>
          )}
        </div>
        <Markdown
          content={turn.text}
          className={cn('text-sm leading-relaxed', highlight && 'ring-1 ring-ring/30')}
        />
      </div>
    </motion.div>
  );
}

function DebateThread({
  turns,
  header,
}: {
  turns: DebateTurn[];
  header?: string;
}) {
  if (turns.length === 0) {
    return (
      <p className="px-4 py-6 text-sm text-muted-foreground">
        No back-and-forth statements detected in this report yet.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {header && (
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          <span className="h-px w-6 bg-border" />
          {header}
        </div>
      )}
      {turns.map((turn) => (
        <DebateBubble key={turn.id} turn={turn} />
      ))}
    </div>
  );
}

export function DebateCard({ debate }: { debate: DebateOutput | null }) {
  const bull = debate?.bull;
  const bear = debate?.bear;
  const winner = debate?.winner;
  const bullWins = winner === 'bull';
  const bearWins = winner === 'bear';

  const [tab, setTab] = useState<Tab>('conversation');
  const [maximized, setMaximized] = useState(false);

  const thread = buildDebateThread(
    bull?.content || '',
    bear?.content || ''
  );
  const hasThread = thread.total > 0;

  return (
    <motion.div
      layout
      className={cn(maximized && 'fixed inset-4 z-50')}
    >
      <GlassCard className="flex flex-col overflow-hidden">
        {/* header */}
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Research Debate</span>
            {hasThread && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                {thread.total} turns
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {winner && winner !== 'tie' && (
              <span
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                  bullWins
                    ? 'bg-success/15 text-success'
                    : 'bg-destructive/15 text-destructive'
                )}
              >
                <Trophy className="h-3.5 w-3.5" />
                {bullWins ? 'Bull wins' : 'Bear wins'}
              </span>
            )}
            {winner === 'tie' && (
              <span className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                <Minus className="h-3.5 w-3.5" /> Tie
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setMaximized((m) => !m)}
              title={maximized ? 'Minimize debate' : 'Enlarge debate'}
            >
              {maximized ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Expand className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </div>

        {/* tabs */}
        <div className="flex items-center gap-1 border-b border-border/60 px-3 py-2">
          {(
            [
              { id: 'conversation', label: 'Conversation', icon: MessagesSquare },
              { id: 'bull', label: 'Bull Report', icon: TrendingUp },
              { id: 'bear', label: 'Bear Report', icon: TrendingDown },
            ] as { id: Tab; label: string; icon: typeof FileText }[]
          ).map((t) => (
            <Button
              key={t.id}
              variant="ghost"
              size="sm"
              className={cn(
                'gap-1.5 text-xs',
                tab === t.id && 'bg-muted text-foreground'
              )}
              onClick={() => setTab(t.id)}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </Button>
          ))}
        </div>

        {/* body */}
        <div
          className={cn(
            'scrollbar-thin overflow-y-auto',
            maximized ? 'max-h-[calc(100vh-160px)]' : 'max-h-[540px]',
            'p-4'
          )}
        >
          <AnimatePresence mode="wait">
            {tab === 'conversation' && (
              <motion.div
                key="conversation"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                {bullWins && (
                  <div className="rounded-xl bg-success/10 px-3 py-2 text-xs text-success">
                    The bull won the debate — the research manager sided with the
                    bull case.
                  </div>
                )}
                {bearWins && (
                  <div className="rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    The bear won the debate — the research manager sided with the
                    bear case.
                  </div>
                )}
                {!hasThread ? (
                  <p className="text-sm text-muted-foreground">
                    {bull?.status === 'running' || bear?.status === 'running'
                      ? 'Waiting for debate statements…'
                      : 'No debate statements yet.'}
                  </p>
                ) : (
                  <>
                    <DebateThread
                      turns={thread.bullTurns}
                      header="Bull's report — claims & replies to bear's objections"
                    />
                    <DebateThread
                      turns={thread.bearTurns}
                      header="Bear's report — rebuttals to bull's claims"
                    />
                  </>
                )}
              </motion.div>
            )}

            {tab === 'bull' && (
              <motion.div
                key="bull"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-success/15">
                      <TrendingUp className="h-4 w-4 text-success" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold">Bull Case</span>
                      {bull?.model && (
                        <span className="ml-2 text-[11px] text-muted-foreground">
                          {bull.model}
                        </span>
                      )}
                    </div>
                  </div>
                  <StatusBadge
                    status={bull?.status || 'idle'}
                    pulse={bull?.status === 'running'}
                  />
                </div>
                {bull?.confidence != null && (
                  <div className="mb-3">
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>Conviction</span>
                      <span>{bull.confidence}%</span>
                    </div>
                    <Progress value={bull.confidence} className="mt-1 h-1" />
                  </div>
                )}
                {bull?.content ? (
                  <Markdown content={bull.content} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Waiting for bull arguments…
                  </p>
                )}
              </motion.div>
            )}

            {tab === 'bear' && (
              <motion.div
                key="bear"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/15">
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold">Bear Case</span>
                      {bear?.model && (
                        <span className="ml-2 text-[11px] text-muted-foreground">
                          {bear.model}
                        </span>
                      )}
                    </div>
                  </div>
                  <StatusBadge
                    status={bear?.status || 'idle'}
                    pulse={bear?.status === 'running'}
                  />
                </div>
                {bear?.confidence != null && (
                  <div className="mb-3">
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>Conviction</span>
                      <span>{bear.confidence}%</span>
                    </div>
                    <Progress value={bear.confidence} className="mt-1 h-1" />
                  </div>
                )}
                {bear?.content ? (
                  <Markdown content={bear.content} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Waiting for bear arguments…
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* summary */}
        {debate?.summary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border-t border-border/60 bg-muted/20 p-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <FileText className="h-3.5 w-3.5" /> Debate Summary
            </div>
            <p className="mt-1 text-sm">{debate.summary}</p>
          </motion.div>
        )}
      </GlassCard>
    </motion.div>
  );
}
