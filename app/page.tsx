'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Menu, Moon, Plus, Sun, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLandingData, formatRuntime, type LandingPayload } from '@/lib/landing-data';
import { MarketConsole, MarketConsoleOffline, MarketConsoleSkeleton } from '@/components/landing/live/market-console';
import { StatsBand } from '@/components/landing/live/stats-band';
import { RunReplay } from '@/components/landing/live/run-replay';
import { SignalDesk } from '@/components/landing/live/signal-desk';
import { VerdictLedger } from '@/components/landing/live/verdict-ledger';
import { AosInit } from '@/components/landing/live/aos-init';
import { DeskFlow } from '@/components/landing/live/desk-flow';
import { RecordMethod } from '@/components/landing/live/record-method';
import { DepthPlans } from '@/components/landing/live/depth-plans';

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  { href: '#team', label: 'The desk' },
  { href: '#run', label: 'How a run works' },
  { href: '#calls', label: 'Calls' },
  { href: '#plans', label: 'Plans' },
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
    a: 'Free runs use NVIDIA Nemotron Nano for every agent at shallow depth. On Pro you can choose a model per agent from OpenAI, Anthropic, Google, xAI, NVIDIA and OpenRouter, or run open models locally through Ollama. Each agent really runs on the model you pick, even when one run mixes providers, and the report shows which model each agent used.',
  },
  {
    q: 'What if an agent doesn’t give a number?',
    a: 'Then the report says it wasn’t stated. Confidence, conviction, risk/reward and horizon are read only from lines the agents write. The desk never fills a gap with a default value.',
  },
  {
    q: 'Is a call investment advice?',
    a: 'No. A call is research output from language models. It can be wrong, so check it against your own judgement before you trade.',
  },
];

const SPRING = { type: 'spring', bounce: 0, duration: 0.35 } as const;

const HEADLINE = 'A dozen AI agents argue over a stock before one makes the call';

type Landing = {
  data?: LandingPayload;
  isLoading: boolean;
  isError: boolean;
  isFetching: boolean;
  refetch: () => unknown;
  dataUpdatedAt: number;
};

/* ------------------------------------------------------------------ */
/*  Atoms                                                              */
/* ------------------------------------------------------------------ */

function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
        <rect width="28" height="28" rx="7" className="fill-foreground" />
        <path
          d="M6.5 18.5 11 13l3.5 3.5L21.5 9"
          fill="none"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-background"
        />
      </svg>
      <span className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">FinCortex Desk</span>
    </span>
  );
}

function ButtonLink({
  href,
  children,
  variant = 'primary',
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex h-11 items-center justify-center rounded-md px-5 text-sm font-medium outline-none transition-[background-color,border-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]',
        variant === 'primary'
          ? 'bg-foreground text-background hover:bg-foreground/85'
          : 'border border-border text-foreground hover:border-foreground/30 hover:bg-muted/60',
        className
      )}
    >
      {children}
    </Link>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = resolvedTheme !== 'light';
  return (
    <button
      type="button"
      aria-label={mounted ? `Switch to ${dark ? 'light' : 'dark'} mode` : 'Toggle colour mode'}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
    >
      {mounted && (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={dark ? 'moon' : 'sun'}
            initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 60, scale: 0.6 }}
            transition={SPRING}
          >
            {dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </motion.span>
        </AnimatePresence>
      )}
    </button>
  );
}

function SectionHead({ title, body, className }: { title: string; body?: string; className?: string }) {
  return (
    <div className={cn('max-w-[680px]', className)} data-aos="fade-up">
      <h2 className="font-display text-[34px] font-normal leading-[1.1] tracking-[-0.02em] text-foreground md:text-[44px]">
        {title}
      </h2>
      {body && <p className="mt-4 text-[15px] leading-[1.7] text-muted-foreground md:text-base">{body}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200',
        scrolled || open
          ? 'border-border bg-background/75 backdrop-blur-xl backdrop-saturate-150'
          : 'border-transparent bg-transparent'
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-6">
        <a href="#top" aria-label="FinCortex Desk, back to top" className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Sections">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden rounded-md px-3 py-2 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:block"
          >
            Sign in
          </Link>
          <ButtonLink href="/signup" className="ml-2 hidden h-9 px-4 lg:inline-flex">
            Start free
          </ButtonLink>
          <button
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-md text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={SPRING}
            className="overflow-hidden lg:hidden"
          >
            <nav className="mx-auto flex max-w-[1200px] flex-col px-6 pb-6" aria-label="Sections">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="border-b border-border py-3.5 text-base text-foreground/90"
                >
                  {l.label}
                </a>
              ))}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <ButtonLink href="/login" variant="secondary">
                  Sign in
                </ButtonLink>
                <ButtonLink href="/signup">Start free</ButtonLink>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

