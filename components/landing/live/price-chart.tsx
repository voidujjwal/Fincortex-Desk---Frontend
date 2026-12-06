'use client';

import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { formatPrice, type SeriesPoint } from '@/lib/landing-data';

const W = 600;
const H = 220;
const PAD_Y = 14;

/**
 * Real close-price series as an area chart. The line draws itself in on
 * mount; pointer hover shows the date and close under a crosshair.
 */
export function PriceChart({
  series,
  ticker,
  className,
}: {
  series: SeriesPoint[];
  ticker: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const { line, area, points, up } = useMemo(() => {
    const closes = series.map((p) => p.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const span = max - min || 1;
    const pts = series.map((p, i) => ({
      x: (i / Math.max(series.length - 1, 1)) * W,
      y: PAD_Y + (1 - (p.close - min) / span) * (H - PAD_Y * 2),
    }));
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    return {
      line: d,
      area: `${d} L${W},${H} L0,${H} Z`,
      points: pts,
      up: closes[closes.length - 1] >= closes[0],
    };
  }, [series]);

  if (series.length < 2) return null;

  const tone = up ? 'hsl(var(--gain))' : 'hsl(var(--loss))';
  const active = hover !== null ? series[hover] : null;
  const activePt = hover !== null ? points[hover] : null;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const ratio = Math.min(Math.max((e.clientX - box.left) / box.width, 0), 1);
    setHover(Math.round(ratio * (series.length - 1)));
  };

  return (
    <div className={cn('relative', className)}>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="h-full w-full touch-none"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`${ticker} closing prices, last ${series.length} trading days`}
      >
        <defs>
          <linearGradient id={`fill-${ticker}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={tone} stopOpacity="0.28" />
            <stop offset="100%" stopColor={tone} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="white" strokeOpacity="0.05" />
        ))}
        <motion.path
          d={area}
          fill={`url(#fill-${ticker})`}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.9 }}
        />
        <motion.path
          d={line}
          fill="none"
          stroke={tone}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1], delay: 0.5 }}
        />
        {activePt && (
          <>
            <line
              x1={activePt.x}
              x2={activePt.x}
              y1="0"
              y2={H}
              stroke="white"
              strokeOpacity="0.25"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={activePt.x} cy={activePt.y} r="4" fill={tone} vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {active && activePt && (
        <div
          className="pointer-events-none absolute top-1 rounded-md border border-white/10 bg-stage/90 px-2.5 py-1.5 text-[11px] text-white/80 backdrop-blur"
          style={{
            left: `${(activePt.x / W) * 100}%`,
            transform: `translateX(${activePt.x > W * 0.7 ? '-105%' : '8px'})`,
          }}
        >
          <span className="block font-mono text-white">{formatPrice(active.close, ticker)}</span>
          {new Date(active.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>
      )}
    </div>
  );
}
