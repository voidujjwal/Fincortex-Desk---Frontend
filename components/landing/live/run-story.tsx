'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CandlestickChart, Landmark, MessageSquare, Newspaper, Scale, Swords, Target, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  STANCE_TEXT,
  decisionLabel,
  formatDate,
  formatRuntime,
  type Showcase,
} from '@/lib/landing-data';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const AGENT_ICON: Record<string, typeof CandlestickChart> = {
  technical: CandlestickChart,
  fundamental: Landmark,
  news: Newspaper,
  social: MessageSquare,
};

const STAGES = [
  { icon: Users, title: 'Analysts read the tape', body: 'Four analysts work through price action, filings, news and social chatter.' },
  { icon: Swords, title: 'Bull and bear debate', body: 'Two researchers argue opposite sides. A research manager judges the stronger case.' },
  { icon: Scale, title: 'Trader and risk team', body: 'The trader turns the winning case into a plan. Three risk analysts stress-test it.' },
  { icon: Target, title: 'One final call', body: 'A portfolio manager signs off with a call, a confidence score and a risk rating.' },
];

function usePinnable() {
  const [pinnable, setPinnable] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setPinnable(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return pinnable;
}

/**
 * Scroll-driven walkthrough of one real run. On desktop the section pins and
 * scrolling scrubs through the four stages; on small screens or with reduced
 * motion the stages simply stack.
 */
export function RunStory({ run }: { run: Showcase }) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const pinned = usePinnable();
  const [active, setActive] = useState(0);
  const n = STAGES.length;

  useGSAP(
    () => {
      if (!pinned) {
        setActive(0);
        return;
      }
      const panels = gsap.utils.toArray<HTMLElement>('[data-panel]');
      gsap.set(panels, { autoAlpha: 0, y: 40 });
      gsap.set(panels[0], { autoAlpha: 1, y: 0 });

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut', duration: 1 },
        scrollTrigger: {
          trigger: '[data-pin]',
          start: 'top top',
          end: `+=${n * 90}%`,
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
        },
      });
      trigger.current = tl.scrollTrigger ?? null;

      tl.fromTo('[data-rail]', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: n - 1 }, 0);

      for (let i = 1; i < n; i++) {
        const at = i - 1;
        tl.to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.45 }, at + 0.3);
        tl.to(panels[i], { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.55);
      }
      // debate meters fill as the debate panel arrives
      tl.from('[data-meter]', { scaleX: 0, transformOrigin: 'left center', stagger: 0.1, duration: 0.4 }, 0.8);
      // the verdict stamps in on the last stage
      tl.from('[data-stamp]', { scale: 1.6, autoAlpha: 0, rotate: -8, duration: 0.35, ease: 'back.out(2)' }, n - 2 + 0.75);
    },
    { scope: root, dependencies: [pinned, run], revertOnUpdate: true }
  );

  const jumpTo = (i: number) => {
    const st = trigger.current;
    if (!st) return;
    window.scrollTo({ top: st.start + ((st.end - st.start) * i) / (n - 1), behavior: 'smooth' });
  };

  // Values an agent did not state stay null and are left out, never shown as 0.
  const bull = run.bull.confidence;
  const bear = run.bear.confidence;
  const facts = [
    { label: 'Risk to reward', value: run.trader.risk_reward },
    { label: 'Horizon', value: run.trader.horizon },
    { label: 'Risk rating', value: run.risk_level ? decisionLabel(run.risk_level) : null },
  ].filter((d): d is { label: string; value: string } => !!d.value);

  const panels = [
    // 1 — analysts
    <div key="a" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {run.agents.map((a) => {
        const Icon = AGENT_ICON[a.key] ?? CandlestickChart;
        return (
          <article
            key={a.key}
            data-agent
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand/15 text-brand-soft">
                <Icon className="h-4 w-4" />
              </span>
              <p className="text-sm font-medium text-foreground">{a.label}</p>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">{a.excerpt}</p>
            <p className="mt-3 truncate text-[11px] text-muted-foreground/70">{a.model}</p>
          </article>
        );
      })}
    </div>,

    // 2 — debate
    <div key="d" className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {([
        { side: 'Bull', data: run.bull, conf: bull, tone: 'gain' },
        { side: 'Bear', data: run.bear, conf: bear, tone: 'loss' },
      ] as const).map(({ side, data, conf, tone }) => (
        <article
          key={side}
          className={cn(
            'rounded-xl border p-5',
            tone === 'gain' ? 'border-gain/20 bg-gain/[0.04]' : 'border-loss/20 bg-loss/[0.04]'
          )}
        >
          <div className="flex items-baseline justify-between">
            <p className={cn('text-lg font-medium', tone === 'gain' ? 'text-gain' : 'text-loss')}>
              {side} case
            </p>
            {conf != null && <p className="text-sm text-foreground/90">{Math.round(conf)}% conviction</p>}
          </div>
          {conf != null && (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <span
                data-meter
                className={cn('block h-full rounded-full', tone === 'gain' ? 'bg-gain' : 'bg-loss')}
                style={{ width: `${conf}%` }}
              />
            </div>
          )}
          {data.arguments.length > 0 && (
            <ul className="mt-4 space-y-2">
              {data.arguments.map((arg) => (
                <li key={arg} className="flex gap-2 text-sm text-foreground/90">
                  <span className={cn('mt-2 h-1 w-1 shrink-0 rounded-full', tone === 'gain' ? 'bg-gain' : 'bg-loss')} />
                  {arg}
                </li>
              ))}
            </ul>
          )}
          <p className={cn('text-[13px] leading-relaxed text-muted-foreground', (conf != null || data.arguments.length > 0) && 'mt-4 border-t border-border pt-4', conf == null && data.arguments.length === 0 && 'mt-3')}>
            {data.excerpt}
          </p>
        </article>
      ))}
      <p className="text-sm text-muted-foreground md:col-span-2">
        {run.winner ? (
          <>
            The research manager sided with the <span className="text-foreground">{run.winner}</span> case.
          </>
        ) : (
          'The research manager weighed both cases.'
        )}
      </p>
    </div>,

    // 3 — trader + risk
    <div key="t" className={cn('grid grid-cols-1 gap-4', facts.length > 0 && 'md:grid-cols-[1.4fr_1fr]')}>
      <article className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm font-medium text-foreground">Trader&apos;s reasoning</p>
        <p className="mt-3 text-[15px] leading-[1.75] text-foreground/90">{run.trader.reasoning}</p>
      </article>
      {facts.length > 0 && (
        <dl className="grid content-start gap-3">
          {facts.map((d) => (
            <div key={d.label} className="rounded-xl border border-border bg-card px-5 py-4">
              <dt className="text-xs text-muted-foreground/70">{d.label}</dt>
              <dd className="mt-1 text-xl text-foreground">{d.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>,

    // 4 — verdict
    <div key="v" className="flex flex-col items-start gap-6 rounded-2xl border border-border bg-card p-8 md:flex-row md:items-center md:gap-10">
      <div data-stamp className={cn('rounded-2xl border-2 px-8 py-5 text-center', run.stance === 'bullish' ? 'border-gain' : run.stance === 'bearish' ? 'border-loss' : 'border-chart-3')}>
        <p className={cn('text-5xl font-medium tracking-tight md:text-6xl', STANCE_TEXT[run.stance])}>
          {decisionLabel(run.decision)}
        </p>
        {run.confidence != null && (
          <p className="mt-1 text-sm text-foreground/90">{Math.round(run.confidence)}% confidence</p>
        )}
      </div>
      <div className="space-y-2 text-sm text-muted-foreground">
        <p>
          <span className="text-foreground">{run.ticker}</span> on {formatDate(run.completed_at)}
        </p>
        <p>Run time {formatRuntime(run.runtime_s)}</p>
        <p>{run.risk_level ? `${decisionLabel(run.risk_level)} risk` : 'Risk not rated'}</p>
        <p className="max-w-xs pt-2 text-xs text-muted-foreground/70">Research output, not investment advice.</p>
      </div>
    </div>,
  ];

  return (
    <div ref={root}>
      <div data-pin className={cn(pinned && 'flex h-screen items-center')}>
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-10 px-6 lg:grid-cols-[300px_1fr] lg:gap-16">
          {/* stage rail */}
          <ol className={cn('relative hidden lg:block', !pinned && 'lg:hidden')}>
            <span className="absolute bottom-4 left-[15px] top-4 w-px bg-border" />
            <span data-rail className="absolute bottom-4 left-[15px] top-4 w-px origin-top bg-brand" />
            {STAGES.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-current={active === i ? 'step' : undefined}
                  className="group relative flex w-full gap-4 py-4 text-left"
                >
                  <span
                    className={cn(
                      'relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-300',
                      i <= active ? 'border-brand bg-brand text-foreground' : 'border-border bg-background text-muted-foreground/70'
                    )}
                  >
                    <s.icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className={cn('block text-[15px] font-medium transition-colors', i === active ? 'text-foreground' : 'text-muted-foreground/70 group-hover:text-foreground/90')}>
                      {s.title}
                    </span>
                    <span className={cn('mt-1 block text-[13px] leading-relaxed transition-colors', i === active ? 'text-muted-foreground' : 'text-muted-foreground/70')}>
                      {s.body}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {/* panels */}
          <div className={cn(pinned ? 'relative min-h-[520px]' : 'space-y-16')}>
            {panels.map((p, i) => (
              <section
                key={STAGES[i].title}
                data-panel
                aria-label={STAGES[i].title}
                className={cn(pinned && 'absolute inset-0 flex flex-col justify-center')}
              >
                <div className={cn('mb-5 flex items-center gap-3', pinned && 'hidden')}>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-foreground">
                    {(() => {
                      const Icon = STAGES[i].icon;
                      return <Icon className="h-4 w-4" />;
                    })()}
                  </span>
                  <div>
                    <h3 className="text-lg font-medium text-foreground">{STAGES[i].title}</h3>
                    <p className="text-sm text-muted-foreground">{STAGES[i].body}</p>
                  </div>
                </div>
                {p}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
