"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowLeftRight,
  Briefcase,
  CandlestickChart,
  Flame,
  Gavel,
  Landmark,
  MessagesSquare,
  Newspaper,
  Scale,
  Shield,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Role = {
  id: string;
  name: string;
  icon: LucideIcon;
  reads: string;
  hands: string;
  model: string;
};

type Stage = { name: string; roles: Role[] };

/** The graph the backend runs (tradingagents/graph/setup.py), in order. */
const STAGES: Stage[] = [
  {
    name: "Analysts",
    roles: [
      {
        id: "market",
        name: "Market analyst",
        icon: CandlestickChart,
        reads:
          "Daily price history and technical indicators such as moving averages, MACD, RSI and Bollinger bands.",
        hands: "A market report on trend, momentum and the levels that matter.",
        model: "Your pick for the technical analyst",
      },
      {
        id: "social",
        name: "Social analyst",
        icon: MessagesSquare,
        reads:
          "Recent company coverage, read for tone and what people are saying.",
        hands: "A sentiment report: how the crowd feels and why.",
        model: "Your pick for the social analyst",
      },
      {
        id: "news",
        name: "News analyst",
        icon: Newspaper,
        reads: "Company news, global macro headlines and insider transactions.",
        hands: "A news report on events that could move the stock.",
        model: "Your pick for the news analyst",
      },
      {
        id: "fundamentals",
        name: "Fundamentals analyst",
        icon: Landmark,
        reads:
          "Company fundamentals, balance sheet, cash flow and income statement.",
        hands: "A fundamentals report on the health and value of the business.",
        model: "Your pick for the fundamentals analyst",
      },
    ],
  },
  {
    name: "Research",
    roles: [
      {
        id: "bull",
        name: "Bull researcher",
        icon: TrendingUp,
        reads: "All four reports and the bear’s latest argument.",
        hands:
          "The case for owning it, ending with a stated conviction and its key arguments.",
        model: "Your pick for the bull researcher",
      },
      {
        id: "bear",
        name: "Bear researcher",
        icon: TrendingDown,
        reads: "All four reports and the bull’s latest argument.",
        hands:
          "The case against it, ending with a stated conviction and its key arguments.",
        model: "Your pick for the bear researcher",
      },
      {
        id: "judge",
        name: "Research manager",
        icon: Gavel,
        reads: "The full bull and bear debate.",
        hands: "An investment plan and which side won the debate.",
        model: "Your deep-thinking model",
      },
    ],
  },
  {
    name: "Trading",
    roles: [
      {
        id: "trader",
        name: "Trader",
        icon: ArrowLeftRight,
        reads: "The research manager’s plan and the four reports.",
        hands:
          "A trade proposal with confidence, risk to reward and time horizon.",
        model: "Your pick for the trader",
      },
    ],
  },
  {
    name: "Risk",
    roles: [
      {
        id: "aggressive",
        name: "Aggressive analyst",
        icon: Flame,
        reads: "The trader’s proposal and the other two risk views.",
        hands: "The argument for taking more of the upside.",
        model: "Your quick-thinking model",
      },
      {
        id: "neutral",
        name: "Neutral analyst",
        icon: Scale,
        reads: "The trader’s proposal and the other two risk views.",
        hands: "A balanced view of what the plan risks and gains.",
        model: "Your quick-thinking model",
      },
      {
        id: "conservative",
        name: "Conservative analyst",
        icon: Shield,
        reads: "The trader’s proposal and the other two risk views.",
        hands: "The argument for protecting capital first.",
        model: "Your quick-thinking model",
      },
    ],
  },
  {
    name: "Decision",
    roles: [
      {
        id: "pm",
        name: "Portfolio manager",
        icon: Briefcase,
        reads: "The whole risk debate and the trader’s plan.",
        hands: "The final rating, from Buy to Sell, and a risk level.",
        model: "Your pick for the risk manager",
      },
    ],
  },
];

const ORDER = STAGES.flatMap((s, si) =>
  s.roles.map((r) => ({ ...r, stage: si, stageName: s.name })),
);
const SPRING = { type: "spring", bounce: 0, duration: 0.4 } as const;
const STEP_MS = 2600;

