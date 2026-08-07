'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Flag,
  Menu,
  MessageSquare,
  MessagesSquare,
  PieChart,
  Plus,
  Radio,
  Search,
  Star,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { EASE, FadeUp } from '@/components/landing/fade-up';
import { Marquee } from '@/components/landing/marquee';
import { Badge, LinkButton, NavRoll, PillButton } from '@/components/landing/buttons';
import { HeroDash, IntegrationDash } from '@/components/landing/dashboard-mock';
import {
  InsightFeedCard,
  IconTickerCard,
  OrangeCard,
} from '@/components/landing/feature-visuals';

/* ------------------------------------------------------------------ */
/*  Tokens                                                             */
/* ------------------------------------------------------------------ */

const GRAD_STRONG =
  'bg-gradient-to-r from-white via-white to-[#535353] bg-clip-text text-transparent';
const GRAD_SOFT =
  'bg-gradient-to-r from-white to-[#c7c7c7] bg-clip-text text-transparent';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#process', label: 'Process' },
  { href: '#testimonials', label: 'Reviews' },
  { href: '#faq', label: 'FAQ' },
];

const TRUST_PILLS = [
  { icon: Activity, label: 'Monitoring' },
  { icon: BarChart3, label: 'Analytics' },
  { icon: TrendingUp, label: 'Performance' },
  { icon: MessageSquare, label: 'Feedback' },
];

const BRANDS = [
  'Alphafund',
  'QuantLine',
  'NexaTrade',
  'Bluepeak',
  'Vertex Capital',
  'StratLab',
  'Monetary',
  'Tradewave',
  'Finbridge',
  'Orbital',
];

const STEPS = [
  {
    icon: Search,
    title: 'Configure your research',
    desc: 'Pick a ticker, market, and horizon. Choose which AI models power each agent.',
  },
  {
    icon: Zap,
    title: 'Agents go live',
    desc: 'Watch every analyst stream its reasoning in real time — technicals to market chatter.',
  },
  {
    icon: MessagesSquare,
    title: 'The debate',
    desc: 'Bull and bear agents argue the case live. The strongest, most evidence-backed argument wins.',
  },
  {
    icon: Flag,
    title: 'Get your verdict',
    desc: 'The trader agent synthesizes the debate into one BUY, SELL, or HOLD call with confidence and risk.',
  },
];

const FEATURES = [
  {
    title: 'Advanced Account Analysis',
    desc: 'Seven specialized AI agents analyze price action, fundamentals, news, and sentiment in parallel — streamed to your dashboard like a terminal reading the tape. Every call ships with reasoning you can audit.',
    visual: <OrangeCard />,
  },
  {
    title: 'Real-time Market Insight',
    desc: 'Watch each analyst stream its own live feed of signals. Technical, fundamental, news, and social analysts converge into one clear, current picture of the market.',
    visual: <InsightFeedCard />,
  },
  {
    title: 'Portfolio Management',
    desc: 'Empowering traders worldwide with top-tier resources. Every verdict includes position sizing, portfolio fit, and a risk assessment before you act.',
    visual: <IconTickerCard />,
  },
];

const TESTIMONIALS = [
  {
    name: 'Carmen Waters',
    stars: 5,
    date: 'June 10, 2024',
    quote:
      'The FinCortex Desk platform has revolutionized our research workflow. Everything flows seamlessly now, and we have experienced remarkable gains in operational efficiency.',
  },
  {
    name: 'Liam Everhart',
    stars: 5,
    date: 'June 12, 2024',
    quote:
      'We have reduced decision time by nearly 40% since integrating the platform. Its intuitive, efficient, and reliable.',
  },
  {
    name: 'Carole Kiehn',
    stars: 4,
    date: 'June 10, 2024',
    quote:
      'The multi-agent debate gives us confidence we never had with single-source analysis. Recommendations now come with reasoning we can actually defend.',
  },
  {
    name: 'Yvonne Baumbach',
    stars: 5,
    date: 'June 09, 2024',
    quote:
      'The platform has transformed our research team. Every verdict is backed by transparent agent reasoning across technicals, fundamentals, news, and sentiment.',
  },
  {
    name: 'Jonathon Friesen',
    stars: 5,
    date: 'June 10, 2024',
    quote:
      'FinCortex Desk has completely transformed how we approach risky markets. The interface is intuitive, and our efficiency has improved significantly since we started.',
  },
  {
    name: 'Colin Hamill',
    stars: 5,
    date: 'June 10, 2024',
    quote:
      'FinCortex Desk has streamlined every aspect of our trading operations. The platform speed and reliability give us the confidence to execute high-volume moves without hesitation.',
  },
];

