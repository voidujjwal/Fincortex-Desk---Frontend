'use client';

import { useState } from 'react';
import { Copy, Check, Expand } from 'lucide-react';
import { toast } from 'sonner';
import { GlassCard } from '@/components/shared/glass-card';
import { AgentIcon } from '@/components/shared/agent-icon';
import { StatusBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { ReportBody, ReaderDialog, stripLeadingTitle } from '@/components/analysis/report-body';
import { AGENT_CONFIG } from '@/lib/constants';
import type { AgentOutput, AgentKey } from '@/lib/types';
import { cn } from '@/lib/utils';

function took(o?: AgentOutput) {
  if (!o?.startedAt || !o.completedAt) return null;
  const s = Math.round((new Date(o.completedAt).getTime() - new Date(o.startedAt).getTime()) / 1000);
  if (!Number.isFinite(s) || s <= 0) return null;
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
}

export function AgentPanel({
  agentKey,
  output,
}: {
  agentKey: string;
  output: AgentOutput | undefined;
}) {
  const cfg = AGENT_CONFIG[agentKey as AgentKey];
  const label = cfg?.label || agentKey;
  const [copied, setCopied] = useState(false);
  const [reading, setReading] = useState(false);

  const status = output?.status || 'idle';
  const content = stripLeadingTitle(output?.content || '');
  const isRunning = status === 'running' || status === 'connecting';
  const duration = took(output);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output?.content || '');
      setCopied(true);
      toast.success(`${label} report copied`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Your browser blocked clipboard access.");
    }
  }

  return (
    <GlassCard
      className={cn(
        'flex flex-col overflow-hidden transition-[border-color,box-shadow] duration-500',
        isRunning && 'border-primary/40 shadow-[0_0_24px_-10px_hsl(var(--primary)/0.35)]'
      )}
    >
      <div className="flex items-start gap-3 border-b border-border/60 px-4 py-3">
        <div
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/60 transition-colors duration-300',
            isRunning && 'bg-primary/10'
          )}
        >
          <AgentIcon
            name={agentKey}
            className={cn('h-4 w-4', isRunning ? 'text-primary' : 'text-muted-foreground')}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="text-sm font-semibold">{label}</h3>
            <StatusBadge status={status} pulse={isRunning} />
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {[cfg?.description, duration && `took ${duration}`].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="flex shrink-0 items-center">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={handleCopy}
            disabled={!content}
            aria-label={`Copy ${label} report`}
          >
            {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setReading(true)}
            disabled={!content}
            aria-label={`Open ${label} report full size`}
          >
            <Expand className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isRunning && output?.progress ? (
        <div className="h-0.5 bg-muted" aria-hidden>
          <div
            className="h-full origin-left bg-primary transition-transform duration-500"
            style={{ transform: `scaleX(${Math.min(100, output.progress) / 100})` }}
          />
        </div>
      ) : null}

      <ReportBody
        content={content}
        running={isRunning}
        empty={
          status === 'failed'
            ? output?.error || 'This analyst failed. The desk continued without this report.'
            : isRunning
              ? 'Reading the data…'
              : 'Waiting for its turn.'
        }
      />

      <ReaderDialog
        open={reading}
        onOpenChange={setReading}
        title={label}
        subtitle={output?.model ? `Written by ${output.model}` : cfg?.description}
        content={content}
      />
    </GlassCard>
  );
}
