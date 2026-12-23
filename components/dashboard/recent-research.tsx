'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Plus, FileSearch } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { AnalysisCard } from '@/components/shared/analysis-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Reveal, revealItem } from '@/components/shared/motion';
import type { AnalysisRow } from '@/lib/types';

export function RecentResearch({
  analyses,
  isLoading,
  isError = false,
  onRetry,
}: {
  analyses: AnalysisRow[];
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
}) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight">Your latest calls</h2>
        <Button asChild variant="ghost" size="sm">
          <Link href="/history">
            View all <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <GlassCard className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <div>
            <h3 className="font-semibold">Couldn&rsquo;t load your research</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Your past runs are safe; they just didn&rsquo;t load. Check your connection and try again.
            </p>
          </div>
          {onRetry && (
            <Button variant="outline" onClick={onRetry}>
              Try again
            </Button>
          )}
        </GlassCard>
      ) : analyses.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <GlassCard className="flex flex-col items-center justify-center gap-4 p-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-muted/40">
              <FileSearch className="h-6 w-6 text-muted-foreground" aria-hidden />
            </div>
            <div>
              <h3 className="font-semibold">No research yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Pick a stock and the desk&rsquo;s analysts research it, then bull and bear argue it out. Your first call lands here.
              </p>
            </div>
            <Button asChild>
              <Link href="/new-analysis">
                <Plus className="mr-2 h-4 w-4" /> Start research
              </Link>
            </Button>
          </GlassCard>
        </motion.div>
      ) : (
        <Reveal className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {analyses.map((a, i) => (
            // Phones show the three newest; "View all" has the rest.
            <motion.div key={a.id} variants={revealItem} className={i >= 3 ? 'hidden sm:block' : undefined}>
              <AnalysisCard analysis={a} index={i} />
            </motion.div>
          ))}
        </Reveal>
      )}
    </section>
  );
}