const AVATAR_GRADIENTS = [
  'from-[#ff8c45] to-[#ff640d]',
  'from-[#34d399] to-[#059669]',
  'from-[#60a5fa] to-[#2563eb]',
  'from-[#c084fc] to-[#9333ea]',
  'from-[#fbbf24] to-[#d97706]',
  'from-[#f472b6] to-[#be185d]',
];

const FAQS = [
  {
    q: 'Who is FinCortex Desk for?',
    a: 'FinCortex Desk is built for active traders, analysts, and investors who want institutional-grade research. Whether you trade US equities, Indian markets, crypto, or forex, the platform adapts to your market and horizon.',
  },
  {
    q: 'What is FinCortex Desk?',
    a: 'It is an AI multi-agent trading research platform. Seven specialized agents — technical, fundamental, news, social, and sentiment analysts plus bull and bear debaters — analyze a ticker in parallel. A trader agent then synthesizes the debate into a final verdict with confidence and risk level.',
  },
  {
    q: 'Does FinCortex Desk support multiple team members?',
    a: 'Yes. You can invite analysts and team members to share research history, watchlists, and workspace settings from a single account.',
  },
  {
    q: 'What channels can I connect with FinCortex Desk?',
    a: 'Connect data from TradingView charts, news APIs, and social feeds. You can also choose which AI models power each agent — OpenAI, Anthropic, Google, and more are supported.',
  },
  {
    q: 'Can I use FinCortex Desk on mobile?',
    a: 'Yes. The dashboard is fully responsive and research reports are available on any device, so you can review a verdict from the palm of your hand.',
  },
];

const FOOTER_LINKS = [
  { label: 'Quick Links', items: ['About', 'Features', 'Pricing', 'Career', 'Contact Us'] },
  { label: 'Social', items: ['Facebook', 'Instagram', 'LinkedIn', 'Twitter'] },
];

/* ------------------------------------------------------------------ */
/*  Small atoms                                                        */
/* ------------------------------------------------------------------ */

function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#ff8c45] to-[#ff640d] text-white shadow-lg shadow-[#ff640d]/30">
        <Activity className="h-5 w-5" />
      </span>
      <span className="text-[17px] font-semibold tracking-tight text-white">
        FinCortex <span className="text-[#ff640d]">Desk</span>
      </span>
    </span>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            'h-3.5 w-3.5',
            i < count ? 'fill-[#ff8c45] text-[#ff8c45]' : 'fill-white/15 text-white/15'
          )}
        />
      ))}
    </span>
  );
}

function Avatar({
  initial,
  className,
  style,
}: {
  initial: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={cn(
        'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/70 bg-gradient-to-br text-sm font-semibold text-black',
        AVATAR_GRADIENTS[initial.charCodeAt(0) % AVATAR_GRADIENTS.length],
        className
      )}
      style={style}
    >
      {initial}
    </span>
  );
}

