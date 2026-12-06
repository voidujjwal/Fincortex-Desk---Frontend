'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from 'framer-motion';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

type Line = { text: string; field?: string; value?: string };

const EXAMPLES: { key: string; label: string; lines: Line[]; fields: { field: string; value: string | null }[] }[] = [
  {
    key: 'stated',
    label: 'Agent states it',
    lines: [
      { text: 'Data-centre revenue grew for the sixth straight quarter, and guidance was raised again.' },
      { text: 'The bear’s valuation worry ignores how fast earnings are catching up with the price.' },
      { text: 'CONVICTION: 72%', field: 'Conviction', value: '72%' },
      { text: 'KEY ARGUMENTS:', field: 'Key arguments', value: '3 listed' },
      { text: '- Revenue growth is accelerating, not fading' },
      { text: '- Margins held up through the last two quarters' },
      { text: '- Supply constraints are easing' },
    ],
    fields: [
      { field: 'Conviction', value: '72%' },
      { field: 'Key arguments', value: '3 listed' },
    ],
  },
  {
    key: 'missing',
    label: 'Agent leaves it out',
    lines: [
      { text: 'Data-centre revenue grew for the sixth straight quarter, and guidance was raised again.' },
      { text: 'The bear’s valuation worry ignores how fast earnings are catching up with the price.' },
      { text: 'Overall I remain constructive on the name over the coming quarters.' },
    ],
    fields: [
      { field: 'Conviction', value: null },
      { field: 'Key arguments', value: null },
    ],
  },
];

const RULES = [
  {
    title: 'Only what an agent wrote',
    body: 'Scores, arguments, risk/reward and horizon are read from labelled lines the agents are asked to write. If a line is missing, the value shows as not stated. Nothing is filled in.',
  },
  {
    title: 'The model that actually ran',
    body: 'Each agent runs on the model picked for it, and the run records which model each role used, even when providers are mixed.',
  },
  {
    title: 'Every call stays on the record',
    body: 'Completed runs are listed as they finished, including the ones that aged badly. Results are written by the server, never by the browser.',
  },
];

/** How a stated value travels from an agent’s text into the record, shown both ways. */
function ParserDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [ex, setEx] = useState(0);
  const [shown, setShown] = useState(0);
  const [pinned, setPinned] = useState(false);
  const example = EXAMPLES[ex];

  // Reveal the agent's lines one at a time, then hold and switch examples.
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setShown(example.lines.length);
      return;
    }
    if (shown < example.lines.length) {
      const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 300 : 520);
      return () => clearTimeout(t);
    }
    if (pinned) return;
    const t = setTimeout(() => {
      setEx((i) => (i + 1) % EXAMPLES.length);
      setShown(0);
    }, 3200);
    return () => clearTimeout(t);
  }, [inView, shown, example.lines.length, reduce, pinned]);

  const done = shown >= example.lines.length;
  const extracted = new Set(example.lines.slice(0, shown).filter((l) => l.field).map((l) => l.field));

  return (
    <div ref={ref} className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
        <p className="text-sm text-muted-foreground">Example bull researcher output</p>
        <LayoutGroup id="parser-tabs">
          <div role="tablist" aria-label="Choose an example" className="flex rounded-md bg-muted p-0.5">
            {EXAMPLES.map((e, i) => (
              <button
                key={e.key}
                role="tab"
                aria-selected={ex === i}
                onClick={() => {
                  setPinned(true);
                  setEx(i);
                  setShown(0);
                }}
                className={cn(
                  'relative rounded px-2.5 py-1 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                  ex === i ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {ex === i && (
                  <motion.span layoutId="parser-pill" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} className="absolute inset-0 rounded bg-card shadow-sm" />
                )}
                <span className="relative">{e.label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr]">
        <div className="min-h-[248px] space-y-1.5 px-5 py-5 text-[13.5px] leading-relaxed">
          <AnimatePresence initial={false}>
            {example.lines.slice(0, shown).map((l, i) => (
              <motion.p
                key={`${example.key}-${i}`}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'rounded px-1.5 -mx-1.5 transition-colors duration-500',
                  l.field ? 'bg-brand/15 font-medium text-foreground' : 'text-muted-foreground'
                )}
              >
                {l.text}
              </motion.p>
            ))}
          </AnimatePresence>
          {!done && !reduce && (
            <motion.span
              aria-hidden
              className="inline-block h-3.5 w-1.5 translate-y-0.5 bg-foreground/60"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
          )}
        </div>

        <div className="border-t border-border px-5 py-5 md:border-l md:border-t-0">
          <p className="text-xs text-muted-foreground">What the record stores</p>
          <ul className="mt-3 space-y-2">
            {example.fields.map((f) => {
              const has = f.value != null && extracted.has(f.field);
              const settled = has || (done && f.value == null);
              return (
                <li key={f.field} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
                  <span className="text-sm text-foreground/90">{f.field}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    {settled ? (
                      <motion.span
                        key={has ? 'v' : 'n'}
                        initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                        className={cn('inline-flex items-center gap-1.5 text-sm', has ? 'text-gain' : 'text-muted-foreground')}
                      >
                        {has ? <Check className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                        {has ? f.value : 'Not stated'}
                      </motion.span>
                    ) : (
                      <motion.span key="w" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-2 w-10 rounded-full bg-muted" />
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            {example.key === 'stated'
              ? 'Values come only from the labelled lines.'
              : 'No labelled line, so no number. The page says so instead of guessing.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function RecordMethod() {
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <ul className="space-y-8">
        {RULES.map((r, i) => (
          <li key={r.title} data-aos="fade-up" data-aos-delay={i * 80} className="border-t border-border pt-5">
            <h3 className="text-lg font-medium text-foreground">{r.title}</h3>
            <p className="mt-2 text-[15px] leading-[1.7] text-muted-foreground">{r.body}</p>
          </li>
        ))}
      </ul>
      <div data-aos="fade-up">
        <ParserDemo />
      </div>
    </div>
  );
}
