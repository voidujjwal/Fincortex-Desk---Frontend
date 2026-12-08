"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutGroup,
  motion,
  AnimatePresence,
  animate,
  useReducedMotion,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  STANCE_TEXT,
  decisionLabel,
  formatDate,
  formatPct,
  formatPrice,
  type LandingPayload,
  type SeriesPoint,
} from "@/lib/landing-data";
import { PriceChart } from "./price-chart";

const RANGES = [
  { key: "1M", days: 22 },
  { key: "3M", days: 64 },
  { key: "6M", days: 999 },
] as const;
type RangeKey = (typeof RANGES)[number]["key"];

const SPRING = { type: "spring", bounce: 0, duration: 0.35 } as const;

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Counts from the previous value to the new one instead of jumping. */
function Tween({
  value,
  format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce || from.current === value) {
      el.textContent = format(value);
      from.current = value;
      return;
    }
    const controls = animate(from.current, value, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (n) => (el.textContent = format(n)),
    });
    from.current = value;
    return () => controls.stop();
  }, [value, format, reduce]);
  return <span ref={ref}>{format(value)}</span>;
}

/** A 30-day line beside each ticker, drawn in one after another. */
function Spark({ points, index }: { points: SeriesPoint[]; index: number }) {
  const reduce = useReducedMotion();
  const pts = points.slice(-30);
  if (pts.length < 2) return null;
  const closes = pts.map((p) => p.close);
  const min = Math.min(...closes);
  const span = Math.max(...closes) - min || 1;
  const d = pts
    .map(
      (p, i) =>
        `${i ? "L" : "M"}${((i / (pts.length - 1)) * 48).toFixed(1)},${(2 + (1 - (p.close - min) / span) * 14).toFixed(1)}`,
    )
    .join(" ");
  const up = closes[closes.length - 1] >= closes[0];
  return (
    <svg viewBox="0 0 48 18" className="h-[18px] w-12 shrink-0" aria-hidden>
      <motion.path
        d={d}
        fill="none"
        stroke={up ? "hsl(var(--gain))" : "hsl(var(--loss))"}
        strokeWidth="1.25"
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          duration: 0.8,
          delay: 0.5 + index * 0.08,
          ease: [0.65, 0, 0.35, 1],
        }}
      />
    </svg>
  );
}

export function MarketConsoleSkeleton() {
  return (
    // Same frame as the loaded console (ticker strip on top on mobile, a
    // side column from md up, same height) so the cross-fade has no jump.
    <div
      className="grid h-[580px] grid-cols-1 grid-rows-[auto_1fr] overflow-hidden rounded-xl border border-border bg-card sm:h-[564px] md:h-[489px] md:grid-cols-[240px_1fr] md:grid-rows-1"
      aria-busy
    >
      <div className="flex gap-1 overflow-hidden border-b border-border p-2 md:flex-col md:gap-2 md:border-b-0 md:border-r md:p-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 min-w-[168px] shrink-0 animate-pulse rounded-md bg-muted md:min-w-0" />
        ))}
      </div>
      <div className="p-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-[300px] animate-pulse rounded bg-muted/60" />
      </div>
    </div>
  );
}

export function MarketConsoleOffline({
  onRetry,
  retrying = false,
}: {
  onRetry?: () => void;
  retrying?: boolean;
}) {
  const dev = process.env.NODE_ENV === "development";
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <WifiOff className="h-5 w-5 text-muted-foreground" />
      <p className="text-base font-medium text-foreground">
        Live market data didn&rsquo;t load
      </p>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        {dev
          ? "Prices and research runs load from the research backend. Start it on port 8000, or set NEXT_PUBLIC_API_ENDPOINT, then try again."
          : "Prices and the desk\u2019s latest calls couldn\u2019t be reached just now. Try again in a moment."}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-2 rounded-md border border-border px-3 py-1.5 text-sm text-foreground outline-none transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:opacity-60"
        >
          {retrying ? "Trying again\u2026" : "Try again"}
        </button>
      )}
    </div>
  );
}

/**
 * The hero's working surface: every ticker the desk has researched, its real
 * price history, and the desk's most recent call pinned on the date it was made.
 */