function Divider() {
  return (
    <div
      className="h-px w-full bg-gradient-to-r from-transparent via-white/50 to-transparent"
      style={{ opacity: 0.14 }}
    />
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
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors duration-300 hover:bg-[#ff640d] hover:text-white">
              Get A Quote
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
            className="mx-auto mt-3 max-w-[1040px] overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0c]/95 p-4 backdrop-blur-xl lg:hidden"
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

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-40 lg:pt-48">
      {/* background glow + grid */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-[#ff640d]/15 blur-[140px]" />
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
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <Badge />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: EASE }}
            style={{ letterSpacing: '-0.02em' }}
            className={cn(
              'mt-6 max-w-[900px] text-4xl font-medium leading-[1.2] sm:text-5xl md:text-[62px]',
              GRAD_STRONG
            )}
          >
            Strategic Tools to Reach Your Trading Goals
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.16, ease: EASE }}
            className="mt-6 max-w-[640px] text-base leading-[1.7] text-white/70 sm:text-lg"
          >
            Access live analytics, multi-agent research, and portfolio tools designed
            for fast-moving markets — all streamed to one intelligent desk.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.24, ease: EASE }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
          >
            <PillButton href="/signup">Get Started</PillButton>
            <PillButton href="#features" variant="secondary">
              Learn More
            </PillButton>
          </motion.div>

          {/* pills marquee */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.32, ease: EASE }}
            className="mt-16 w-full max-w-[900px]"
          >
            <Marquee duration={26}>
              <div className="flex items-center gap-3 pr-3">
                {TRUST_PILLS.map((p, i) => (
                  <span
                    key={p.label}
                    className={cn(
                      'flex shrink-0 items-center gap-2.5 rounded-full border px-5 py-3 text-sm',
                      i === 0
                        ? 'border-white/15 bg-white/[0.07] text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-white/70'
                    )}
                  >
                    <p.icon className={cn('h-4 w-4', i === 0 ? 'text-white' : 'text-[#ff8c45]')} />
                    {p.label}
                  </span>
                ))}
              </div>
            </Marquee>
          </motion.div>

          {/* dashboard visual + trust line */}
          <motion.div
            initial={{ opacity: 0, y: 70 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: EASE }}
            className="relative mt-16 w-full"
          >
            <HeroDash className="mx-auto max-w-[1100px]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-black" />
          </motion.div>

          <div className="mt-10">
            <FadeUp>
              <p className="flex items-center justify-center gap-4 text-[11px] font-medium uppercase tracking-[0.22em] text-white/40">
                <span className="h-px w-10 bg-white/20" />
                Trusted by 240+ Companies
                <span className="h-px w-10 bg-white/20" />
              </p>
            </FadeUp>
          </div>

          <FadeUp className="mt-8 w-full max-w-[1100px]" y={40}>
            <Marquee duration={40} gap="gap-14">
              <div className="flex items-center gap-14 pr-14">
                {BRANDS.map((b) => (
                  <span
                    key={b}
                    className="whitespace-nowrap text-base font-semibold tracking-tight text-white/25"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </Marquee>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Features                                                           */
/* ------------------------------------------------------------------ */

function Features() {
  return (
    <section id="features" className="relative px-6 pt-28 pb-10 lg:pt-40">
      <div className="mx-auto max-w-[1240px]">
        <div className="mx-auto max-w-[681px] text-center">
          <FadeUp y={80}>
            <h2
              style={{ letterSpacing: '-0.02em' }}
              className={cn('text-4xl font-medium leading-[1.2] md:text-[40px]', GRAD_STRONG)}
            >
              Explore our features, without losing a step
            </h2>
          </FadeUp>
          <FadeUp y={80} delay={0.06}>
            <p className="mt-5 text-base leading-relaxed text-white/70">
              FinCortex Desk&apos;s multi-agent platform is transforming the way traders
              make decisions. Here is what some of our users have to say about their experience.
            </p>
          </FadeUp>
        </div>

        <div className="mt-24 space-y-32 lg:mt-28 lg:space-y-40">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20"
            >
              <motion.div
                initial={{ opacity: 0, y: 80 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.9, ease: EASE }}
                className={cn(i === 1 && 'lg:order-2')}
              >
                <h3
                  style={{ letterSpacing: '-0.02em' }}
                  className={cn('text-4xl font-medium leading-[1.2] md:text-[40px]', GRAD_STRONG)}
                >
                  {f.title}
                </h3>
                <p className="mt-5 max-w-md text-base leading-[1.7] text-white/70">{f.desc}</p>
                <div className="mt-8">
                  <LinkButton href="/signup">Get Started</LinkButton>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 80 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.9, delay: 0.08, ease: EASE }}
                className={cn(i === 1 && 'lg:order-1')}
              >
                {f.visual}
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Integration                                                        */
/* ------------------------------------------------------------------ */

function Integration() {
  return (
    <section id="integration" className="relative px-6 py-28 lg:py-40">
      <div className="mx-auto max-w-[1240px] text-center">
        <FadeUp>
          <h2
            style={{ letterSpacing: '-0.02em' }}
            className={cn('mx-auto max-w-[760px] text-4xl font-medium leading-[1.2] md:text-[40px]', GRAD_STRONG)}
          >
            Streamline Everything with One Integration.
          </h2>
        </FadeUp>
        <FadeUp y={80} delay={0.06}>
          <p className="mx-auto mt-5 max-w-[560px] text-base leading-relaxed text-white/70">
            Effortlessly tailor your research workflow with FinCortex Desk&apos;s intuitive
            dashboard — powered by a robust suite of tools, all at your fingertips.
          </p>
        </FadeUp>
        <FadeUp y={60} delay={0.1}>
          <div className="mt-10 flex justify-center">
            <PillButton href="/new-analysis">Explore Now</PillButton>
          </div>
        </FadeUp>

        <FadeUp y={80} delay={0.12} className="mt-20">
          <IntegrationDash className="mx-auto max-w-[1040px]" />
        </FadeUp>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Process (how it works)                                             */
/* ------------------------------------------------------------------ */

function Process() {
  return (
    <section id="process" className="relative px-6 pt-16 lg:pt-24">
      <div className="mx-auto max-w-[1240px] text-center">
        <FadeUp>
          <Badge />
        </FadeUp>
        <FadeUp y={80} delay={0.06}>
          <h2
            style={{ letterSpacing: '-0.02em' }}
            className={cn('mx-auto mt-6 text-4xl font-medium leading-[1.2] md:text-[40px]', GRAD_STRONG)}
          >
            The Processed
          </h2>
        </FadeUp>
        <FadeUp y={60} delay={0.1}>
          <p className="mx-auto mt-5 max-w-[520px] text-base leading-relaxed text-white/70">
            From idea to verdict in minutes — our platform transforms the way traders
            approach research.
          </p>
        </FadeUp>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 80 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }}
              className="rounded-[20px] border border-white/[0.06] bg-white/[0.03] p-6 text-left transition-colors duration-300 hover:border-white/[0.14] lg:p-7"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full border border-[#ff640d]/25 bg-[#ff640d]/10 text-[#ff8c45]">
                <s.icon className="h-5 w-5" />
              </span>
              <h5 className="mt-6 text-lg font-medium text-white">{s.title}</h5>
              <p className="mt-2.5 text-sm leading-relaxed text-white/55">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Testimonials                                                       */
/* ------------------------------------------------------------------ */

function Testimonials() {
  const card = (t: (typeof TESTIMONIALS)[number], key: number) => (
    <div
      key={key}
      className="flex w-full flex-col gap-7 rounded-lg border border-white/[0.05] bg-[rgba(248,248,248,0.05)] p-8"
      style={{ width: 'min(503px, 88vw)' }}
    >
      <div className="flex items-center gap-4">
        <Avatar initial={t.name.charAt(0)} />
        <div className="flex flex-1 items-center justify-between gap-2">
          <p className="text-[15px] font-semibold text-white">{t.name}</p>
          <Stars count={t.stars} />
        </div>
      </div>
      <p className="text-base leading-relaxed text-white/75">&ldquo;{t.quote}&rdquo;</p>
      <p className="text-sm text-white/40">{t.date}</p>
    </div>
  );

  return (
    <section id="testimonials" className="relative px-6 pt-28 lg:pt-44">
      <div className="mx-auto max-w-[1240px]">
        <div className="text-center">
          <FadeUp>
            <h2
              style={{ letterSpacing: '-0.02em' }}
              className={cn('mx-auto max-w-[860px] text-4xl font-medium leading-[1.2] md:text-[56px]', GRAD_STRONG)}
            >
              Trusted by 6k+ people to move business forward
            </h2>
          </FadeUp>

          <FadeUp y={40} delay={0.05}>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-5">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    'grid h-20 w-20 place-items-center rounded-full border border-white/70 bg-gradient-to-br text-xl font-semibold text-black',
                    AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]
                  )}
                >
                  {String.fromCharCode(65 + i)}
                </span>
              ))}
            </div>
          </FadeUp>
        </div>

        {/* desktop marquee */}
        <div className="mt-16 hidden lg:block">
          <Marquee duration={48} gap="gap-8">
            <div className="flex items-stretch gap-8 pr-8">
              {TESTIMONIALS.map((t, i) => card(t, i))}
            </div>
          </Marquee>
        </div>

        {/* tablet / mobile grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:hidden">
          {TESTIMONIALS.map((t, i) => card(t, i))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */

function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section id="faq" className="relative px-6 pt-28 lg:pt-44">
      <div className="mx-auto max-w-[1000px]">
        <div className="text-center">
          <FadeUp>
            <h2
              style={{ letterSpacing: '-0.02em' }}
              className={cn('text-4xl font-medium leading-[1.2] md:text-[40px]', GRAD_SOFT)}
            >
              Frequently asked questions
            </h2>
          </FadeUp>
        </div>

        <div className="mt-16 flex flex-col gap-4">
          {FAQS.map((f, i) => {
            const open = openIdx === i;
            return (
              <motion.div
                key={f.q}
                initial={{ opacity: 0, y: 80 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.8, delay: i * 0.05, ease: EASE }}
                className={cn(
                  'overflow-hidden rounded-2xl border p-6 transition-colors duration-300 lg:px-8',
                  open
                    ? 'border-white/15 bg-white/[0.05]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15'
                )}
              >
                <button
                  onClick={() => setOpenIdx(open ? null : i)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-6 text-left"
                >
                  <span className="text-base font-medium text-white sm:text-lg">
                    {f.q}
                  </span>
                  <motion.span
                    animate={{ rotate: open ? 45 : 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04]"
                  >
                    <Plus className="h-4 w-4 text-[#ff8c45]" />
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
                      <p className="pt-4 text-sm leading-[1.8] text-white/60">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CTA                                                                */
/* ------------------------------------------------------------------ */

function Cta() {
  return (
    <section id="cta" className="relative overflow-hidden px-6 py-32 lg:py-48">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[480px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff640d]/10 blur-[150px]" />
      <div className="mx-auto max-w-[1240px] text-center">
        <FadeUp>
          <Badge />
        </FadeUp>
        <FadeUp y={80} delay={0.05}>
          <h2
            style={{ letterSpacing: '-0.02em' }}
            className={cn('mx-auto mt-6 max-w-[780px] text-4xl font-medium leading-[1.15] md:text-[56px]', GRAD_SOFT)}
          >
            Become a smarter trader in a few clicks
          </h2>
        </FadeUp>
        <FadeUp y={60} delay={0.1}>
          <p className="mx-auto mt-6 max-w-[560px] text-base leading-relaxed text-white/70 sm:text-lg">
            Sign up in minutes and put a team of AI analysts on every ticker you
            research — starting free.
          </p>
        </FadeUp>
        <FadeUp y={60} delay={0.15}>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <PillButton href="/signup">Get Started</PillButton>
            <PillButton href="#process" variant="secondary">
              See How It Works
            </PillButton>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */

function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  return (
    <footer className="relative px-6 pb-10 pt-4">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-14 lg:grid-cols-2">
          {/* left — brand + newsletter */}
          <div className="max-w-lg">
            <Logo />
            <p className="mt-6 text-2xl font-medium tracking-tight text-white">
              Conquering Your Trading Goals
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/55">
              Customize your research workflow effortlessly with FinCortex Desk&apos;s
              dashboard, backed by a suite of powerful tools at your fingertips.
            </p>

            <div className="mt-8">
              <p className="text-sm font-medium text-white">Subscribe to our newsletter</p>
              {subscribed ? (
                <p className="mt-4 flex items-center gap-2 text-sm text-emerald-400">
                  <Radio className="h-4 w-4" /> You&apos;re in. Watch your inbox.
                </p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (email.trim()) setSubscribed(true);
                  }}
                  className="mt-4 flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-2 pl-5 pr-2"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button
                    aria-label="Subscribe"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-black transition-colors duration-300 hover:bg-[#ff640d] hover:text-white"
                  >
                    <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* right — link columns */}
          <div className="grid grid-cols-2 gap-10 sm:max-w-md lg:ml-auto">
            {FOOTER_LINKS.map((col) => (
              <div key={col.label}>
                <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-white/40">
                  {col.label}
                </p>
                <ul className="mt-5 space-y-3.5">
                  {col.items.map((item) => (
                    <li key={item}>
                      <a
                        href="#top"
                        className="text-sm text-white/70 transition-colors hover:text-white"
                      >
                        {item}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <Divider />
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-8 sm:flex-row">
          <p className="text-xs text-white/40">
            © 2026 FinCortex Desk. All rights reserved.
          </p>
          <p className="flex items-center gap-2 text-xs text-white/40">
            <BarChart3 className="h-3.5 w-3.5 text-[#ff8c45]" />
            AI multi-agent trading research. Not investment advice.
          </p>
          <div className="flex gap-5 text-xs text-white/50">
            <a href="#top" className="transition-colors hover:text-white">Privacy</a>
            <a href="#top" className="transition-colors hover:text-white">Terms</a>
            <a href="#top" className="transition-colors hover:text-white">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-black text-white">
      <Header />
      <main>
        <Hero />
        <Divider />
        <Features />
        <Divider />
        <Integration />
        <Process />
        <Testimonials />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}