function Connector({ lit, flowing }: { lit: boolean; flowing: boolean }) {
  return (
    <div
      aria-hidden
      className="relative hidden w-8 shrink-0 self-center lg:block xl:w-12"
    >
      <div className="h-px w-full bg-border" />
      <motion.div
        className="absolute inset-y-0 left-0 h-px w-full origin-left bg-brand"
        initial={false}
        animate={{ scaleX: lit ? 1 : 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      />
      {flowing && (
        <motion.span
          className="absolute -top-[3px] left-0 h-[7px] w-[7px] rounded-full bg-brand shadow-[0_0_10px_hsl(var(--brand))]"
          initial={{ left: "0%", opacity: 0 }}
          animate={{ left: ["0%", "100%"], opacity: [0, 1, 0] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}

type Active = (typeof ORDER)[number];

function Detail({
  active,
  reduce,
  showBar,
  index,
}: {
  active: Active;
  reduce: boolean;
  showBar: boolean;
  index: number;
}) {
  return (
    <div
      className="mt-8 overflow-hidden rounded-xl border border-border bg-card max-lg:mt-3"
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active.id}
          initial={
            reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(4px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={
            reduce ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(4px)" }
          }
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[0.8fr_1fr_1fr_0.9fr] md:gap-8"
        >
          <div>
            <p className="text-xs text-muted-foreground">{active.stageName}</p>
            <p className="mt-1 text-lg font-medium text-foreground">
              {active.name}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Reads</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/90">
              {active.reads}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Hands on</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/90">
              {active.hands}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Runs on</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground/90">
              {active.model}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="h-0.5 bg-muted">
        {showBar && (
          <motion.div
            key={`bar-${index}`}
            className="h-full origin-left bg-brand/70"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: STEP_MS / 1000, ease: "linear" }}
          />
        )}
      </div>
    </div>
  );
}

/**
 * The twelve roles a run passes through. It walks the graph on its own while
 * on screen; pick any role to stop and read what it does.
 */
export function DeskMap() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [pinned, setPinned] = useState(false);
  const active = ORDER[index];

  useEffect(() => {
    if (!inView || pinned || reduce) return;
    // On narrow screens the details sit inside the list, so walking on its
    // own would shift the page under the reader. Walk only on wide screens.
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % ORDER.length),
      STEP_MS,
    );
    return () => clearInterval(t);
  }, [inView, pinned, reduce]);

  const pick = (id: string) => {
    setPinned(true);
    setIndex(ORDER.findIndex((r) => r.id === id));
  };

  return (
    <div ref={ref}>
      <LayoutGroup id="desk-map">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-stretch lg:gap-0">
          {STAGES.map((stage, si) => (
            <div key={stage.name} className="contents">
              {si > 0 && (
                <Connector
                  lit={active.stage >= si}
                  flowing={active.stage === si && !reduce}
                />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "mb-3 text-sm transition-colors duration-300",
                    active.stage === si
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {stage.name}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  {stage.roles.map((role) => {
                    const on = role.id === active.id;
                    const done =
                      ORDER.findIndex((r) => r.id === role.id) < index;
                    const Icon = role.icon;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => pick(role.id)}
                        aria-pressed={on}
                        className={cn(
                          "group relative flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left outline-none transition-[border-color,transform] duration-200 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                          on
                            ? "border-brand/60"
                            : "border-border hover:border-foreground/30",
                        )}
                      >
                        {on && (
                          <motion.span
                            layoutId="desk-active"
                            transition={SPRING}
                            className="absolute inset-0 rounded-lg bg-brand/10"
                          />
                        )}
                        <span
                          className={cn(
                            "relative grid h-7 w-7 shrink-0 place-items-center rounded-md transition-colors duration-300",
                            on
                              ? "bg-brand text-background"
                              : done
                                ? "bg-brand/15 text-brand-soft"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="relative text-[13px] font-medium leading-snug text-foreground lg:truncate">
                          {role.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {active.stage === si && (
                  <div className="lg:hidden">
                    <Detail
                      active={active}
                      reduce={!!reduce}
                      showBar={false}
                      index={index}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </LayoutGroup>

      <div className="hidden lg:block">
        <Detail
          active={active}
          reduce={!!reduce}
          showBar={!pinned && inView && !reduce}
          index={index}
        />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        <span className="lg:hidden">Pick any role to read what it does.</span>
        <span className="hidden lg:inline">
          {pinned ? (
            <button
              type="button"
              onClick={() => setPinned(false)}
              className="underline-offset-4 hover:text-foreground hover:underline"
            >
              Resume the walkthrough
            </button>
          ) : (
            "Walking through a run. Pick any role to stop and read it."
          )}
        </span>
      </p>
    </div>
  );
}
