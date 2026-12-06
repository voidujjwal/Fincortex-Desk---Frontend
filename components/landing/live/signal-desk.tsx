'use client';

import { ArrowUpRight, Cpu } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Headline, Showcase } from '@/lib/landing-data';

/** Providers the research backend can route each agent to (see MODEL_CATALOG). */
const PROVIDERS = ['OpenAI', 'Anthropic', 'Google Gemini', 'xAI Grok', 'NVIDIA NIM', 'OpenRouter', 'Ollama, on your machine'];

const SENTIMENT: Record<string, string> = {
  Bullish: 'bg-gain/10 text-gain border-gain/25',
  Bearish: 'bg-loss/10 text-loss border-loss/25',
  Neutral: 'bg-white/[0.04] text-white/60 border-white/10',
};

function timeAgo(iso: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Real cached headlines with keyword sentiment, plus model choice per agent. */
export function SignalDesk({ news, run }: { news: Headline[]; run: Showcase | null }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
      <div className="rounded-2xl border border-white/[0.08] bg-stage-raised p-6" data-aos="fade-up">
        <h3 className="text-xl font-medium text-white">Headlines, scored as they land</h3>
        <p className="mt-2 text-sm text-white/55">
          The news analyst pulls stories for every ticker you follow and tags each one bullish, bearish or neutral.
        </p>
        {news.length ? (
          <ul className="mt-6 divide-y divide-white/[0.06]">
            {news.map((n, i) => (
              <li key={`${n.headline}-${i}`} data-aos="fade-up" data-aos-delay={i * 60}>
                <a
                  href={n.url ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 py-4"
                >
                  <span className="mt-0.5 w-14 shrink-0 font-mono text-xs text-white/50">{n.ticker}</span>
                  <span className="flex-1">
                    <span className="block text-[14.5px] leading-snug text-white/85 transition-colors group-hover:text-white">
                      {n.headline}
                    </span>
                    <span className="mt-1 block text-xs text-white/40">
                      {n.source} {timeAgo(n.published_at) && `, ${timeAgo(n.published_at)}`}
                    </span>
                  </span>
                  <span className={cn('shrink-0 rounded-full border px-2.5 py-0.5 text-[11px]', SENTIMENT[n.sentiment] ?? SENTIMENT.Neutral)}>
                    {n.sentiment}
                  </span>
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-white/30 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-sm text-white/45">No headlines cached yet. They refresh every four hours.</p>
        )}
      </div>

      <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-stage-raised p-6" data-aos="fade-up" data-aos-delay="120">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand-soft">
          <Cpu className="h-5 w-5" />
        </span>
        <h3 className="mt-5 text-xl font-medium text-white">Pick the model behind each agent</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/55">
          Run a fast model for the analysts and a stronger one for the final call, or keep everything local with Ollama.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {PROVIDERS.map((p) => (
            <li key={p} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[13px] text-white/75">
              {p}
            </li>
          ))}
        </ul>
        {run?.models.length ? (
          <p className="mt-auto pt-6 text-xs text-white/40">
            The {run.ticker} run above used <span className="font-mono text-white/70">{run.models.join(', ')}</span>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
