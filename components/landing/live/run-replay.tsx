'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  Briefcase,
  CandlestickChart,
  Gavel,
  Landmark,
  MessagesSquare,
  Newspaper,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { STANCE_TEXT, decisionLabel, formatDate, type Showcase } from '@/lib/landing-data';

const EASE = [0.23, 1, 0.32, 1] as const;

/* ------------------------------------------------------------------ */
/*  The run, as a desk conversation in the order it happened            */
/* ------------------------------------------------------------------ */

type Speaker = {
  id: string;
  name: string;
  icon: LucideIcon;
  /** Key in Showcase.timings. */
  timing: string;
};

const SPEAKERS: Speaker[] = [
  { id: 'technical', name: 'Market analyst', icon: CandlestickChart, timing: 'technical' },
  { id: 'social', name: 'Social analyst', icon: MessagesSquare, timing: 'social' },
  { id: 'news', name: 'News analyst', icon: Newspaper, timing: 'news' },
  { id: 'fundamental', name: 'Fundamentals analyst', icon: Landmark, timing: 'fundamental' },
  { id: 'bull', name: 'Bull researcher', icon: TrendingUp, timing: 'bull' },
  { id: 'bear', name: 'Bear researcher', icon: TrendingDown, timing: 'bear' },
  { id: 'judge', name: 'Research manager', icon: Gavel, timing: 'judge' },
  { id: 'trader', name: 'Trader', icon: ArrowLeftRight, timing: 'trader' },
  { id: 'risk', name: 'Risk team', icon: ShieldAlert, timing: 'risk' },
  { id: 'pm', name: 'Portfolio manager', icon: Briefcase, timing: 'portfolio_manager' },
];
const BY_ID = Object.fromEntries(SPEAKERS.map((s) => [s.id, s]));

type Message =
  | { kind: 'say'; speaker: string; text: string; model?: string; side?: 'bull' | 'bear'; meta?: string[] }
  | { kind: 'note'; speaker: string; text: string }
  | { kind: 'verdict'; speaker: 'pm' };

function buildMessages(run: Showcase): Message[] {
  const out: Message[] = [];
  for (const a of run.agents) {
    if (BY_ID[a.key] && a.excerpt) out.push({ kind: 'say', speaker: a.key, text: a.excerpt, model: a.model });
  }
  const sideMeta = (s: Showcase['bull']) => [
    ...(s.confidence != null ? [`${Math.round(s.confidence)}% conviction`] : []),
    ...s.arguments.slice(0, 3),
  ];
  out.push({ kind: 'say', speaker: 'bull', side: 'bull', text: run.bull.excerpt, meta: sideMeta(run.bull) });
  out.push({ kind: 'say', speaker: 'bear', side: 'bear', text: run.bear.excerpt, meta: sideMeta(run.bear) });
  if (run.judge?.excerpt) {
    out.push({ kind: 'say', speaker: 'judge', text: run.judge.excerpt });
  } else if (run.winner) {
    out.push({ kind: 'note', speaker: 'judge', text: `The research manager sided with the ${run.winner}.` });
  }
  if (run.trader.reasoning) {
    const meta = [
      ...(run.trader.risk_reward ? [`Risk to reward ${run.trader.risk_reward}`] : []),
      ...(run.trader.horizon ? [`Horizon ${run.trader.horizon}`] : []),
    ];
    out.push({ kind: 'say', speaker: 'trader', text: run.trader.reasoning, meta });
  }
  // The three risk analysts' own words are not stored, so say what happened rather than invent it.
  out.push({ kind: 'note', speaker: 'risk', text: 'The aggressive, neutral and conservative analysts debated the trader’s plan.' });
  if (run.portfolio_manager?.excerpt) out.push({ kind: 'say', speaker: 'pm', text: run.portfolio_manager.excerpt });
  out.push({ kind: 'verdict', speaker: 'pm' });
  return out;
}