export function MarketConsole({
  data,
  selected,
  onSelect,
}: {
  data: LandingPayload;
  selected: string | null;
  onSelect: (ticker: string) => void;
}) {
  const quotes = data.quotes;
  const [range, setRange] = useState<RangeKey>("6M");
  const listRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Tilts up into place as it scrolls into view, like a screen being raised.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          rootRef.current,
          {
            rotateX: 10,
            scale: 0.96,
            transformPerspective: 1400,
            transformOrigin: "50% 100%",
          },
          {
            rotateX: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top bottom",
              end: "top 35%",
              scrub: 0.6,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );
  const ticker =
    selected && quotes.some((q) => q.ticker === selected)
      ? selected
      : quotes[0]?.ticker;
  const quote = quotes.find((q) => q.ticker === ticker);

  const full = useMemo(
    () =>
      ticker
        ? (data.series_by_ticker?.[ticker] ??
          (ticker === data.showcase?.ticker ? data.series : []))
        : [],
    [data, ticker],
  );
  const days = RANGES.find((r) => r.key === range)!.days;
  const series = useMemo(() => full.slice(-days), [full, days]);

  const call = useMemo(
    () => data.recent.find((r) => r.ticker === ticker) ?? null,
    [data.recent, ticker],
  );
  const sinceCall = useMemo(() => {
    if (!call?.completed_at || !full.length) return null;
    const t = call.completed_at.slice(0, 10);
    const at = full.find((p) => p.date >= t);
    if (!at) return null;
    const last = full[full.length - 1].close;
    return { price: at.close, pct: ((last - at.close) / at.close) * 100 };
  }, [call, full]);

  const fmtPrice = useMemo(
    () => (n: number) => formatPrice(n, ticker ?? ""),
    [ticker],
  );

  if (!quotes.length || !ticker) return <MarketConsoleOffline />;

  const onKey = (e: React.KeyboardEvent) => {
    const i = quotes.findIndex((q) => q.ticker === ticker);
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? i + 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? i - 1
          : null;
    if (next === null) return;
    e.preventDefault();
    const q = quotes[(next + quotes.length) % quotes.length];
    onSelect(q.ticker);
    listRef.current
      ?.querySelector<HTMLButtonElement>(`[data-ticker="${q.ticker}"]`)
      ?.focus();
  };

  return (
    <div
      ref={rootRef}
      className="grid grid-cols-1 overflow-hidden rounded-xl will-change-transform border border-border bg-card text-left shadow-[0_1px_0_hsl(var(--border)),0_24px_64px_-32px_hsl(var(--foreground)/0.25)] md:grid-cols-[240px_1fr]"
    >
      {/* ticker list */}
      <LayoutGroup id="console-tickers">
        <div
          ref={listRef}
          role="tablist"
          aria-label="Researched tickers"
          aria-orientation="vertical"
          onKeyDown={onKey}
          className="flex gap-1 overflow-x-auto border-b border-border p-2 md:flex-col md:overflow-visible md:border-b-0 md:border-r"
        >
          {quotes.map((q, qi) => {
            const on = q.ticker === ticker;
            const qSeries = data.series_by_ticker?.[q.ticker] ?? [];
            return (
              <button
                key={q.ticker}
                role="tab"
                data-ticker={q.ticker}
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onPointerDown={() => onSelect(q.ticker)}
                onClick={() => onSelect(q.ticker)}
                className="relative flex min-w-[168px] shrink-0 items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left outline-none transition-[transform] duration-100 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] md:min-w-0"
              >
                {on && (
                  <motion.span
                    layoutId="console-active"
                    transition={SPRING}
                    className="absolute inset-0 rounded-md bg-muted"
                  />
                )}
                <span className="relative">
                  <span className="block text-sm font-medium text-foreground">
                    {q.ticker}
                  </span>
                  <span className="block text-xs tabular-nums text-muted-foreground">
                    {formatPrice(q.price, q.ticker)}
                  </span>
                </span>
                <span className="relative flex flex-col items-end gap-1">
                  <Spark points={qSeries} index={qi} />
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      q.change_pct >= 0 ? "text-gain" : "text-loss",
                    )}
                  >
                    {formatPct(q.change_pct)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      {/* chart */}
      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={ticker}
                initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                transition={{ duration: 0.2 }}
                className="text-sm text-muted-foreground"
              >
                {ticker}
              </motion.p>
            </AnimatePresence>
            {quote && (
              <p className="mt-0.5 flex items-baseline gap-3">
                <span className="text-3xl font-medium tracking-tight tabular-nums text-foreground">
                  <Tween value={quote.price} format={fmtPrice} />
                </span>
                <span
                  className={cn(
                    "text-sm tabular-nums",
                    quote.change_pct >= 0 ? "text-gain" : "text-loss",
                  )}
                >
                  {formatPct(quote.change_pct)} last session
                </span>
              </p>
            )}
          </div>

          <LayoutGroup id="console-range">
            <div
              role="radiogroup"
              aria-label="Chart range"
              className="inline-flex rounded-md bg-muted p-0.5"
            >
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  role="radio"
                  aria-checked={range === r.key}
                  onClick={() => setRange(r.key)}
                  className={cn(
                    "relative rounded px-3 py-1 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    range === r.key
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {range === r.key && (
                    <motion.span
                      layoutId="range-active"
                      transition={SPRING}
                      className="absolute inset-0 rounded bg-card shadow-sm"
                    />
                  )}
                  <span className="relative">{r.key}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        {series.length > 1 ? (
          <PriceChart
            series={series}
            ticker={ticker}
            marker={
              call
                ? {
                    date: call.completed_at ?? "",
                    label: `${decisionLabel(call.decision)} call`,
                    stance: call.stance,
                  }
                : null
            }
            className="mt-6 h-[260px] sm:h-[300px]"
          />
        ) : (
          <div className="mt-6 grid h-[260px] place-items-center rounded-md bg-muted/50 text-sm text-muted-foreground">
            Price history is unavailable for {ticker}
          </div>
        )}

        <div className="mt-5 border-t border-border pt-4 text-sm">
          {call ? (
            <p className="text-muted-foreground">
              Latest desk call on {ticker}:{" "}
              <span className={cn("font-medium", STANCE_TEXT[call.stance])}>
                {decisionLabel(call.decision)}
              </span>
              {call.confidence != null && (
                <> at {Math.round(call.confidence)}% confidence</>
              )}
              , {formatDate(call.completed_at)}.
              {sinceCall && (
                <>
                  {" "}
                  Price since the call:{" "}
                  <span
                    className={cn(
                      "tabular-nums",
                      sinceCall.pct >= 0 ? "text-gain" : "text-loss",
                    )}
                  >
                    <Tween value={sinceCall.pct} format={formatPct} />
                  </span>
                  .
                </>
              )}
            </p>
          ) : (
            <p className="text-muted-foreground">
              The desk has not completed a run on {ticker} yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
