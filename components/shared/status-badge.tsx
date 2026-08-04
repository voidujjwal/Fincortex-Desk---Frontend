'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { AgentStatus, StreamConnection } from '@/lib/types';

const STATUS_CONFIG: Record<
  AgentStatus | StreamConnection,
  { label: string; dot: string; text: string; bg: string }
> = {
  idle: { label: 'Idle', dot: 'bg-muted-foreground', text: 'text-muted-foreground', bg: 'bg-muted/40' },
  connecting: { label: 'Connecting', dot: 'bg-warning animate-pulse', text: 'text-warning', bg: 'bg-warning/10' },
  running: { label: 'Running', dot: 'bg-primary animate-pulse', text: 'text-primary', bg: 'bg-primary/10' },
  completed: { label: 'Completed', dot: 'bg-success', text: 'text-success', bg: 'bg-success/10' },
  failed: { label: 'Failed', dot: 'bg-destructive', text: 'text-destructive', bg: 'bg-destructive/10' },
  connected: { label: 'Connected', dot: 'bg-success animate-pulse', text: 'text-success', bg: 'bg-success/10' },
  disconnected: { label: 'Disconnected', dot: 'bg-muted-foreground', text: 'text-muted-foreground', bg: 'bg-muted/40' },
  reconnecting: { label: 'Reconnecting', dot: 'bg-warning animate-pulse', text: 'text-warning', bg: 'bg-warning/10' },
};

export function StatusBadge({
  status,
  className,
  pulse,
}: {
  status: AgentStatus | StreamConnection;
  className?: string;
  pulse?: boolean;
}) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        cfg.bg,
        cfg.text,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', cfg.dot, pulse && 'animate-pulse')} />
      {cfg.label}
    </span>
  );
}

export function TypingCursor({ className }: { className?: string }) {
  return (
    <motion.span
      className={cn('inline-block h-4 w-[2px] bg-primary align-middle', className)}
      animate={{ opacity: [1, 0, 1] }}
      transition={{ duration: 1, repeat: Infinity }}
    />
  );
}
