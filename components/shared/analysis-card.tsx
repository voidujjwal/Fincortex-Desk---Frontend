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

export function AnalysisCard({ analysis, index = 0 }: { analysis: AnalysisRow; index?: number }) {
  const decision = analysis.decision;
  const style = decision ? DECISION_STYLES[decision as Decision] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`/analysis/${analysis.id}`}>
        <GlassCard hover className="group p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted/60 font-mono text-sm font-bold">
                {analysis.ticker.slice(0, 4)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{analysis.ticker}</span>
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
                {decision}
              </span>
            ) : (
              <span className="rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
                Pending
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
        </GlassCard>
      </Link>
    </motion.div>
  );
}