/** Elapsed seconds at the end of each speaker's turn, when the run recorded timings. */
function useClock(run: Showcase) {
  return useMemo(() => {
    const t = run.timings;
    if (!t) return null;
    let sum = 0;
    const at: Record<string, number> = {};
    for (const s of SPEAKERS) {
      const v = t[s.timing];
      if (typeof v === 'number') {
        sum += v;
        at[s.id] = sum;
      }
    }
    return Object.keys(at).length ? at : null;
  }, [run.timings]);
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Where the debate marker rests, 0 = all bear, 1 = all bull. */
function debateLean(run: Showcase) {
  const b = run.bull.confidence;
  const r = run.bear.confidence;
  if (b != null && r != null && b + r > 0) return b / (b + r);
  if (run.winner === 'bull') return 0.72;
  if (run.winner === 'bear') return 0.28;
  return 0.5;
}

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */

function Avatar({ speaker, tone }: { speaker: Speaker; tone?: 'bull' | 'bear' }) {
  const Icon = speaker.icon;
  return (
    <span
      className={cn(
        'grid h-8 w-8 shrink-0 place-items-center rounded-full border',
        tone === 'bull' ? 'border-gain/30 bg-gain/10 text-gain' : tone === 'bear' ? 'border-loss/30 bg-loss/10 text-loss' : 'border-border bg-card text-muted-foreground',
      )}
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

function Typing() {
  return (
    <span className="flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}

/**
 * One line of the transcript. It reveals once as it scrolls into view: a
 * moment of "typing", then the words. The words are laid out from the start
 * (only hidden), so nothing below them moves.
 */
function Line({
  msg,
  run,
  at,
  index,
}: {
  msg: Message;
  run: Showcase;
  at: number | undefined;
  index: number;
}) {
  const reduce = !!useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  const shown = useInView(ref, { once: true, margin: '0px 0px -18% 0px' });
  const [typed, setTyped] = useState(reduce);

  useEffect(() => {
    if (!shown || typed) return;
    const t = setTimeout(() => setTyped(true), 520);
    return () => clearTimeout(t);
  }, [shown, typed]);

  const speaker = BY_ID[msg.speaker];
  const side = msg.kind === 'say' ? msg.side : undefined;
  const right = side === 'bull';

  if (msg.kind === 'verdict') {
    return (
      <li ref={ref} data-line={index} data-speaker="pm" className="pt-4">
        <Verdict run={run} show={reduce || shown} />
      </li>
    );
  }

  if (msg.kind === 'note') {
    return (
      <li ref={ref} data-line={index} data-speaker={msg.speaker} className="flex items-center gap-3 py-1">
        <span className="h-px flex-1 bg-border" />
        <motion.span
          initial={reduce ? false : { opacity: 0 }}
          animate={shown ? { opacity: 1 } : undefined}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-2 text-center text-[13px] text-muted-foreground"
        >
          <speaker.icon className="h-3.5 w-3.5 shrink-0" />
          {msg.text}
          {at != null && <span className="tabular-nums text-muted-foreground/70">{clock(at)}</span>}
        </motion.span>
        <span className="h-px flex-1 bg-border" />
      </li>
    );
  }

  return (
    <li
      ref={ref}
      data-line={index}
      data-speaker={msg.speaker}
      className={cn('flex items-start gap-3', right && 'flex-row-reverse')}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        animate={shown ? { opacity: 1, scale: 1 } : undefined}
        transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
      >
        <Avatar speaker={speaker} tone={side} />
      </motion.div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={shown ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.4, ease: EASE }}
        className={cn('min-w-0 max-w-[620px] flex-1', right && 'flex flex-col items-end')}
      >
        <div className={cn('flex items-baseline gap-2 text-xs', right && 'flex-row-reverse')}>
          <span className={cn('font-medium', side === 'bull' ? 'text-gain' : side === 'bear' ? 'text-loss' : 'text-foreground')}>
            {speaker.name}
          </span>
          {msg.model && <span className="truncate text-muted-foreground">{msg.model}</span>}
          {at != null && <span className="tabular-nums text-muted-foreground/70">{clock(at)}</span>}
        </div>
        <div
          className={cn(
            'relative mt-1.5 rounded-2xl border px-4 py-3',
            right ? 'rounded-tr-sm border-gain/25 bg-gain/[0.06]' : side === 'bear' ? 'rounded-tl-sm border-loss/25 bg-loss/[0.06]' : 'rounded-tl-sm border-border bg-card',
          )}
        >
          <motion.div
            initial={false}
            animate={{ opacity: typed ? 1 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-[14px] leading-[1.7] text-foreground/90">{msg.text}</p>
            {msg.meta && msg.meta.length > 0 && (
              <ul className={cn('mt-3 flex flex-wrap gap-1.5', right && 'justify-end')}>
                {msg.meta.map((m) => (
                  <li key={m} className="rounded-full border border-border bg-background/50 px-2.5 py-0.5 text-[11.5px] text-muted-foreground">
                    {m}
                  </li>
                ))}
              </ul>
            )}
            {msg.speaker === 'judge' && run.winner && (
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                Ruling: sided with the{' '}
                <span className={run.winner === 'bull' ? 'text-gain' : run.winner === 'bear' ? 'text-loss' : 'text-foreground'}>
                  {run.winner}
                </span>
              </p>
            )}
          </motion.div>
          <AnimatePresence>
            {shown && !typed && (
              <motion.span
                key="typing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={cn('absolute top-4', right ? 'right-4' : 'left-4')}
              >
                <Typing />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </li>
  );
}

function Verdict({ run, show }: { run: Showcase; show: boolean }) {
  const reduce = !!useReducedMotion();
  return (
    <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-muted-foreground">The call on {run.ticker}</p>
          <motion.p
            initial={reduce ? false : { opacity: 0, scale: 1.25, rotate: -6 }}
            animate={show ? { opacity: 1, scale: 1, rotate: -2 } : undefined}
            transition={{ type: 'spring', bounce: 0.25, duration: 0.55, delay: 0.15 }}
            className={cn(
              'mt-2 inline-block rounded-lg border-2 px-4 py-1 font-display text-5xl tracking-tight sm:text-6xl',
              STANCE_TEXT[run.stance],
              run.stance === 'bullish' ? 'border-gain/50' : run.stance === 'bearish' ? 'border-loss/50' : 'border-chart-3/50',
            )}
          >
            {decisionLabel(run.decision)}
          </motion.p>
        </div>
        <dl className="grid grid-cols-3 gap-6 text-sm">
          <div>
            <dt className="text-muted-foreground">Confidence</dt>
            <dd className="mt-1 tabular-nums text-foreground">{run.confidence != null ? `${Math.round(run.confidence)}%` : 'Not given'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Risk</dt>
            <dd className="mt-1 text-foreground">{run.risk_level ? decisionLabel(run.risk_level) : 'Not rated'}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Finished</dt>
            <dd className="mt-1 text-foreground">{formatDate(run.completed_at)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/** Sticky side panel on wide screens: who is talking, the debate, the call. */
function Monitor({
  run,
  speaking,
  reached,
  clockAt,
}: {
  run: Showcase;
  speaking: string;
  reached: Set<string>;
  clockAt: Record<string, number> | null;
}) {
  const reduce = !!useReducedMotion();
  const present = new Set(buildMessages(run).map((m) => m.speaker));
  const roster = SPEAKERS.filter((s) => present.has(s.id));
  const final = debateLean(run);
  const lean = reached.has('judge') ? final : reached.has('bear') ? 0.42 : reached.has('bull') ? 0.6 : 0.5;
  const elapsed = clockAt?.[speaking];

  return (
    <div className="sticky top-24 space-y-4">
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-baseline justify-between">
          <p className="text-sm text-foreground">{run.ticker} desk</p>
          {elapsed != null && <p className="text-xs tabular-nums text-muted-foreground">{clock(elapsed)} elapsed</p>}
        </div>
        <ol className="relative mt-3 space-y-0.5">
          {roster.map((s) => {
            const on = s.id === speaking;
            const done = reached.has(s.id) && !on;
            return (
              <li key={s.id} className="relative flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px]">
                {on && (
                  <motion.span
                    layoutId="replay-speaking"
                    transition={{ type: 'spring', bounce: 0, duration: reduce ? 0 : 0.35 }}
                    className="absolute inset-0 rounded-md bg-foreground/[0.07]"
                  />
                )}
                <s.icon className={cn('relative h-3.5 w-3.5 shrink-0', on ? 'text-foreground' : 'text-muted-foreground')} />
                <span className={cn('relative flex-1', on ? 'text-foreground' : done ? 'text-foreground/70' : 'text-muted-foreground/60')}>{s.name}</span>
                {on && !reduce && (
                  <span className="relative flex gap-0.5" aria-hidden>
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-0.5 rounded-full bg-brand"
                        animate={{ height: [3, 10, 3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12 }}
                      />
                    ))}
                  </span>
                )}
                {done && <span className="relative h-1.5 w-1.5 rounded-full bg-muted-foreground/50" aria-hidden />}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex justify-between text-xs">
          <span className="text-loss">Bear</span>
          <span className="text-muted-foreground">The debate</span>
          <span className="text-gain">Bull</span>
        </div>
        <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-loss/25">
          <motion.div
            className="absolute inset-y-0 right-0 bg-gain/60"
            initial={false}
            animate={{ width: `${lean * 100}%` }}
            transition={{ type: 'spring', bounce: 0.15, duration: reduce ? 0 : 0.8 }}
          />
          <span className="absolute inset-y-0 left-1/2 w-px bg-background/80" />
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {!reached.has('bull')
            ? 'Starts once the analysts are done.'
            : !reached.has('judge')
              ? 'Bull and bear are arguing.'
              : run.winner
                ? `The research manager sided with the ${run.winner}.`
                : 'The research manager ruled.'}
          {reached.has('judge') && run.bull.confidence != null && run.bear.confidence != null && (
            <> Conviction {Math.round(run.bull.confidence)}% to {Math.round(run.bear.confidence)}%.</>
          )}
        </p>
      </div>

      <div className="relative h-[92px] overflow-hidden rounded-xl border border-border bg-card p-4">
        <AnimatePresence mode="wait" initial={false}>
          {reached.has('verdict') ? (
            <motion.div
              key="call"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.2, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
            >
              <p className="text-xs text-muted-foreground">Final call</p>
              <p className={cn('mt-1 font-display text-3xl tracking-tight', STANCE_TEXT[run.stance])}>{decisionLabel(run.decision)}</p>
            </motion.div>
          ) : (
            <motion.div key="wait" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <p className="text-xs text-muted-foreground">Final call</p>
              <p className="mt-2 text-sm text-muted-foreground/70">Waiting on the portfolio manager.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  The section                                                        */
/* ------------------------------------------------------------------ */

/**
 * The latest complete run as the desk's own conversation, top to bottom in
 * run order. Lines reveal as you scroll; on wide screens a side panel tracks
 * who is speaking, how the debate leans and, at the end, the call.
 */
export function RunReplay({ run }: { run: Showcase }) {
  const messages = useMemo(() => buildMessages(run), [run]);
  const clockAt = useClock(run);
  const list = useRef<HTMLOListElement>(null);
  const [band, setBand] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  // The line crossing the upper middle of the screen is the one being "spoken".
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setBand(Number((e.target as HTMLElement).dataset.line));
        }
      },
      { rootMargin: '-30% 0px -45% 0px' },
    );
    el.querySelectorAll('[data-line]').forEach((n) => io.observe(n));
    // The call sits at the very end, below that band while the panel is still
    // on screen, so it lands as soon as it is mostly visible.
    const last = el.querySelector<HTMLElement>('[data-line]:last-child');
    const end = new IntersectionObserver(
      ([e]) => setAtEnd(e.isIntersecting),
      { threshold: 0.6 },
    );
    if (last) end.observe(last);
    return () => {
      io.disconnect();
      end.disconnect();
    };
  }, [messages]);

  const current = atEnd ? messages.length - 1 : band;
  const speaking = messages[current]?.speaker ?? messages[0].speaker;
  const reached = useMemo(() => {
    const s = new Set<string>();
    messages.slice(0, current + 1).forEach((m) => s.add(m.kind === 'verdict' ? 'verdict' : m.speaker));
    return s;
  }, [messages, current]);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_280px] lg:gap-14">
      <ol ref={list} className="space-y-7" aria-label={`The ${run.ticker} run, in order`}>
        {messages.map((m, i) => (
          <Line
            key={i}
            msg={m}
            run={run}
            index={i}
            at={m.kind === 'verdict' ? undefined : clockAt?.[m.speaker]}
          />
        ))}
      </ol>
      <aside className="hidden lg:block" aria-hidden>
        <Monitor run={run} speaking={speaking} reached={reached} clockAt={clockAt} />
      </aside>
    </div>
  );
}
