'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Wallet,
  Expand,
  Minimize2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Markdown } from '@/components/shared/markdown';
import { RISK_STYLES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { RiskManagerOutput, RiskLevel } from '@/lib/types';

// The risk agent's generated decision contains a "Position sizing: ..." line
// (e.g. "Exit 100% of the current holding; ..."). Extract it for display.
function extractPositionSize(judgment: string): string {
  if (!judgment) return '';
  const labeled = /Position\s*(?:Sizing|Size)\s*[:.]\s*\**\s*([^\n]+)/i.exec(judgment);
  if (labeled) return labeled[1].trim();
  const pct = /\d{1,3}\s*%\s*of\s*(?:the\s*)?(?:current\s*)?(?:position|holding|portfolio)[^.\n]*/i.exec(
    judgment
  );
  return pct ? pct[0].trim() : '';
}

export function RiskManagerCard({
  risk,
  status = 'idle',
}: {
  risk: RiskManagerOutput | null;
  status?: 'idle' | 'connecting' | 'running' | 'completed' | 'failed';
}) {
  const [maximized, setMaximized] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const level = risk?.riskLevel;
  const style = level ? RISK_STYLES[level] : null;
  const positionSize = risk?.judgment ? extractPositionSize(risk.judgment) : '';

  return (
    <motion.div layout className={cn(maximized && 'fixed inset-4 z-50')}>
      <GlassCard className="flex flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <span className="text-sm font-semibold">Risk Manager</span>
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
                  {/* risk score */}
                  <div className="flex items-center gap-4">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={cn(
                        'relative flex h-16 w-16 items-center justify-center rounded-2xl border-2',
                        style ? cn(style.bg, style.border) : 'bg-muted/40 border-border'
                      )}
                    >
                      {level === 'Low' ? (
                        <ShieldCheck className={cn('h-8 w-8', style?.text)} />
                      ) : (
                        <ShieldAlert className={cn('h-8 w-8', style?.text)} />
                      )}
                    </motion.div>
                    <div className="flex-1">
                      {level ? (
                        <>
                          <div className={cn('text-xl font-bold', style?.text)}>{level} Risk</div>
                          {risk?.riskScore != null && (
                            <div className="mt-2">
                              <div className="flex justify-between text-[10px] text-muted-foreground">
                                <span>Risk Score</span>
                                <span>{risk.riskScore}/100</span>
                              </div>
                              <Progress value={risk.riskScore} className="mt-1 h-1.5" />
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-lg font-semibold text-muted-foreground">
                          {status === 'running' ? 'Assessing…' : 'Awaiting analysis'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* recommendations */}
                  {risk && (
                    <div className="mt-5 space-y-3">
                      {positionSize && (
                        <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                            <Wallet className="h-3 w-3" /> Position Size
                          </div>
                          <p className="mt-1 text-sm">{positionSize}</p>
                        </div>
                      )}
                      {risk.warnings?.length > 0 && (
                        <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-warning">
                            <AlertTriangle className="h-3 w-3" /> Warnings
                          </div>
                          <ul className="mt-2 space-y-1.5">
                            {risk.warnings.map((w, i) => (
                              <motion.li
                                key={i}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="flex items-start gap-2 text-sm"
                              >
                                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-warning" />
                                {w}
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* full risk manager decision (from agent_reports) */}
                      {risk.judgment && (
                        <div className="rounded-lg border border-border/60 bg-muted/20 p-3">
                          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground">
                            <ShieldCheck className="h-3 w-3" /> Full Decision
                          </div>
                          <div className="scrollbar-thin max-h-72 overflow-y-auto">
                            <Markdown content={risk.judgment} />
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
