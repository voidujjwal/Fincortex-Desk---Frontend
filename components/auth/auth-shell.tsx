'use client';

import { motion } from 'framer-motion';
import { Clock, Users, ShieldCheck } from 'lucide-react';
import { BrandMark } from '@/components/shared/brand-mark';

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
            <BrandMark className="h-10 w-10" />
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
            <Clock className="h-3.5 w-3.5" aria-hidden /> Real-time
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" aria-hidden /> Multi-agent
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Risk-aware
          </span>
        </div>
      </motion.div>
    </div>
  );
}
