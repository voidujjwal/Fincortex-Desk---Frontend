'use client';

import {
  Activity,
  BarChart3,
  Bot,
  CandlestickChart,
  Coins,
  Landmark,
  LineChart,
  MessageSquare,
  Newspaper,
  PieChart,
  Radio,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Marquee } from './marquee';
import { Sparkline } from './dashboard-mock';

/* ------------------------------------------------------------------ */
/*  Advanced Account Analysis — orange platform card                   */
/* ------------------------------------------------------------------ */

const MINI_CARDS = [
  {
    icon: BarChart3,
    label: 'Position',
    value: '$12,400',
    points: [3, 5, 4, 7, 6, 9, 8, 12, 11],
    tone: 'bg-white/10',
  },
  {
    icon: ShieldAlert,
    label: 'Risk Guard',
    value: 'Medium',
    points: [9, 8, 10, 7, 8, 6, 7, 5, 6],
    tone: 'bg-white/10',
  },
  {
    icon: PieChart,
    label: 'Allocation',
    value: '18%',
    points: [2, 3, 5, 4, 6, 8, 7, 10, 12],
    tone: 'bg-white/10',
  },
];

export function OrangeCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#ff8c45] via-[#ff640d] to-[#e14d00] p-6 text-white shadow-[0_30px_90px_-30px_rgba(255,100,13,0.6)] lg:p-8',
        className
      )}
    >
      {/* decorative ring */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-white/15" />
      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-black/15 px-3 py-1 text-[11px] font-medium tracking-wide backdrop-blur">
            Live Account
          </span>
          <Activity className="h-5 w-5 text-white/80" />
        </div>

        <h4 className="mt-5 text-xl font-medium tracking-tight lg:text-2xl">
          Advanced Account Analysis
        </h4>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/80">
          At FinCortex Desk, every position is tracked with robust proof, verifiable
          reasoning, and clear allocation — in real time.
        </p>

        <div className="mt-6 space-y-3">
          {MINI_CARDS.map((c) => (
            <div
              key={c.label}
              className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm"
            >
              <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', c.tone)}>
                <c.icon className="h-4.5 w-4.5 h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/60">{c.label}</p>
                <p className="text-sm font-semibold">{c.value}</p>
              </div>
              <div className="h-9 w-20 opacity-90">
                <Sparkline points={c.points} id={`mini-${c.label}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-5">
          <div className="flex -space-x-2">
            {['#ff8c45', '#fbbf24', '#34d399', '#60a5fa', '#c084fc'].map((f, i) => (
              <span
                key={i}
                className="h-6 w-6 rounded-full border-2 border-[#ff640d]"
                style={{ background: f }}
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-white/80">1,240 analyses this week</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Real-time Market Insight — live agent feed                         */
/* ------------------------------------------------------------------ */

const FEED = [
  {
    icon: CandlestickChart,
    who: 'Technical Analyst',
    text: 'Breakout above $218 on rising volume — momentum confirms.',
    tint: 'text-[#ff8c45] bg-[#ff640d]/10',
    status: 'done',
  },
  {
    icon: Newspaper,
    who: 'News Analyst',
    text: 'Earnings beat consensus; guidance lifted for FY25.',
    tint: 'text-[#60a5fa] bg-[#60a5fa]/10',
    status: 'done',
  },
  {
    icon: MessageSquare,
    who: 'Social Analyst',
    text: 'Positive chatter accelerating across Reddit and X…',
    tint: 'text-[#c084fc] bg-[#c084fc]/10',
    status: 'live',
  },
];

export function InsightFeedCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b0b0d] p-6 lg:p-8',
        className
      )}
    >
      <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[#ff640d]/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/70">
            Live Stream
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-red-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute h-1.5 w-1.5 animate-ping rounded-full bg-red-400/70" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-red-400" />
            </span>
            Live
          </span>
        </div>

        <h4 className="mt-5 text-xl font-medium tracking-tight text-white lg:text-2xl">
          Real-time Market Insight
        </h4>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
          Watch each analyst stream its reasoning live — a terminal reading the
          tape across technicals, fundamentals, news, and sentiment.
        </p>

        <div className="mt-6 space-y-3">
          {FEED.map((f, i) => (
            <div
              key={f.who}
              className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-4"
            >
              <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', f.tint)}>
                <f.icon className="h-4.5 w-4.5 h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/40">{f.who}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/80">
                  {f.text}
                  {f.status === 'live' && <span className="ml-0.5 animate-pulse text-[#ff640d]">▍</span>}
                </p>
              </div>
              {f.status === 'live' && <Radio className="mt-1 h-3.5 w-3.5 shrink-0 animate-pulse text-[#ff640d]" />}
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-5">
          <span className="text-[11px] text-white/40">Streamed to your dashboard</span>
          <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5" /> Signal: Strong
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Portfolio Management — icon ticker card                            */
/* ------------------------------------------------------------------ */

const ROW_A = [
  { icon: CandlestickChart, label: 'Charts' },
  { icon: LineChart, label: 'Trends' },
  { icon: Wallet, label: 'Wallet' },
  { icon: TrendingUp, label: 'Gainers' },
  { icon: Coins, label: 'Crypto' },
  { icon: BarChart3, label: 'Depth' },
];

const ROW_B = [
  { icon: Landmark, label: 'Fundamentals' },
  { icon: PieChart, label: 'Allocation' },
  { icon: TrendingDown, label: 'Drawdown' },
  { icon: ShieldAlert, label: 'Risk' },
  { icon: MessageSquare, label: 'Sentiment' },
  { icon: Bot, label: 'Agents' },
];

function IconChip({ icon: Icon, label }: { icon: typeof Bot; label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-[13px] text-white/70">
      <Icon className="h-4 w-4 text-[#ff8c45]" />
      {label}
    </span>
  );
}

export function IconTickerCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b0b0d] p-6 lg:p-8',
        className
      )}
    >
      <div className="pointer-events-none absolute -bottom-20 left-1/2 h-56 w-3/4 -translate-x-1/2 rounded-full bg-[#ff640d]/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/70">
            Markets
          </span>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/70">
            4 Asset Classes
          </span>
        </div>

        <h4 className="mt-5 text-xl font-medium tracking-tight text-white lg:text-2xl">
          Portfolio Management
        </h4>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
          Every verdict ships with position sizing, portfolio fit, and a clear
          risk assessment — before you act.
        </p>

        <div className="mt-8 -mx-8 space-y-4">
          <Marquee duration={28}>
            <div className="flex items-center gap-3 pr-3">
              {ROW_A.concat(ROW_A).map((c, i) => (
                <IconChip key={i} {...c} />
              ))}
            </div>
          </Marquee>
          <Marquee duration={34} reverse>
            <div className="flex items-center gap-3 pr-3">
              {ROW_B.concat(ROW_B).map((c, i) => (
                <IconChip key={i} {...c} />
              ))}
            </div>
          </Marquee>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-5">
          <span className="text-[11px] text-white/40">Powered by 7 specialized agents</span>
          <span className="flex items-center gap-1 text-[11px] font-medium text-[#ff8c45]">
            <ShieldAlert className="h-3.5 w-3.5" /> Risk-first by default
          </span>
        </div>
      </div>
    </div>
  );
}