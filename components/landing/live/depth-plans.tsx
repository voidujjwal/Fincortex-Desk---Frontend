'use client';

import { useRef, useState } from 'react';
import { LayoutGroup, motion, useInView, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Mirrors research_depth in the API: rounds of bull/bear debate and of risk debate. */
const DEPTHS = [
  { key: 'shallow', name: 'Shallow', rounds: 1, note: 'One exchange each. The fastest read, a few minutes per run.', pro: false },
  { key: 'medium', name: 'Medium', rounds: 2, note: 'Each side answers the other once more before anyone decides.', pro: true },
  { key: 'deep', name: 'Deep', rounds: 3, note: 'Three full rounds of debate and of risk review. The slowest, most argued run.', pro: true },
] as const;

const PLANS = [
  {
    name: 'Free',
    points: [
      '4 research runs a day',
      'Shallow depth',
      'Two free models: NVIDIA Nemotron 3.5 Super and Lightning',
      'Full report, debate and history for every run',
    ],
  },
  {
    name: 'Pro',
    points: [
      'No daily run limit',
      'Shallow, medium and deep research',
      'A different model per agent, across OpenAI, Anthropic, Google, xAI, NVIDIA and OpenRouter',
      'Everything in Free',
    ],
  },
];

function DebateTrack({ rounds, play }: { rounds: number; play: boolean }) {
  const reduce = useReducedMotion();
  const turns = Array.from({ length: rounds * 2 }, (_, i) => (i % 2 === 0 ? 'bull' : 'bear'));
  return (
    <div className="flex items-center gap-1.5" aria-label={`${rounds} round${rounds > 1 ? 's' : ''} of debate`}>
      {turns.map((side, i) => (
        <motion.span
          key={`${rounds}-${i}`}
          className={cn('h-6 flex-1 rounded-[5px]', side === 'bull' ? 'bg-gain/70' : 'bg-loss/70')}
          initial={reduce ? false : { scaleY: 0.2, opacity: 0 }}
          animate={play ? { scaleY: 1, opacity: 1 } : {}}
          transition={{ delay: reduce ? 0 : 0.12 * i, type: 'spring', bounce: 0.25, duration: 0.45 }}
        />
      ))}
      {Array.from({ length: 6 - rounds * 2 }).map((_, i) => (
        <span key={`e-${i}`} className="h-6 flex-1 rounded-[5px] border border-dashed border-border" />
      ))}
    </div>
  );
}

export function DepthPlans() {
  const [depth, setDepth] = useState<(typeof DEPTHS)[number]['key']>('medium');
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const d = DEPTHS.find((x) => x.key === depth)!;

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
      <div ref={ref}>
        <h3 className="text-lg font-medium text-foreground">How hard the desk argues</h3>
        <p className="mt-2 max-w-[460px] text-[15px] leading-[1.7] text-muted-foreground">
          Research depth sets how many rounds the bull and bear researchers, and then the risk analysts, go back and
          forth before a decision.
        </p>
        <LayoutGroup id="depth">
          <div role="tablist" aria-label="Research depth" className="mt-6 inline-flex rounded-md bg-muted p-0.5">
            {DEPTHS.map((x) => (
              <button
                key={x.key}
                role="tab"
                aria-selected={depth === x.key}
                onClick={() => setDepth(x.key)}
                className={cn(
                  'relative rounded px-4 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                  depth === x.key ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {depth === x.key && (
                  <motion.span layoutId="depth-pill" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} className="absolute inset-0 rounded bg-card shadow-sm" />
                )}
                <span className="relative">{x.name}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <div className="mt-6 rounded-xl border border-border bg-card p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-foreground">
              {d.rounds} round{d.rounds > 1 ? 's' : ''} of debate
            </p>
            <p className="text-xs text-muted-foreground">{d.pro ? 'Pro' : 'Free and Pro'}</p>
          </div>
          <div className="mt-4">
            <DebateTrack rounds={d.rounds} play={inView} />
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span className="text-gain">Bull</span>
            <span className="text-loss">Bear</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{d.note}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PLANS.map((p, i) => (
          <div
            key={p.name}
            data-aos="fade-up"
            data-aos-delay={i * 100}
            className={cn('rounded-xl border p-6', i === 1 ? 'border-brand/40 bg-brand/[0.05]' : 'border-border bg-card')}
          >
            <p className="font-display text-[28px] leading-none text-foreground">{p.name}</p>
            <ul className="mt-6 space-y-3">
              {p.points.map((pt) => (
                <li key={pt} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
                  <Check className={cn('mt-0.5 h-4 w-4 shrink-0', i === 1 ? 'text-brand-soft' : 'text-muted-foreground')} />
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
