'use client';

import { motion } from 'framer-motion';
import { Activity, Target, Clock, TrendingUp, Gauge } from 'lucide-react';
import { GlassCard } from '@/components/shared/glass-card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <GlassCard hover className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/60">
            <Icon className={cn('h-5 w-5', color)} />
          </div>
        </div>
        <div className="mt-3 text-xl font-bold">{value}</div>
        <div className="text-[11px] text-muted-foreground">{label}</div>
        {sub && <div className="mt-0.5 text-[10px] text-muted-foreground/70">{sub}</div>}
      </GlassCard>
    </motion.div>
  );
}

export function UsageStats({
  used,
  dailyLimit,
  remaining,
  total,
  today,
  avgConfidence,
  completedCount,
}: {
  used: number;
  /** null: no daily limit on this plan */
  dailyLimit: number | null;
  remaining: number | null;
  total: number;
  today: number;
  avgConfidence: number | null;
  completedCount: number;
}) {
  const unlimited = dailyLimit == null;
  const pct = !unlimited && dailyLimit > 0 ? Math.min(100, (used / dailyLimit) * 100) : 0;

  return (
    <section className="space-y-4">
      {/* daily usage */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <GlassCard className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold">Daily Usage</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {unlimited
                  ? 'No daily limit on your plan'
                  : `${remaining} / ${dailyLimit} analyses remaining today`}
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold">{used}</span>
              <span className="text-muted-foreground">{unlimited ? ' today' : ` / ${dailyLimit}`}</span>
            </div>
          </div>
          {!unlimited && <Progress value={pct} className="mt-4 h-2" />}
        </GlassCard>
      </motion.div>

      {/* quick stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Target}
          label="Total Analyses"
          value={String(total)}
          sub="All time"
          color="text-primary"
          delay={0.25}
        />
        <StatCard
          icon={Clock}
          label="Today's Analyses"
          value={String(today)}
          sub={unlimited ? 'No daily limit' : `Limit: ${dailyLimit}/day`}
          color="text-chart-2"
          delay={0.3}
        />
        <StatCard
          icon={TrendingUp}
          label="Win Rate"
          value="—"
          sub="Coming soon"
          color="text-success"
          delay={0.35}
        />
        <StatCard
          icon={Gauge}
          label="Avg Confidence"
          value={avgConfidence ? `${avgConfidence}%` : '—'}
          sub={completedCount ? `${completedCount} completed` : 'No data yet'}
          color="text-chart-3"
          delay={0.4}
        />
      </div>
    </section>
  );
}
