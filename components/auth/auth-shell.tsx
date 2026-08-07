'use client';

import { motion } from 'framer-motion';
import { Activity, TrendingUp, TrendingDown, Bot } from 'lucide-react';

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      {/* animated background */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-[0.07]" />
      <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-chart-4/20 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* logo */}
        <div className="mb-8 flex flex-col items-center text-center">
          <a href="/" className="group flex items-center gap-2.5">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-chart-4 shadow-lg shadow-primary/30">
              <Activity className="h-6 w-6 text-white" />
              <div className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center">
                <span className="absolute h-3 w-3 animate-ping rounded-full bg-success/60" />
                <span className="h-2 w-2 rounded-full bg-success" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight">
                FinCortex <span className="text-primary">Desk</span>
              </span>
            </div>
          </a>
        </div>

        <div className="glass rounded-2xl p-8 shadow-xl">
          <div className="mb-6 space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>

        <div className="mt-6 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-success" /> Real-time
          </span>
          <span className="flex items-center gap-1.5">
            <Bot className="h-3.5 w-3.5 text-primary" /> Multi-agent
          </span>
          <span className="flex items-center gap-1.5">
            <TrendingDown className="h-3.5 w-3.5 text-destructive" /> Risk-aware
          </span>
        </div>
      </motion.div>
    </div>
  );
}
