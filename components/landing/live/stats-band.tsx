'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/utils';
import { formatDate, type LandingStats, type Stance } from '@/lib/landing-data';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STANCE_ORDER: { key: Stance; label: string; bar: string; text: string }[] = [
  { key: 'bullish', label: 'Bullish calls', bar: 'bg-gain', text: 'text-gain' },
  { key: 'neutral', label: 'Hold', bar: 'bg-chart-3', text: 'text-chart-3' },
  { key: 'bearish', label: 'Bearish calls', bar: 'bg-loss', text: 'text-loss' },
];

/**
 * Real aggregate numbers. Each figure counts up once, and the verdict-mix
 * bar grows to its true proportions, when the band scrolls into view.
 */
export function StatsBand({ stats }: { stats: LandingStats }) {
  const root = useRef<HTMLDivElement>(null);
  const avgMin = stats.avg_runtime_s ? stats.avg_runtime_s / 60 : 0;

  const figures = [
    { value: stats.completed, label: 'Completed research runs', suffix: '', decimals: 0 },
    { value: stats.tickers, label: `Tickers across ${stats.markets} markets`, suffix: '', decimals: 0 },
    { value: avgMin, label: 'Average minutes per run', suffix: '', decimals: 1 },
    { value: stats.avg_confidence ?? 0, label: 'Average verdict confidence', suffix: '%', decimals: 0 },
  ];
  const total = Object.values(stats.stances).reduce((a, b) => a + b, 0) || 1;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const target = Number(el.dataset.count);
          const decimals = Number(el.dataset.decimals ?? 0);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 1.6,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            onUpdate: () => {
              el.textContent = obj.v.toFixed(decimals);
            },
          });
        });
        gsap.from('[data-mix]', {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.2,
          ease: 'power3.inOut',
          stagger: 0.15,
          scrollTrigger: { trigger: '[data-mix-row]', start: 'top 85%', once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [stats] }
  );

  return (
    <div ref={root} className="mx-auto max-w-[1100px]">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.06] lg:grid-cols-4">
        {figures.map((f) => (
          <div key={f.label} className="bg-stage px-6 py-8">
            <dd className="font-mono text-4xl tracking-tight text-white md:text-5xl">
              <span data-count={f.value} data-decimals={f.decimals}>
                {f.value.toFixed(f.decimals)}
              </span>
              {f.suffix}
            </dd>
            <dt className="mt-3 text-sm text-white/55">{f.label}</dt>
          </div>
        ))}
      </dl>

      <div data-mix-row className="mt-8">
        <div className="flex h-3 gap-1 overflow-hidden rounded-full">
          {STANCE_ORDER.map((s) =>
            stats.stances[s.key] ? (
              <span
                key={s.key}
                data-mix
                className={cn('h-full rounded-full', s.bar)}
                style={{ width: `${(stats.stances[s.key] / total) * 100}%` }}
              />
            ) : null
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          {STANCE_ORDER.map((s) => (
            <span key={s.key} className="flex items-center gap-2 text-white/60">
              <span className={cn('h-2 w-2 rounded-full', s.bar)} />
              {s.label}
              <span className={cn('font-mono', s.text)}>{stats.stances[s.key]}</span>
            </span>
          ))}
          <span className="text-white/35 sm:ml-auto">Last run finished {formatDate(stats.last_completed_at)}</span>
        </div>
      </div>
    </div>
  );
}