function Hero({
  landing,
  ticker,
  onTicker,
}: {
  landing: Landing;
  ticker: string | null;
  onTicker: (t: string) => void;
}) {
  const { data, isLoading, isError, isFetching, refetch } = landing;
  const reduce = useReducedMotion();
  const consoleState = isLoading ? 'loading' : isError || !data ? 'offline' : 'ready';
  // The entrance is CSS (globals.css: .hero-rise, .hero-fade), so it plays from
  // the first paint of the server HTML instead of waiting for JavaScript.
  const delay = (seconds: number) => ({ '--hero-delay': `${seconds}s` }) as React.CSSProperties;

  return (
    <section id="top" className="scroll-mt-24 px-6 pb-20 pt-32 lg:pb-28 lg:pt-40">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <h1 aria-label={HEADLINE} className="font-display text-[42px] font-normal leading-[1.04] tracking-[-0.025em] text-foreground [text-wrap:balance] sm:text-[56px] lg:text-[72px]">
            {HEADLINE.split(' ').map((w, i) => (
              <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <span className="hero-rise inline-block" style={delay(0.05 + 0.045 * i)}>
                  {w}
                  {i < HEADLINE.split(' ').length - 1 ? '\u00a0' : ''}
                </span>
              </span>
            ))}
          </h1>
          <div className="hero-fade lg:pb-2" style={delay(0.36)}>
            <p className="max-w-[440px] text-base leading-[1.7] text-muted-foreground">
              Analysts read price, filings, news and social chatter. Bull and bear researchers debate it, a trader
              drafts the plan and a risk team signs off. You get a call, a confidence score and every argument
              behind it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/signup">Run your first analysis</ButtonLink>
              <ButtonLink href="#run" variant="secondary">
                Read a real run
              </ButtonLink>
            </div>
          </div>
        </div>

        <div id="console" className="hero-fade mt-14 scroll-mt-24 lg:mt-20" style={delay(0.48)}>
          {/* Cross-fade from the skeleton so the loaded console doesn't land in one frame. */}
          <div className="relative">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={consoleState}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0.12 : 0.2, ease: [0.23, 1, 0.32, 1] }}
              >
                {consoleState === 'loading' ? (
                  <MarketConsoleSkeleton />
                ) : consoleState === 'offline' || !data ? (
                  <MarketConsoleOffline retrying={isFetching} onRetry={() => refetch()} />
                ) : (
                  <MarketConsole data={data} selected={ticker} onSelect={onTicker} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          {data && (
            <p className="mt-3 text-xs text-muted-foreground">
              Daily closes from Yahoo Finance. Calls are pinned on the day the desk made them.
              <span className="hidden md:inline"> Use the arrow keys to move between tickers.</span>
            </p>
          )}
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
    <section id="desk" className="border-t border-border px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          title="The desk's record so far"
          body="Counted from completed research runs and refreshed every ten minutes."
        />
        <div className="mt-14">
          <StatsBand stats={stats} />
        </div>
      </div>
    </section>
  );
}

function Team({ landing }: { landing: Landing }) {
  const run = landing.data?.showcase;
  return (
    <section id="team" className="scroll-mt-16 border-t border-border px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          title="Twelve roles, five stages, one call"
          body="You pick a stock. Twelve AI agents then work it like a research desk: four analysts gather the facts, a bull and a bear argue, a trader writes the plan, a risk team pushes back and a portfolio manager makes the call."
        />
        <div className="mt-14">
          <DeskFlow call={run ? { ticker: run.ticker, decision: run.decision, stance: run.stance } : null} />
        </div>
      </div>
    </section>
  );
}

function Method() {
  return (
    <section id="method" className="scroll-mt-16 border-t border-border px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          title="How the record stays honest"
          body="A research desk is only useful if its numbers mean something. These are the rules every run follows."
        />
        <div className="mt-14">
          <RecordMethod />
        </div>
      </div>
    </section>
  );
}

function Plans() {
  return (
    <section id="plans" className="scroll-mt-16 border-t border-border px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          title="Choose the depth, choose the models"
          body="Start free with daily runs, or go Pro for deeper debates and a different model behind every agent."
        />
        <div className="mt-14">
          <DepthPlans />
        </div>
      </div>
    </section>
  );
}

function Run({ landing }: { landing: Landing }) {
  const run = landing.data?.showcase;
  if (!run) return null;
  return (
    <section id="run" className="dark scroll-mt-16 bg-stage py-24 text-foreground lg:py-32">
      <div className="mx-auto max-w-[1200px] px-6">
        <SectionHead
          title={`Inside the ${run.ticker} run, stage by stage`}
          body={
            run.runtime_s
              ? `The desk's real conversation from a recent complete run, replayed in order and unedited. It took ${formatRuntime(run.runtime_s)} end to end.`
              : "The desk's real conversation from a recent complete run, replayed in order and unedited."
          }
        />
        <div className="mt-14">
          <RunReplay run={run} />
        </div>
      </div>
    </section>
  );
}

function Calls({ landing, onOpen }: { landing: Landing; onOpen: (t: string) => void }) {
  const items = landing.data?.recent ?? [];
  const chartable = useMemo(() => new Set(landing.data?.quotes.map((q) => q.ticker) ?? []), [landing.data]);
  const total = landing.data?.stats?.completed ?? 0;
  if (!items.length) return null;
  const scope =
    total > items.length
      ? `The ${items.length} most recent of ${total} completed runs, so these counts differ from the record above.`
      : 'Every completed run so far.';
  return (
    <section id="calls" className="scroll-mt-16 px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          title="Recent calls, unedited"
          body={`${scope} Filter by stance, sort by any column, or open a ticker to see its chart with the call pinned on it.`}
        />
        <div className="mt-12">
          <VerdictLedger items={items} onOpen={onOpen} chartable={chartable} />
        </div>
      </div>
    </section>
  );
}

