'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Crosshair,
  Gauge,
  Timer,
  Expand,
  Minimize2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { Markdown } from '@/components/shared/markdown';
import { Button } from '@/components/ui/button';
import { DECISION_STYLES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { TraderOutput, Decision } from '@/lib/types';

const DECISION_ICONS: Record<Decision, React.ElementType> = {
  BUY: TrendingUp,
  SELL: TrendingDown,
  HOLD: Minus,
};

export function TraderCard({
  trader,
  status = 'idle',
}: {
  trader: TraderOutput | null;
  status?: 'idle' | 'connecting' | 'running' | 'completed' | 'failed';
}) {
  const [maximized, setMaximized] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const decision = trader?.decision;
  const style = decision ? DECISION_STYLES[decision] : null;
  const Icon = decision ? DECISION_ICONS[decision] : Crosshair;

  return (
    <motion.div layout className={cn(maximized && 'fixed inset-4 z-50')}>
      <GlassCard className="flex flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <span className="text-sm font-semibold">Trader Agent</span>
          <div className="flex items-center gap-1">
            <StatusBadge status={status} pulse={status === 'running'} />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setMaximized((m) => !m)}
            >
              {maximized ? <Minimize2 className="h-3.5 w-3.5" /> : <Expand className="h-3.5 w-3.5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div
                className={cn(
                  'scrollbar-thin overflow-y-auto',
                  maximized ? 'max-h-[calc(100vh-200px)]' : 'max-h-96'
                )}
              >
                <div className="p-5">
                  {/* decision */}
                  <div className="flex items-center gap-4">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={cn(
                        'flex h-16 w-16 items-center justify-center rounded-2xl border-2',
                        style ? cn(style.bg, style.border) : 'bg-muted/40 border-border'
                      )}
                    >
                      <Icon
                        className={cn('h-8 w-8', style ? style.text : 'text-muted-foreground')}
                      />
                    </motion.div>
                    <div>
                      {decision ? (
                        <>
                          <div className={cn('text-3xl font-bold', style?.text)}>
                            {decision}
                          </div>
                          {trader?.confidence != null && (
                            <div className="mt-0.5 text-sm text-muted-foreground">
                              {trader.confidence}% confidence
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-lg font-semibold text-muted-foreground">
                          {status === 'running' ? 'Deciding…' : 'Awaiting analysis'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* metrics */}
                  {trader && (
                    <div className="mt-5 grid grid-cols-3 gap-3">
                      <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Gauge className="h-3 w-3" /> Risk / Reward
                        </div>
                        <div className="mt-1 text-sm font-semibold">{trader.riskReward || '—'}</div>
                      </div>
                      <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Timer className="h-3 w-3" /> Horizon
                        </div>
                        <div className="mt-1 text-sm font-semibold">{trader.timeHorizon || '—'}</div>
                      </div>
                      {trader.entryPrice != null && (
                        <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                          <div className="text-[10px] text-muted-foreground">Entry</div>
                          <div className="mt-1 text-sm font-semibold font-mono">${trader.entryPrice}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* reasoning */}
                  {trader?.reasoning && (
                    <div className="mt-4">
                      <div className="mb-1.5 text-xs font-semibold text-muted-foreground">Reasoning</div>
                      <div className="scrollbar-thin max-h-48 overflow-y-auto">
                        <Markdown content={trader.reasoning} />
                      </div>
                    </div>
                  )}

                  {/* price targets */}
                  {(trader?.targetPrice != null || trader?.stopLoss != null) && (
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {trader.targetPrice != null && (
                        <div className="rounded-lg border border-success/30 bg-success/5 p-3">
                          <div className="text-[10px] text-success">Target Price</div>
                          <div className="mt-1 font-mono text-sm font-semibold text-success">
                            ${trader.targetPrice}
                          </div>
                        </div>
                      )}
                      {trader.stopLoss != null && (
                        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                          <div className="text-[10px] text-destructive">Stop Loss</div>
                          <div className="mt-1 font-mono text-sm font-semibold text-destructive">
                            ${trader.stopLoss}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </motion.div>
  );
}
