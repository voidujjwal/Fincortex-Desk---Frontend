'use client';

import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Bot,
  CandlestickChart,
  Coins,
  Crosshair,
  Landmark,
  MessageSquare,
  Newspaper,
  Radio,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Sparkline                                                          */
/* ------------------------------------------------------------------ */

function Sparkline({
  points,
  id,
  className,
}: {
  points: number[];
  id: string;
  className?: string;
}) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = 100 / (points.length - 1);
  const d = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(58 - ((p - min) / range) * 40).toFixed(1)}`)
    .join(' ');
  const fill = `${d} L100,64 L0,64 Z`;
  return (
    <svg viewBox="0 0 100 64" preserveAspectRatio="none" className={cn('h-full w-full', className)}>
      <defs>
        <linearGradient id={`gl-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff640d" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ff640d" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fill} fill={`url(#gl-${id})`} />
      <path
        d={d}
        fill="none"
        stroke="#ff640d"
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Window chrome                                                      */
/* ------------------------------------------------------------------ */

function WindowChrome({ url = 'app.fincortexdesk.ai' }: { url?: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
      <div className="flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
      </div>
      <div className="mx-auto flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-[10px] text-white/50">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
        {url}
      </div>
      <span className="w-12" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero dashboard mock                                                */
/* ------------------------------------------------------------------ */

const AGENTS = [
  { icon: CandlestickChart, label: 'Technical Analyst', status: 'done', tint: 'text-[#ff8c45]' },
  { icon: Landmark, label: 'Fundamental Analyst', status: 'done', tint: 'text-[#4ade80]' },
  { icon: Newspaper, label: 'News Analyst', status: 'live', tint: 'text-[#60a5fa]' },
  { icon: MessageSquare, label: 'Social Analyst', status: 'queued', tint: 'text-[#c084fc]' },
];

export function HeroDash({ className }: { className?: string }) {
  return (
    <div className={cn('relative', className)}>
      {/* glow behind window */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[120%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff640d]/15 blur-[110px]" />

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d] shadow-[0_40px_120px_-30px_rgba(255,100,13,0.25)]">
        <WindowChrome />

        <div className="grid gap-4 p-4 sm:grid-cols-[1fr] md:grid-cols-[200px_1fr_190px]">
          {/* agents list */}
          <div className="hidden flex-col gap-2 md:flex">
            <p className="px-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white/35">
              Analyst Squad
            </p>
            {AGENTS.map((a) => (
              <div
                key={a.label}
                className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-2"
              >
                <a.icon className={cn('h-3.5 w-3.5 shrink-0', a.tint)} />
                <span className="truncate text-[11px] text-white/70">{a.label}</span>
                <span className="ml-auto flex items-center gap-1">
                  {a.status === 'live' && (
                    <Radio className="h-3 w-3 animate-pulse text-[#ff640d]" />
                  )}
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      a.status === 'done'
                        ? 'bg-emerald-400'
                        : a.status === 'live'
                          ? 'bg-[#ff640d]'
                          : 'bg-white/20'
                    )}
                  />
                </span>
              </div>
            ))}
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-[#ff640d]/25 bg-[#ff640d]/10 px-2.5 py-2">
              <Crosshair className="h-3.5 w-3.5 text-[#ff640d]" />
              <span className="text-[11px] font-medium text-white/80">Trader Agent</span>
              <span className="ml-auto text-[10px] text-[#ff8c45]">synthesizing…</span>
            </div>
          </div>

          {/* chart */}
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#ff640d] text-white">
                  <Activity className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-white">AAPL — Apple Inc.</p>
                  <p className="text-[10px] text-white/40">US · Swing</p>
                </div>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-1 text-[11px] font-medium text-emerald-400">
                <TrendingUp className="h-3 w-3" /> +4.2%
              </span>
            </div>

            <div className="mt-4 h-40">
              <Sparkline points={[2, 4, 3, 6, 5, 9, 8, 13, 11, 16, 20, 18, 24, 27, 33, 31]} id="hero" />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-[10px] text-white/40">
              <span>Sept 12</span>
              <span>Live stream · 14:05:33</span>
            </div>
          </div>

          {/* verdict */}
          <div className="hidden flex-col gap-3 md:flex">
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-3">
              <p className="text-[10px] uppercase tracking-[0.18em] text-emerald-400/70">Verdict</p>
              <div className="mt-1 flex items-center gap-1.5 text-lg font-semibold text-emerald-400">
                BUY <ArrowUpRight className="h-4 w-4" />
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="flex justify-between text-[10px] text-white/50">
                  <span>Confidence</span>
                  <span className="text-white/80">78%</span>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[78%] rounded-full bg-emerald-400" />
                </div>
                <div className="flex justify-between text-[10px] text-white/50">
                  <span>Risk</span>
                  <span className="text-[#ff8c45]">Medium</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">Top Signal</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-white/70">
                Strong momentum breakout above resistance on above-average volume.
              </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">Risk Desk</p>
                <ShieldAlert className="h-3.5 w-3.5 text-[#ff8c45]" />
              </div>
              <p className="mt-1.5 text-[11px] text-white/70">Position size capped at 2% of portfolio.</p>
            </div>
          </div>
        </div>

        {/* live stream footer */}
        <div className="flex items-center gap-2 border-t border-white/10 px-4 py-2.5">
          <Radio className="h-3.5 w-3.5 text-[#ff640d]" />
          <p className="text-[11px] text-white/60">
            Bull vs Bear debate in progress
            <span className="ml-1 animate-pulse text-[#ff640d]">●</span>
          </p>
          <div className="ml-auto flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cn(
                  'h-3.5 w-3.5 rounded-full border border-white/20',
                  ['bg-[#ff8c45]', 'bg-[#4ade80]', 'bg-[#60a5fa]', 'bg-[#c084fc]', 'bg-[#fbbf24]'][i]
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* floating chips */}
      <motion.div
        animate={{ y: [0, -9, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-3 -top-5 hidden rounded-2xl border border-white/10 bg-[#101013] px-4 py-2.5 shadow-2xl lg:block"
      >
        <p className="text-[10px] text-white/40">Confidence</p>
        <p className="flex items-center gap-1 text-sm font-semibold text-white">
          <Bot className="h-3.5 w-3.5 text-[#ff640d]" />
          87% <span className="text-[10px] font-normal text-emerald-400">+12%</span>
        </p>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute -bottom-6 -left-4 hidden items-center gap-2 rounded-2xl border border-white/10 bg-[#101013] px-4 py-2.5 shadow-2xl lg:flex"
      >
        <span className="flex h-2 w-2">
          <span className="absolute h-2 w-2 animate-ping rounded-full bg-emerald-400/60" />
          <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        <p className="text-[11px] text-white/60">
          Sentiment: <span className="font-medium text-white">Bullish</span>
        </p>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Integration dashboard mock                                         */
/* ------------------------------------------------------------------ */

const WATCHLIST = [
  { t: 'NVDA', c: '+2.8%', up: true },
  { t: 'BTC', c: '+1.4%', up: true },
  { t: 'RELIANCE', c: '-0.6%', up: false },
  { t: 'EUR/USD', c: '+0.2%', up: true },
  { t: 'TSLA', c: '-1.9%', up: false },
];

export function IntegrationDash({ className }: { className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[130%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff640d]/10 blur-[120px]" />

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1.6fr]">
        {/* watchlist panel */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d]">
          <WindowChrome url="app.fincortexdesk.ai/research" />
          <div className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-white">Watchlist</p>
              <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] text-white/50">8 assets</span>
            </div>
            <div className="mt-4 space-y-2.5">
              {WATCHLIST.map((w) => (
                <div
                  key={w.t}
                  className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-md bg-white/5">
                      <Coins className="h-3 w-3 text-white/60" />
                    </span>
                    <span className="text-[12px] font-medium text-white/80">{w.t}</span>
                  </div>
                  <span
                    className={cn(
                      'text-[11px] font-medium',
                      w.up ? 'text-emerald-400' : 'text-red-400'
                    )}
                  >
                    {w.c}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg border border-[#ff640d]/25 bg-[#ff640d]/10 px-3 py-2.5 text-center text-[11px] text-[#ff8c45]">
              4 new signals detected
            </div>
          </div>
        </div>

        {/* integration + chart panel */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d]">
          <WindowChrome url="app.fincortexdesk.ai/insights" />
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              {['Supabase', 'TradingView', 'OpenAI', 'Anthropic', 'NewsAPI'].map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-white/70"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-4 h-40">
              <Sparkline
                points={[6, 8, 7, 11, 10, 14, 13, 17, 15, 19, 22, 20, 24, 26]} id="integ"
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { k: 'Agents', v: '7' },
                { k: 'Markets', v: '4' },
                { k: 'Latency', v: '<8s' },
              ].map((s) => (
                <div
                  key={s.k}
                  className="rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5 text-center"
                >
                  <p className="text-sm font-semibold text-white">{s.v}</p>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-white/40">{s.k}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Tiny sparkline for feature visuals                                 */
/* ------------------------------------------------------------------ */

export { Sparkline };