function Sources({ landing }: { landing: Landing }) {
  const data = landing.data;
  if (!data) return null;
  return (
    <section id="sources" className="scroll-mt-16 border-t border-border px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionHead
          title="Current inputs, your choice of models"
          body="Every run starts from current prices, filings and headlines. On Pro, you decide which model reads them."
        />
        <div className="mt-14">
          <SignalDesk news={data.news} run={data.showcase} />
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-16 border-t border-border px-6 py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHead title="Before your first run" />
        <div className="border-t border-border">
          {FAQS.map((f, i) => {
            const open = openIdx === i;
            const id = `faq-${i}`;
            return (
              <div key={f.q} className="border-b border-border">
                <h3>
                  <button
                    onClick={() => setOpenIdx(open ? null : i)}
                    aria-expanded={open}
                    aria-controls={id}
                    className="flex w-full items-center justify-between gap-6 rounded-sm py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="text-base font-medium text-foreground">{f.q}</span>
                    <motion.span animate={{ rotate: open ? 45 : 0 }} transition={SPRING} className="shrink-0 text-muted-foreground">
                      <Plus className="h-4 w-4" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={SPRING}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[640px] pb-6 text-[15px] leading-[1.75] text-muted-foreground">{f.a}</p>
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
    <section className="border-t border-border px-6 py-24 lg:py-32">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[640px]" data-aos="fade-up">
          <h2 className="font-display text-[40px] font-normal leading-[1.05] tracking-[-0.025em] text-foreground md:text-[56px]">
            Put the whole desk on your next ticker
          </h2>
          <p className="mt-5 max-w-[480px] text-base leading-relaxed text-muted-foreground">
            Free accounts include daily research runs. Pick a ticker and read every argument; Pro adds deeper debates and your choice of model for each agent.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/signup">Create a free account</ButtonLink>
          <ButtonLink href="/login" variant="secondary">
            Sign in
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border px-6 py-10">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <Logo />
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground" aria-label="Footer">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
                {l.label}
              </a>
            ))}
            <Link href="/login" className="transition-colors hover:text-foreground">
              Sign in
            </Link>
          </nav>
        </div>
        <p className="mt-8 max-w-[720px] text-xs leading-relaxed text-muted-foreground">
          © 2026 FinCortex Desk. Research output from language models, not investment advice. Prices and headlines from
          Yahoo Finance.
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
  const reduce = useReducedMotion();
  const [ticker, setTicker] = useState<string | null>(null);

  useEffect(() => {
    if (!ticker && landing.data?.quotes.length) setTicker(landing.data.showcase?.ticker ?? landing.data.quotes[0].ticker);
  }, [landing.data, ticker]);

  // Opening a ticker from the ledger scrolls up to the console first and
  // only then switches it, so the pill slide and the line draw happen in
  // view instead of finishing off-screen during the scroll.
  const pendingOpen = useRef<(() => void) | null>(null);
  useEffect(() => () => pendingOpen.current?.(), []);

  const openTicker = useCallback(
    (t: string) => {
      pendingOpen.current?.();
      const el = document.getElementById('console');
      if (!el || reduce) {
        setTicker(t);
        el?.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }

      const top = el.getBoundingClientRect().top;
      if (top > -40 && top < window.innerHeight * 0.25) {
        setTicker(t); // already in view: switch now
        return;
      }

      // Done on scrollend, or (browsers without it, and as a backstop) once
      // the scroll position has held still for a few frames. Long jumps from
      // the ledger take well over a second, so no fixed delay fits.
      let raf = 0;
      let lastY = window.scrollY;
      let still = 0;
      const started = performance.now();
      const finish = () => {
        cancel();
        setTicker(t);
      };
      const cancel = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('scrollend', finish);
        pendingOpen.current = null;
      };
      const check = () => {
        const y = window.scrollY;
        still = Math.abs(y - lastY) < 1 ? still + 1 : 0;
        lastY = y;
        const elapsed = performance.now() - started;
        if ((still >= 6 && elapsed > 150) || elapsed > 2500) finish();
        else raf = requestAnimationFrame(check);
      };
      pendingOpen.current = cancel;
      window.addEventListener('scrollend', finish, { once: true });
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      raf = requestAnimationFrame(check);
    },
    [reduce]
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground antialiased">
      <AosInit refreshKey={landing.dataUpdatedAt} />
      <Header />
      <main>
        <Hero landing={landing} ticker={ticker} onTicker={setTicker} />
        <Stats landing={landing} />
        <Team landing={landing} />
        <Run landing={landing} />
        <Calls landing={landing} onOpen={openTicker} />
        <Method />
        <Sources landing={landing} />
        <Plans />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
