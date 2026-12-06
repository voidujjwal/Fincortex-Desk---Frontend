"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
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

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FIELDS = {
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};
const FIELD = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
};

function Connector({ lit, flowing }: { lit: boolean; flowing: boolean }) {
  return (
    <div
      aria-hidden
      className="relative hidden w-8 shrink-0 self-center lg:block xl:w-12"
    >
      <div data-conn-base className="h-px w-full origin-left bg-border" />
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
          <motion.div
            className="contents"
            initial={reduce ? false : "hidden"}
            animate="show"
            variants={FIELDS}
          >
            <motion.div variants={FIELD}>
              <p className="text-xs text-muted-foreground">
                {active.stageName}
              </p>
              <p className="mt-1 text-lg font-medium text-foreground">
                {active.name}
              </p>
            </motion.div>
            <motion.div variants={FIELD}>
              <p className="text-xs text-muted-foreground">Reads</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                {active.reads}
              </p>
            </motion.div>
            <motion.div variants={FIELD}>
              <p className="text-xs text-muted-foreground">Hands on</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                {active.hands}
              </p>
            </motion.div>
            <motion.div variants={FIELD}>
              <p className="text-xs text-muted-foreground">Runs on</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                {active.model}
              </p>
            </motion.div>
          </motion.div>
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
  const listRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Phones: a rail fills as you scroll, each stage lights as you reach it,
      // and roles slide in as they arrive.
      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            "[data-rail-fill]",
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: listRef.current,
                start: "top 65%",
                end: "bottom 65%",
                scrub: 0.4,
              },
            },
          );
          gsap.utils.toArray<HTMLElement>("[data-stage]").forEach((stage) => {
            const dot = stage.querySelector("[data-stage-dot]");
            if (!dot) return;
            // Stays lit once reached; dims only when scrolling back above it.
            ScrollTrigger.create({
              trigger: stage,
              start: "top 65%",
              onEnter: () => dot.classList.add("is-lit"),
              onLeaveBack: () => dot.classList.remove("is-lit"),
            });
          });
          gsap.set("[data-role]", { opacity: 0, x: -16 });
          ScrollTrigger.batch("[data-role]", {
            start: "top 92%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                x: 0,
                stagger: 0.07,
                duration: 0.5,
                ease: "power3.out",
                clearProps: "transform",
              }),
          });
        },
      );
      // Wide screens: the stages and connectors build left to right once.
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: listRef.current,
              start: "top 75%",
              once: true,
            },
            defaults: { ease: "power3.out" },
          });
          tl.from("[data-stage]", {
            opacity: 0,
            y: 24,
            duration: 0.6,
            stagger: 0.12,
          })
            .from(
              "[data-conn-base]",
              { scaleX: 0, duration: 0.4, stagger: 0.12 },
              0.25,
            )
            .from(
              "[data-role]",
              {
                opacity: 0,
                y: 10,
                duration: 0.4,
                stagger: 0.03,
                clearProps: "transform",
              },
              0.15,
            );
        },
      );
      // Live data above this section loads after first paint and moves it;
      // re-measure the triggers once the page height settles.
      let t: ReturnType<typeof setTimeout> | undefined;
      const ro = new ResizeObserver(() => {
        clearTimeout(t);
        t = setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      ro.observe(document.body);
      return () => {
        clearTimeout(t);
        ro.disconnect();
        mm.revert();
      };
    },
    { scope: ref },
  );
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
        <div
          ref={listRef}
          className="relative flex flex-col gap-8 max-lg:pl-8 lg:flex-row lg:items-stretch lg:gap-0"
        >
          <div
            aria-hidden
            className="absolute bottom-2 left-[9px] top-2 w-px bg-border lg:hidden"
          >
            <div data-rail-fill className="h-full w-full origin-top bg-brand" />
          </div>
          {STAGES.map((stage, si) => (
            <div key={stage.name} className="contents">
              {si > 0 && (
                <Connector
                  lit={active.stage >= si}
                  flowing={active.stage === si && !reduce}
                />
              )}
              <div data-stage className="relative min-w-0 flex-1">
                <span
                  data-stage-dot
                  aria-hidden
                  className="absolute -left-[28px] top-[5px] h-2.5 w-2.5 rounded-full border border-border bg-background transition-[background-color,border-color,box-shadow] duration-300 lg:hidden [&.is-lit]:border-brand [&.is-lit]:bg-brand [&.is-lit]:shadow-[0_0_0_4px_hsl(var(--brand)/0.2)]"
                />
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
                        data-role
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
                          <motion.span
                            className="grid place-items-center"
                            animate={
                              on && !reduce
                                ? { scale: [1, 1.3, 1], rotate: [0, -10, 0] }
                                : { scale: 1, rotate: 0 }
                            }
                            transition={{
                              duration: 0.45,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </motion.span>
                        </span>
                        <span className="relative text-[13px] font-medium leading-snug text-foreground lg:truncate">
                          {role.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <AnimatePresence
                  initial={false}
                  onExitComplete={() => ScrollTrigger.refresh()}
                >
                  {active.stage === si && (
                    <motion.div
                      key="inline-detail"
                      className="overflow-hidden lg:hidden"
                      initial={
                        reduce ? { opacity: 0 } : { height: 0, opacity: 0 }
                      }
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                      onAnimationComplete={() => ScrollTrigger.refresh()}
                    >
                      <Detail
                        active={active}
                        reduce={!!reduce}
                        showBar={false}
                        index={index}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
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
