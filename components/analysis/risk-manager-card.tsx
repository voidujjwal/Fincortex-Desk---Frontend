'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck, AlertTriangle, Expand } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { EASE_OUT, GrowBar } from '@/components/shared/motion';
import { ReportBody, ReaderDialog } from '@/components/analysis/report-body';
import { RISK_STYLES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { RiskManagerOutput } from '@/lib/types';

// The risk agent's decision contains a "Position sizing: ..." line
// (e.g. "Exit 100% of the current holding; ..."). Extract it for display.
function extractPositionSize(judgment: string): string {
  if (!judgment) return '';
  const labeled = /Position\s*(?:Sizing|Size)\s*[:.]\s*\**\s*([^\n]+)/i.exec(judgment);
  if (labeled) return labeled[1].replace(/\*\*/g, '').trim();
  const pct = /\d{1,3}\s*%\s*of\s*(?:the\s*)?(?:current\s*)?(?:position|holding|portfolio)[^.\n]*/i.exec(
    judgment
  );
  return pct ? pct[0].trim() : '';
}

const BAR_TONE: Record<string, string> = { Low: 'bg-success', Medium: 'bg-warning', High: 'bg-destructive', Critical: 'bg-destructive' };

export function RiskManagerCard({
  risk,
  status = 'idle',
  liveText,
}: {
  risk: RiskManagerOutput | null;
  status?: 'idle' | 'connecting' | 'running' | 'completed' | 'failed';
  liveText?: string;
}) {
  const [reading, setReading] = useState(false);
  const level = risk?.riskLevel;
  const style = level ? RISK_STYLES[level] : null;
  const positionSize = risk?.positionSizeSuggestion || (risk?.judgment ? extractPositionSize(risk.judgment) : '');
  const running = !risk && (status === 'running' || status === 'connecting');
  const full = risk?.judgment || liveText || '';
  const Icon = level === 'Low' ? ShieldCheck : ShieldAlert;

  return (
    <GlassCard className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Risk review</h3>
          <StatusBadge status={status} pulse={running} />
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => setReading(true)}
          disabled={!full}
          aria-label="Open the risk team's full decision"
        >
          <Expand className="h-4 w-4" />
        </Button>
      </div>

      {risk && (
        <div className="px-4 pb-2 pt-4">
          <div className="flex items-center gap-3">
            <Icon className={cn('h-6 w-6 shrink-0', style?.text ?? 'text-muted-foreground')} aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className={cn('text-lg font-semibold', style?.text)}>{level ? `${level} risk` : 'Risk not rated'}</span>
                {risk.riskScore != null && (
                  <span className="text-sm tabular-nums text-muted-foreground">
                    <span className="font-semibold text-foreground">{risk.riskScore}</span> / 100
                  </span>
                )}
              </div>
              {risk.riskScore != null && (
                <>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" title="Higher means riskier">
                    <GrowBar pct={risk.riskScore} className={cn('block h-full rounded-full', level ? BAR_TONE[level] : 'bg-primary')} />
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-muted-foreground" aria-hidden>
                    <span>Safer</span>
                    <span>Riskier</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {positionSize && (
            <div className="mt-4 border-t border-border/60 pt-3 text-sm">
              <div className="text-muted-foreground">Position size</div>
              <p className="mt-0.5 font-medium">{positionSize}</p>
            </div>
          )}

          {risk.warnings?.length > 0 && (
            <div className="mt-4 border-t border-border/60 pt-3">
              <div className="flex items-center gap-1.5 text-sm font-medium text-warning">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> What could go wrong
              </div>
              <ul className="mt-2 space-y-1.5">
                {risk.warnings.map((w, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.2, ease: EASE_OUT }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-warning" aria-hidden />
                    {w}
                  </motion.li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {!risk && (
        <ReportBody
          content={liveText || ''}
          running={running}
          empty={status === 'failed' ? 'The risk team failed to review the plan.' : 'Reviews the trader’s plan once it is drafted.'}
        />
      )}
      {risk?.judgment && (
        <div className="px-4 pb-3">
          <button
            type="button"
            onClick={() => setReading(true)}
            className="rounded text-sm font-medium text-primary hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Read the full risk decision
          </button>
        </div>
      )}

      <ReaderDialog
        open={reading}
        onOpenChange={setReading}
        title="Risk review"
        subtitle="The risk team's full decision"
        content={full}
      />
    </GlassCard>
  );
}
