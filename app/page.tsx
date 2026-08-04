'use client';

import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Bot,
  CandlestickChart,
  Gauge,
  Landmark,
  MessageSquare,
  Newspaper,
  ShieldAlert,
  Crosshair,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Zap,
  Lock,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/shared/glass-card';

const FEATURES = [
  {
    icon: CandlestickChart,
    title: 'Technical Analyst',
    desc: 'Price action, momentum indicators, and chart patterns decoded in real time.',
    color: 'text-chart-1',
  },
  {
    icon: Landmark,
    title: 'Fundamental Analyst',
    desc: 'Earnings, valuation multiples, and balance-sheet health assessed automatically.',
    color: 'text-chart-2',
  },
  {
    icon: Newspaper,
    title: 'News Analyst',
    desc: 'Headlines, filings, and press releases scanned for market-moving signal.',
    color: 'text-chart-3',
  },
  {
    icon: MessageSquare,
    title: 'Social Analyst',
    desc: 'Reddit, X, and forum chatter aggregated into a sentiment signal.',
    color: 'text-chart-4',
  },
  {
    icon: TrendingUp,
    title: 'Research Debate',
    desc: 'Bull and bear agents argue the case live — the strongest argument wins.',
    color: 'text-success',
  },
  {
    icon: Crosshair,
    title: 'Trader Agent',
    desc: 'Synthesizes every analyst into a single BUY / SELL / HOLD recommendation.',
    color: 'text-primary',
  },
  {
    icon: ShieldAlert,
    title: 'Risk Manager',
    desc: 'Position sizing, portfolio fit, and red-flag warnings before you act.',
    color: 'text-warning',
  },
];

const STATS = [
  { label: 'AI Agents', value: '7+' },
  { label: 'Asset Classes', value: '4' },
  { label: 'Streaming', value: 'Real-time' },
  { label: 'Verdict', value: 'Institutional' },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* animated background */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-[0.08]" />
      <div className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[140px]" />
      <div className="pointer-events-none absolute -right-40 top-40 h-[500px] w-[500px] rounded-full bg-chart-4/20 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-success/10 blur-[140px]" />

      {/* nav */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-chart-4 shadow-lg shadow-primary/30">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Trade<span className="text-primary">Agents</span>
          </span>
        </div>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#how" className="hover:text-foreground transition-colors">How it works</a>
          <a href="#agents" className="hover:text-foreground transition-colors">Agents</a>
        </nav>
        <div className="flex items-center gap-3">
          <a href="/login">
            <Button variant="ghost" size="sm">Login</Button>
          </a>
          <a href="/signup">
            <Button size="sm">
              Get started <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </a>
        </div>
      </header>

      {/* hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-24 text-center md:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Multi-agent AI research, streamed live
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto max-w-4xl text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl"
        >
          AI Multi-Agent Trading
          <br />
          <span className="text-gradient">Research Platform</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground"
        >
          Multiple AI agents collaborate to generate institutional-grade stock
          research. Technical, fundamental, news, and social analysts debate
          before a final trading verdict — all streamed in real time.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <a href="/signup">
            <Button size="lg" className="h-12 px-8 text-base">
              Start Research <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </a>
          <a href="/login">
            <Button size="lg" variant="outline" className="h-12 px-8 text-base">
              Login
            </Button>
          </a>
        </motion.div>

        {/* stats */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4"
        >
          {STATS.map((s) => (
            <GlassCard key={s.label} className="p-5">
              <div className="text-2xl font-bold text-foreground md:text-3xl">{s.value}</div>
              <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
            </GlassCard>
          ))}
        </motion.div>
      </section>

      {/* features */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Seven specialized agents. One verdict.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Each agent is an expert in its domain. They analyze independently,
            then debate — so your research is never one-sided.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <GlassCard hover className="group h-full p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-muted/60 transition-colors group-hover:bg-primary/10">
                  <f.icon className={`h-6 w-6 ${f.color}`} />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </GlassCard>
            </motion.div>
          ))}

          {/* final verdict card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.4, delay: FEATURES.length * 0.06 }}
          >
            <GlassCard className="relative h-full overflow-hidden border-primary/30 p-6">
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/20 blur-2xl" />
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-chart-4">
                <Gauge className="h-6 w-6 text-white" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Final Verdict</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                A single, defensible call — BUY, SELL, or HOLD — backed by
                confidence, risk level, and every agent&apos;s reasoning.
              </p>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">How it works</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Bot,
              title: 'Configure your analysis',
              desc: 'Pick a ticker, market, and time horizon. Choose which AI model powers each agent.',
            },
            {
              step: '02',
              icon: Zap,
              title: 'Agents analyze in parallel',
              desc: 'Watch each agent stream its reasoning live, like a trading terminal reading the tape.',
            },
            {
              step: '03',
              icon: TrendingUp,
              title: 'Get a final verdict',
              desc: 'Bull and bear debate, the trader decides, risk is assessed — you get one clear call.',
            },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <GlassCard className="h-full p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                    <s.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="font-mono text-2xl font-bold text-muted-foreground/30">
                    {s.step}
                  </span>
                </div>
                <h3 className="mb-2 text-lg font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* trust strip */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: Lock, title: 'Secure auth', desc: 'Supabase-backed sessions & protected routes' },
            { icon: Globe, title: '4 markets', desc: 'US, India, Crypto, and Forex coverage' },
            { icon: TrendingDown, title: 'Risk first', desc: 'Every call comes with a risk assessment' },
          ].map((t) => (
            <div key={t.title} className="flex items-center gap-3 rounded-xl border border-border/60 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted/60">
                <t.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold">{t.title}</div>
                <div className="text-xs text-muted-foreground">{t.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <GlassCard className="relative overflow-hidden p-12 text-center">
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-[0.1]" />
          <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-chart-4/20 blur-3xl" />
          <h2 className="relative text-3xl font-bold tracking-tight md:text-4xl">
            Run your first analysis in minutes
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-muted-foreground">
            Join TradeAgents and put a team of AI analysts on every ticker you
            research.
          </p>
          <div className="relative mt-8 flex justify-center">
            <a href="/signup">
              <Button size="lg" className="h-12 px-8 text-base">
                Get started free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </a>
          </div>
        </GlassCard>
      </section>

      {/* footer */}
      <footer className="relative z-10 border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 md:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-chart-4">
              <Activity className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold">TradeAgents</span>
          </div>
          <p className="text-xs text-muted-foreground">
            AI multi-agent trading research. Not investment advice.
          </p>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
