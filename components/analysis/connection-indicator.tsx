'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, RefreshCw, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StreamConnection } from '@/lib/types';

const CONFIG: Record<
  StreamConnection,
  { label: string; icon: React.ElementType; color: string; pulse: boolean }
> = {
  connecting: { label: 'Connecting', icon: RefreshCw, color: 'text-warning', pulse: true },
  connected: { label: 'Connected', icon: Wifi, color: 'text-success', pulse: true },
  disconnected: { label: 'Disconnected', icon: WifiOff, color: 'text-muted-foreground', pulse: false },
  reconnecting: { label: 'Reconnecting', icon: RefreshCw, color: 'text-warning', pulse: true },
};

export function ConnectionIndicator({
  connection,
  heartbeat,
  onRetry,
}: {
  connection: StreamConnection;
  heartbeat: number;
  onRetry?: () => void;
}) {
  const cfg = CONFIG[connection];

  return (
    <div className="flex items-center gap-3">
      {/* heartbeat */}
      <AnimatePresence>
        {connection === 'connected' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-1.5"
          >
            <motion.span
              key={heartbeat}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.4, 1] }}
              transition={{ duration: 0.4 }}
              className="h-1.5 w-1.5 rounded-full bg-success"
            />
            <span className="text-[10px] text-muted-foreground">live</span>
          </motion.div>
        )}
      </AnimatePresence>

      <span
        className={cn(
          'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
          connection === 'connected' && 'bg-success/10',
          connection === 'connecting' && 'bg-warning/10',
          connection === 'reconnecting' && 'bg-warning/10',
          connection === 'disconnected' && 'bg-muted/40',
          cfg.color
        )}
      >
        <cfg.icon className={cn('h-3.5 w-3.5', cfg.pulse && 'animate-spin')} />
        {cfg.label}
      </span>

      {connection === 'disconnected' && onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-foreground transition-colors hover:bg-muted/60"
        >
          <Activity className="h-3 w-3" /> Retry
        </button>
      )}
    </div>
  );
}
