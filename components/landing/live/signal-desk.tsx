'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Headline, Showcase } from '@/lib/landing-data';

/** Providers the research backend can route each agent to (see MODEL_CATALOG). */
const PROVIDERS = ['OpenAI', 'Anthropic', 'Google Gemini', 'xAI Grok', 'NVIDIA NIM', 'OpenRouter', 'Ollama on your machine'];

const SENTIMENT: Record<string, string> = {
  Bullish: 'text-gain',
  Bearish: 'text-loss',
  Neutral: 'text-muted-foreground',
};

const SPRING = { type: 'spring', bounce: 0, duration: 0.35 } as const;

function shortDate(iso: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Real cached headlines with keyword sentiment, filterable by ticker, plus model choice per agent. */
export function SignalDesk({ news, run }: { news: Headline[]; run: Showcase | null }) {
  const tickers = useMemo(() => Array.from(new Set(news.map((n) => n.ticker))), [news]);
  const [only, setOnly] = useState<string | null>(null);
  const shown = only ? news.filter((n) => n.ticker === only) : news;

  return (
    <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h3 className="text-lg font-medium text-foreground">Headlines the news analyst read</h3>
          {tickers.length > 1 && (
            <LayoutGroup id="news-filter">
              <div role="tablist" aria-label="Filter headlines by ticker" className="flex flex-wrap gap-1">
                {[null, ...tickers].map((t) => {
                  const on = only === t;
                  return (
                    <button
                      key={t ?? 'all'}
                      role="tab"
                      aria-selected={on}
                      onClick={() => setOnly(t)}
                      className={cn(
                        'relative rounded px-2.5 py-1 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                        on ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {on && <motion.span layoutId="news-pill" transition={SPRING} className="absolute inset-0 rounded bg-muted" />}
                      <span className="relative">{t ?? 'All'}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          )}
        </div>

        {news.length ? (
          <ul className="mt-6 border-t border-border">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((n) => (
                <motion.li
                  key={`${n.ticker}-${n.headline}`}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ layout: SPRING, opacity: { duration: 0.15 } }}
                  className="border-b border-border"
                >
                  <a
                    href={n.url ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid grid-cols-[56px_1fr_auto] items-start gap-4 rounded-sm py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="pt-0.5 text-xs font-medium text-muted-foreground">{n.ticker}</span>
                    <span className="min-w-0">
                      <span className="block text-[15px] leading-snug text-foreground/90 transition-colors group-hover:text-foreground">
                        {n.headline}
                      </span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {[n.source, shortDate(n.published_at)].filter(Boolean).join(', ')}
                        <span className={cn('ml-2', SENTIMENT[n.sentiment] ?? SENTIMENT.Neutral)}>{n.sentiment}</span>
                      </span>
                    </span>
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </a>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">No headlines cached yet. They refresh every four hours.</p>
        )}
      </div>

      <div>
        <h3 className="text-lg font-medium text-foreground">Pick the model behind each agent, on Pro</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          Free runs choose between two free models, NVIDIA Nemotron 3.5 Super and Nemotron 3.5 Lightning. Pro lets you run a fast model for the analysts and a stronger one for the final call, or keep every agent local with Ollama.
        </p>
        <ul className="mt-6 border-t border-border">
          {PROVIDERS.map((p) => (
            <li key={p} className="border-b border-border py-3 text-[15px] text-foreground/90">
              {p}
            </li>
          ))}
        </ul>
        {run?.models.length ? (
          <p className="mt-6 text-sm text-muted-foreground">
            The {run.ticker} run on this page used {run.models.join(', ')}.
          </p>
        ) : null}
      </div>
    </div>
  );
}
