'use client';

import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Marquee } from '@/components/landing/marquee';
import { formatPct, formatPrice, type Quote } from '@/lib/landing-data';

/** Live quotes for every ticker the desk has researched. */
export function QuoteTape({ quotes }: { quotes: Quote[] }) {
  if (!quotes.length) return null;
  return (
    <Marquee duration={Math.max(18, quotes.length * 5)} className="[mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className="flex items-center gap-3 pr-3">
        {quotes.map((q) => {
          const up = q.change_pct >= 0;
          const Arrow = up ? ArrowUpRight : ArrowDownRight;
          return (
            <span
              key={q.ticker}
              className="flex shrink-0 items-center gap-3 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm"
            >
              <span className="font-medium text-white">{q.ticker}</span>
              <span className="font-mono text-white/60">{formatPrice(q.price, q.ticker)}</span>
              <span className={cn('flex items-center gap-0.5 font-mono text-xs', up ? 'text-gain' : 'text-loss')}>
                <Arrow className="h-3.5 w-3.5" />
                {formatPct(q.change_pct)}
              </span>
            </span>
          );
        })}
      </div>
    </Marquee>
  );
}
