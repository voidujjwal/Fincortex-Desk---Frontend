'use client';

import { GlassCard } from '@/components/shared/glass-card';

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <GlassCard className="p-4">
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
      <div className="mt-1 text-sm text-foreground">{label}</div>
      <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>
    </GlassCard>
  );
}

/**
 * Counts over the user's whole history, from useAnalysisSummary.
 * `summary` is null while loading or when the count failed, and the cards say so.
 */
export function UsageStats({
  summary,
  failed = false,
}: {
  summary: { total: number; today: number; rated: number; avgConfidence: number | null } | null;
  failed?: boolean;
}) {
  const pending = failed ? 'Couldn’t load' : '…';
  return (
    <section aria-label="Your research totals" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <Stat
        label="Research runs"
        value={summary ? String(summary.total) : pending}
        sub="All time, every status"
      />
      <Stat
        label="Runs started today"
        value={summary ? String(summary.today) : pending}
        sub="Resets at midnight UTC"
      />
      <Stat
        label="Average confidence"
        value={summary?.avgConfidence != null ? `${summary.avgConfidence}%` : summary ? '—' : pending}
        sub={
          summary
            ? summary.rated
              ? `Across ${summary.rated} completed run${summary.rated === 1 ? '' : 's'} that stated one`
              : 'No completed run has stated a confidence yet'
            : 'From completed runs'
        }
      />
    </section>
  );
}
