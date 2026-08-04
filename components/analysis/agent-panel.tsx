'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  Check,
  Expand,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { GlassCard } from '@/components/shared/glass-card';
import { AgentIcon } from '@/components/shared/agent-icon';
import { StatusBadge, TypingCursor } from '@/components/shared/status-badge';
import { Markdown } from '@/components/shared/markdown';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { AGENT_CONFIG } from '@/lib/constants';
import { useAppStore } from '@/lib/store';
import type { AgentOutput, AgentKey } from '@/lib/types';
import { cn } from '@/lib/utils';

function formatTime(iso?: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function AgentPanel({
  agentKey,
  output,
  defaultExpanded = true,
}: {
  agentKey: string;
  output: AgentOutput | undefined;
  defaultExpanded?: boolean;
}) {
  const cfg = AGENT_CONFIG[agentKey as AgentKey];
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [maximized, setMaximized] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoScroll = useAppStore((s) => s.settings.auto_scroll);
  const renderMd = useAppStore((s) => s.settings.markdown_rendering);

  const status = output?.status || 'idle';
  const content = output?.content || '';
  const isRunning = status === 'running' || status === 'connecting';
  const progress = output?.progress || (status === 'completed' ? 100 : 0);

  useEffect(() => {
    if (autoScroll && expanded && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [content, autoScroll, expanded]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(maximized && 'fixed inset-4 z-50')}
    >
      <GlassCard
        className={cn(
          'flex flex-col overflow-hidden',
          isRunning && 'border-primary/40 shadow-[0_0_24px_-8px_hsl(var(--primary)/0.3)]'
        )}
      >
        {/* header */}
        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/60',
              isRunning && 'bg-primary/10'
            )}
          >
            <AgentIcon
              name={agentKey}
              className={cn('h-4 w-4', isRunning ? 'text-primary' : 'text-muted-foreground')}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold">{cfg?.label || agentKey}</span>
              <StatusBadge status={status} pulse={isRunning} />
            </div>
            <div className="mt-0.5 flex items-center gap-3 text-[11px] text-muted-foreground">
              {output?.model && (
                <span className="flex items-center gap-1">
                  <Cpu className="h-3 w-3" /> {output.model}
                </span>
              )}
              {output?.startedAt && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {formatTime(output.startedAt)}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleCopy}
              disabled={!content}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </Button>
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

        {/* progress bar */}
        <AnimatePresence>
          {(isRunning || status === 'completed') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pt-3"
            >
              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                <span>{isRunning ? 'Streaming…' : 'Finished'}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="mt-1 h-1" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* content */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div
                ref={scrollRef}
                className={cn(
                  'scrollbar-thin overflow-y-auto px-4 py-3',
                  maximized ? 'max-h-[calc(100vh-200px)]' : 'max-h-96'
                )}
              >
                {content ? (
                  renderMd ? (
                    <Markdown content={content} />
                  ) : (
                    <pre className="whitespace-pre-wrap font-mono text-xs text-foreground">
                      {content}
                    </pre>
                  )
                ) : isRunning ? (
                  <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
                    <span className="font-mono">Running</span>
                    <span className="flex gap-1">
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
                        className="h-1.5 w-1.5 rounded-full bg-primary"
                      />
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                        className="h-1.5 w-1.5 rounded-full bg-primary"
                      />
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
                        className="h-1.5 w-1.5 rounded-full bg-primary"
                      />
                    </span>
                  </div>
                ) : (
                  <p className="py-2 text-sm text-muted-foreground">
                    Waiting to start…
                  </p>
                )}
                {isRunning && content && <TypingCursor />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </motion.div>
  );
}
