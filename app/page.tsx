'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ArrowUpRight, Menu, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EASE } from '@/components/landing/fade-up';
import { NavRoll, PillButton } from '@/components/landing/buttons';
import {
  useLandingData,
  decisionLabel,
  formatRuntime,
  STANCE_TEXT,
  type LandingPayload,
} from '@/lib/landing-data';
import { LiveOffline, LivePanel, LivePanelSkeleton } from '@/components/landing/live/live-panel';
import { QuoteTape } from '@/components/landing/live/quote-tape';
import { StatsBand } from '@/components/landing/live/stats-band';
import { RunStory } from '@/components/landing/live/run-story';
import { SignalDesk } from '@/components/landing/live/signal-desk';
import { VerdictLedger } from '@/components/landing/live/verdict-ledger';
import { AosInit } from '@/components/landing/live/aos-init';

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  { href: '#run', label: 'How a run works' },
  { href: '#desk', label: 'Live desk' },
  { href: '#verdicts', label: 'Verdicts' },
  { href: '#faq', label: 'FAQ' },
];

const FAQS = [
  {
    q: 'What happens when I run an analysis?',
    a: 'Four analysts (technical, fundamentals, news and social) research the ticker. A bull and a bear researcher debate their findings, a research manager judges the debate, a trader drafts the plan, three risk analysts argue over it, and a portfolio manager makes the final call with a confidence score and risk rating.',
  },
  {
    q: 'How long does a run take?',
    a: 'Most runs finish in two to nine minutes, depending on the models you pick and how many analysts you include. Every agent streams its output to your screen while it works, so you can read along.',
  },
  {
    q: 'Which markets can I research?',
    a: 'Any symbol Yahoo Finance covers, including US equities and Indian listings such as INFY.NS. Price data, fundamentals and news come from Yahoo Finance, with Alpha Vantage as an optional source.',
  },
  {
    q: 'Which AI models can I use?',
    a: 'You can choose a model per agent from OpenAI, Anthropic, Google, xAI, NVIDIA and OpenRouter, or run open models locally through Ollama.',
  },
  {
    q: 'Is a verdict investment advice?',
    a: 'No. A verdict is research output from language models. It can be wrong, so check it against your own judgement before you trade.',
  },
];

/* ------------------------------------------------------------------ */
/*  Small atoms                                                        */
/* ------------------------------------------------------------------ */

function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
        <Activity className="h-5 w-5" />
      </span>
      <span className="text-[17px] font-semibold tracking-tight text-white">
        FinCortex <span className="text-brand-soft">Desk</span>
      </span>
    </span>
  );
}

function Divider() {
  return <div className="mx-auto h-px max-w-[1240px] bg-white/[0.07]" />;
}

