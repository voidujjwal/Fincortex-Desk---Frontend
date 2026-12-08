"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatPrice, type SeriesPoint, type Stance } from "@/lib/landing-data";

const W = 800;
const H = 260;
const PAD_Y = 16;

export interface ChartMarker {
  date: string;
  label: string;
  stance: Stance;
}

const MARK_TONE: Record<Stance, string> = {
  bullish: "hsl(var(--gain))",
  bearish: "hsl(var(--loss))",
  neutral: "hsl(var(--chart-3))",
};

/**
 * Close-price line for one ticker. Redraws when the series changes, tracks the
 * pointer 1:1 with a crosshair, and can pin the desk's call on the date it was made.
 */
export function PriceChart({
  series,
  ticker,
  marker,
  className,
}: {
  series: SeriesPoint[];
  ticker: string;
  marker?: ChartMarker | null;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  // The call marker, the since-call band and the last-close dot arrive once
  // the line has finished drawing, so the eye follows the line first.
  const [drawn, setDrawn] = useState(false);
  const drawKey = `${ticker}-${series[0]?.date}-${series.length}`;
  useEffect(() => setDrawn(!!reduce), [drawKey, reduce]);

  const geo = useMemo(() => {
    const closes = series.map((p) => p.close);
    const min = Math.min(...closes);
    const max = Math.max(...closes);
    const span = max - min || 1;
    const pts = series.map((p, i) => ({
      x: (i / Math.max(series.length - 1, 1)) * W,
      y: PAD_Y + (1 - (p.close - min) / span) * (H - PAD_Y * 2),
    }));
    const d = pts
      .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    let markIdx = -1;
    if (marker) {
      const t = marker.date.slice(0, 10);
      markIdx = series.findIndex((p) => p.date >= t);
    }
    return {
      d,
      area: `${d} L${W},${H} L0,${H} Z`,
      pts,
      min,
      max,
      up: closes[closes.length - 1] >= closes[0],
      markIdx,
    };
  }, [series, marker]);

  if (series.length < 2) return null;

  const tone = geo.up ? "hsl(var(--gain))" : "hsl(var(--loss))";
  const active = hover !== null ? series[hover] : null;
  const activePt = hover !== null ? geo.pts[hover] : null;
  const markPt = geo.markIdx >= 0 ? geo.pts[geo.markIdx] : null;
  const markClose = geo.markIdx >= 0 ? series[geo.markIdx].close : null;
  const lastPt = geo.pts[geo.pts.length - 1];
  const key = drawKey;
  const vsCall =
    active && markClose != null && hover! >= geo.markIdx
      ? ((active.close - markClose) / markClose) * 100
      : null;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const ratio = Math.min(Math.max((e.clientX - box.left) / box.width, 0), 1);
    setHover(Math.round(ratio * (series.length - 1)));
  };

  const shortDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  return (
    <div className={cn("relative flex flex-col", className)}>
      <div className="relative min-h-0 flex-1">
        <svg
          ref={ref}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="h-full w-full cursor-crosshair touch-none"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`${ticker} daily closes, ${series.length} trading days`}
        >
          <defs>
            <linearGradient id={`fill-${key}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={tone} stopOpacity="0.16" />
              <stop offset="100%" stopColor={tone} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1="0"
              x2={W}
              y1={H * f}
              y2={H * f}
              stroke="hsl(var(--border))"
              strokeDasharray="2 6"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {markPt && marker && (
            <motion.rect
              key={`band-${key}`}
              x={markPt.x}
              y={0}
              height={H}
              fill={MARK_TONE[marker.stance]}
              fillOpacity={0.06}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: drawn ? W - markPt.x : 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          <motion.path
            key={`a-${key}`}
            d={geo.area}
            fill={`url(#fill-${key})`}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          />
          <motion.path
            key={`l-${key}`}
            d={geo.d}
            fill="none"
            stroke={tone}
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
            onAnimationComplete={() => setDrawn(true)}
          />
          {markPt && marker && (
            <line
              x1={markPt.x}
              x2={markPt.x}
              y1="0"
              y2={H}
              stroke={MARK_TONE[marker.stance]}
              strokeOpacity="0.55"
              vectorEffect="non-scaling-stroke"
            />
          )}
          {activePt && (
            <line
              x1={activePt.x}
              x2={activePt.x}
              y1="0"
              y2={H}
              stroke="hsl(var(--foreground))"
              strokeOpacity="0.3"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* dots live in HTML so they stay round under preserveAspectRatio="none" */}
        {markPt && marker && (
          <div
            className="pointer-events-none absolute"
            style={{
              left: `${(markPt.x / W) * 100}%`,
              top: `${(markPt.y / H) * 100}%`,
            }}
          >
            {drawn && !reduce && (
              <span
                className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full opacity-60 [animation-duration:2.2s]"
                style={{ background: MARK_TONE[marker.stance] }}
              />
            )}
            <motion.span
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-background"
              style={{ background: MARK_TONE[marker.stance] }}
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: drawn ? 1 : 0 }}
              transition={{ type: "spring", bounce: 0.5, duration: 0.5 }}
            />
            <span
              className={cn(
                "absolute -top-9",
                markPt.x > W * 0.75 ? "-translate-x-full" : "-translate-x-1/2",
              )}
            >
              <motion.span
                className="block origin-bottom whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground shadow-sm"
                initial={reduce ? false : { opacity: 0, y: 6, scale: 0.9 }}
                animate={
                  drawn
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 6, scale: 0.9 }
                }
                transition={{
                  type: "spring",
                  bounce: 0.35,
                  duration: 0.45,
                  delay: 0.1,
                }}
              >
                {marker.label}
              </motion.span>
            </span>
          </div>
        )}
        {drawn && (
          <div
            className="pointer-events-none absolute"
            style={{
              left: `${(lastPt.x / W) * 100}%`,
              top: `${(lastPt.y / H) * 100}%`,
            }}
          >
            {!reduce && (
              <span
                className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full opacity-50"
                style={{ background: tone }}
              />
            )}
            <span
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background"
              style={{ background: tone }}
            />
          </div>
        )}
        {active && activePt && (
          <>
            <span
              className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-background"
              style={{
                left: `${(activePt.x / W) * 100}%`,
                top: `${(activePt.y / H) * 100}%`,
                background: tone,
              }}
            />
            <div
              className="pointer-events-none absolute bottom-2 rounded-md border border-border bg-popover/95 px-2.5 py-1.5 text-[11px] text-muted-foreground shadow-sm backdrop-blur"
              style={{
                left: `${(activePt.x / W) * 100}%`,
                transform: `translateX(${activePt.x > W * 0.7 ? "calc(-100% - 10px)" : "10px"})`,
              }}
            >
              <span className="block text-[13px] font-medium tabular-nums text-foreground">
                {formatPrice(active.close, ticker)}
              </span>
              {shortDate(active.date)}
              {vsCall != null && (
                <span
                  className={cn(
                    "mt-0.5 block tabular-nums",
                    vsCall >= 0 ? "text-gain" : "text-loss",
                  )}
                >
                  {vsCall >= 0 ? "+" : ""}
                  {vsCall.toFixed(1)}% since the call
                </span>
              )}
            </div>
          </>
        )}
      </div>
      <div className="mt-2 flex justify-between text-[11px] tabular-nums text-muted-foreground">
        <span>{shortDate(series[0].date)}</span>
        <span>
          Range {formatPrice(geo.min, ticker)} to {formatPrice(geo.max, ticker)}
        </span>
        <span>{shortDate(series[series.length - 1].date)}</span>
      </div>
    </div>
  );
}