function SectionHead({
  title,
  body,
  className,
}: {
  title: string;
  body?: string;
  className?: string;
}) {
  return (
    <div className={cn('max-w-[640px]', className)} data-aos="fade-up">
      <h2 className="text-4xl font-medium leading-[1.15] tracking-[-0.02em] text-white md:text-[44px]">{title}</h2>
      {body && <p className="mt-5 text-base leading-[1.7] text-white/65">{body}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-8 sm:px-6 lg:pt-10">
      <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4 rounded-full bg-black/30 px-4 py-2.5 backdrop-blur-xl sm:px-5 lg:px-7">
        <a href="#top" aria-label="FinCortex Desk">
          <Logo />
        </a>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              <NavRoll>{l.label}</NavRoll>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="/login" className="hidden rounded-full px-3 py-2 text-sm text-white/60 transition-colors hover:text-white md:block">
            Sign in
          </a>
          <Link href="/signup" className="hidden lg:block">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors duration-300 hover:bg-brand hover:text-white active:scale-[0.97]">
              Start free
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
            </span>
          </Link>
          <button
            aria-label="Open menu"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="mx-auto mt-3 max-w-[1040px] overflow-hidden rounded-3xl border border-white/10 bg-stage/95 p-4 backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-white/5 px-3 py-4 text-base text-white/80 transition-colors hover:text-white"
                >
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="grid place-items-center rounded-full border border-white/15 py-3 text-sm text-white"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="grid place-items-center rounded-full bg-white py-3 text-sm font-medium text-black"
              >
                Get Started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

type Landing = {
  data?: LandingPayload;
  isLoading: boolean;
  isError: boolean;
  dataUpdatedAt: number;
};

function Hero({ landing }: { landing: Landing }) {
  const { data, isLoading, isError } = landing;
  const run = data?.showcase;
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  return (
    <section id="top" className="relative overflow-hidden pb-24 pt-40 lg:pt-48">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-brand/15 blur-[140px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
      </div>

      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col items-center text-center">
          <motion.div {...enter(0)} className="min-h-[34px]">
            {run && (
              <a
                href="#run"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-3 pr-4 text-sm text-white/70 transition-colors hover:border-white/20 hover:text-white"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gain/60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-gain" />
                </span>
                <span>
                  Latest call: {run.ticker},{' '}
                  <span className={STANCE_TEXT[run.stance]}>{decisionLabel(run.decision)}</span> at {run.confidence}%
                  <span className="hidden sm:inline"> confidence</span>
                </span>
              </a>
            )}
          </motion.div>

          <motion.h1
            {...enter(0.08)}
            className="mt-6 max-w-[920px] text-4xl font-medium leading-[1.12] tracking-[-0.025em] text-white [text-wrap:balance] sm:text-5xl md:text-[64px]"
          >
            A dozen AI agents argue over a stock before one makes the call
          </motion.h1>

          <motion.p {...enter(0.16)} className="mt-6 max-w-[620px] text-base leading-[1.7] text-white/65 sm:text-lg">
            Analysts read price, filings, news and social chatter. Bull and bear researchers debate it,
            a trader drafts the plan and a risk team signs off. You get a call, a confidence score and
            every argument behind it.
          </motion.p>

          <motion.div {...enter(0.24)} className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <PillButton href="/signup">Run your first analysis</PillButton>
            <PillButton href="#run" variant="secondary">
              Walk through a real run
            </PillButton>
          </motion.div>

          {data?.quotes.length ? (
            <motion.div {...enter(0.32)} className="mt-14 w-full max-w-[900px]">
              <QuoteTape quotes={data.quotes} />
            </motion.div>
          ) : null}

          <motion.div {...enter(0.4)} className="relative mt-12 w-full max-w-[1100px]">
            {isLoading ? <LivePanelSkeleton /> : isError || !data ? <LiveOffline /> : <LivePanel data={data} />}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

function Stats({ landing }: { landing: Landing }) {
  const stats = landing.data?.stats;
  if (!stats || stats.completed === 0) return null;
  return (
    <section id="desk" className="px-6 py-28 lg:py-36">
      <div className="mx-auto max-w-[1100px]">
        <SectionHead
          title="What the desk has actually done"
          body="Pulled from completed research runs and refreshed every ten minutes. No rounding up, no projections."
        />
        <div className="mt-12">
          <StatsBand stats={stats} />
        </div>
      </div>
    </section>
  );
}

function Run({ landing }: { landing: Landing }) {
  const run = landing.data?.showcase;
  if (!run) return null;
  return (
    <section id="run" className="py-28 lg:py-36">
      <div className="mx-auto max-w-[1240px] px-6">
        <SectionHead
          title={`Inside the ${run.ticker} run, stage by stage`}
          body={`This is the real output of the latest complete run, finished in ${formatRuntime(run.runtime_s)}. Scroll to move through it.`}
        />
      </div>
      <div className="mt-12 lg:mt-4">
        <RunStory run={run} />
      </div>
    </section>
  );
}

function Signals({ landing }: { landing: Landing }) {
  const data = landing.data;
  if (!data) return null;
  return (
    <section id="signals" className="px-6 py-28 lg:py-36">
      <div className="mx-auto max-w-[1240px]">
        <SectionHead
          title="Fresh inputs, your choice of models"
          body="Every run starts from current prices, filings and headlines, and you decide which model thinks about them."
        />
        <div className="mt-12">
          <SignalDesk news={data.news} run={data.showcase} />
        </div>
      </div>
    </section>
  );
}

function Verdicts({ landing }: { landing: Landing }) {
  const items = landing.data?.recent ?? [];
  if (!items.length) return null;
  return (
    <section id="verdicts" className="px-6 py-28 lg:py-36">
      <div className="mx-auto max-w-[1240px]">
        <SectionHead
          title="Recent calls from the desk"
          body="Every recent completed run, unedited. Filter by stance to see how the agents lean."
        />
        <div className="mt-12" data-aos="fade-up" data-aos-delay="80">
          <VerdictLedger items={items} />
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section id="faq" className="px-6 py-28 lg:py-36">
      <div className="mx-auto max-w-[1000px]">
        <SectionHead title="Questions people ask before their first run" />
        <div className="mt-12 flex flex-col gap-3">
          {FAQS.map((f, i) => {
            const open = openIdx === i;
            return (
              <div
                key={f.q}
                data-aos="fade-up"
                data-aos-delay={i * 60}
                className={cn(
                  'rounded-2xl border p-6 transition-colors duration-300 lg:px-8',
                  open ? 'border-white/15 bg-white/[0.05]' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15'
                )}
              >
                <button
                  onClick={() => setOpenIdx(open ? null : i)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-6 text-left"
                >
                  <span className="text-base font-medium text-white sm:text-lg">{f.q}</span>
                  <motion.span
                    animate={{ rotate: open ? 45 : 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04]"
                  >
                    <Plus className="h-4 w-4 text-brand-soft" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[760px] pt-4 text-[15px] leading-[1.8] text-white/60">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section id="cta" className="relative overflow-hidden px-6 py-32 lg:py-44">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[480px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/10 blur-[150px]" />
      <div className="mx-auto max-w-[1240px] text-center" data-aos="fade-up">
        <h2 className="mx-auto max-w-[780px] text-4xl font-medium leading-[1.15] tracking-[-0.02em] text-white md:text-[56px]">
          Put the whole desk on your next ticker
        </h2>
        <p className="mx-auto mt-6 max-w-[540px] text-base leading-relaxed text-white/65 sm:text-lg">
          Free accounts include daily research runs. Pick a ticker, choose your models and read every argument.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <PillButton href="/signup">Create a free account</PillButton>
          <PillButton href="/login" variant="secondary">
            Sign in
          </PillButton>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="px-6 pb-10">
      <div className="mx-auto max-w-[1240px]">
        <Divider />
        <div className="flex flex-col gap-8 pt-10 md:flex-row md:items-center md:justify-between">
          <Logo />
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/60">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="transition-colors hover:text-white">
                {l.label}
              </a>
            ))}
            <Link href="/login" className="transition-colors hover:text-white">
              Sign in
            </Link>
          </nav>
        </div>
        <p className="mt-10 text-xs leading-relaxed text-white/35">
          © 2026 FinCortex Desk. Research output from language models, not investment advice. Prices and headlines
          from Yahoo Finance.
        </p>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const landing: Landing = useLandingData();
  return (
    <div className="dark min-h-screen overflow-x-clip bg-stage text-white">
      <AosInit refreshKey={landing.dataUpdatedAt} />
      <Header />
      <main>
        <Hero landing={landing} />
        <Divider />
        <Stats landing={landing} />
        <Run landing={landing} />
        <Divider />
        <Signals landing={landing} />
        <Verdicts landing={landing} />
        <Divider />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
