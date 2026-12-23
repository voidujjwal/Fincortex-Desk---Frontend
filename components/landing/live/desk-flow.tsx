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
  Check,
  Gavel,
  Landmark,
  MessagesSquare,
  Newspaper,
  Pause,
  Play,
  Scale,
  Shield,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
  ChevronsUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { decisionLabel, type Stance } from "@/lib/landing-data";

/* ------------------------------------------------------------------ */
/*  The desk, as the backend runs it (tradingagents/graph/setup.py)     */
/* ------------------------------------------------------------------ */

type Role = {
  id: string;
  name: string;
  short: string;
  icon: LucideIcon;
  reads: string;
  hands: string;
  model: string;
};

type Stage = {
  key: "analysts" | "research" | "trading" | "risk" | "decision";
  name: string;
  what: string;
  handsOn: string;
  roles: Role[];
};

const STAGES: Stage[] = [
  {
    key: "analysts",
    name: "Analysts",
    what: "Four analysts research the stock one after another, each from a different angle.",
    handsOn: "Four reports",
    roles: [
      {
        id: "market",
        name: "Market analyst",
        short: "Market",
        icon: CandlestickChart,
        reads: "Daily price history and indicators such as moving averages, MACD, RSI and Bollinger bands.",
        hands: "A market report on trend, momentum and the levels that matter.",
        model: "Your pick for the technical analyst",
      },
      {
        id: "social",
        name: "Social analyst",
        short: "Social",
        icon: MessagesSquare,
        reads: "Recent company coverage, read for tone and what people are saying.",
        hands: "A sentiment report: how the crowd feels and why.",
        model: "Your pick for the social analyst",
      },
      {
        id: "news",
        name: "News analyst",
        short: "News",
        icon: Newspaper,
        reads: "Company news, global macro headlines and insider transactions.",
        hands: "A news report on events that could move the stock.",
        model: "Your pick for the news analyst",
      },
      {
        id: "fundamentals",
        name: "Fundamentals analyst",
        short: "Fundamentals",
        icon: Landmark,
        reads: "Company fundamentals, balance sheet, cash flow and income statement.",
        hands: "A fundamentals report on the health and value of the business.",
        model: "Your pick for the fundamentals analyst",
      },
    ],
  },
  {
    key: "research",
    name: "Research",
    what: "A bull and a bear argue over the reports for one to three rounds, set by research depth. The research manager rules on the stronger case.",
    handsOn: "An investment plan",
    roles: [
      {
        id: "bull",
        name: "Bull researcher",
        short: "Bull",
        icon: TrendingUp,
        reads: "All four reports and the bear’s latest argument.",
        hands: "The case for owning it, with a stated conviction and its key arguments.",
        model: "Your pick for the bull researcher",
      },
      {
        id: "bear",
        name: "Bear researcher",
        short: "Bear",
        icon: TrendingDown,
        reads: "All four reports and the bull’s latest argument.",
        hands: "The case against it, with a stated conviction and its key arguments.",
        model: "Your pick for the bear researcher",
      },
      {
        id: "judge",
        name: "Research manager",
        short: "Research manager",
        icon: Gavel,
        reads: "The full bull and bear debate.",
        hands: "An investment plan and which side won the debate.",
        model: "Your deep-thinking model",
      },
    ],
  },
  {
    key: "trading",
    name: "Trading",
    what: "The trader turns the plan into a concrete trade: what to do, with what confidence and over what horizon.",
    handsOn: "A trade proposal",
    roles: [
      {
        id: "trader",
        name: "Trader",
        short: "Trader",
        icon: ArrowLeftRight,
        reads: "The research manager’s plan and the four reports.",
        hands: "A trade proposal with confidence, risk to reward and time horizon.",
        model: "Your pick for the trader",
      },
    ],
  },
  {
    key: "risk",
    name: "Risk",
    what: "Three risk analysts argue over the proposal, each from a different appetite for risk, for one to three rounds.",
    handsOn: "The risk debate",
    roles: [
      {
        id: "aggressive",
        name: "Aggressive analyst",
        short: "Aggressive",
        icon: ChevronsUp,
        reads: "The trader’s proposal and the other two risk views.",
        hands: "The argument for taking more of the upside.",
        model: "Your quick-thinking model",
      },
      {
        id: "neutral",
        name: "Neutral analyst",
        short: "Neutral",
        icon: Scale,
        reads: "The trader’s proposal and the other two risk views.",
        hands: "A balanced view of what the plan risks and gains.",
        model: "Your quick-thinking model",
      },
      {
        id: "conservative",
        name: "Conservative analyst",
        short: "Conservative",
        icon: Shield,
        reads: "The trader’s proposal and the other two risk views.",
        hands: "The argument for protecting capital first.",
        model: "Your quick-thinking model",
      },
    ],
  },
  {
    key: "decision",
    name: "Decision",
    what: "The portfolio manager weighs the risk debate against the plan and makes the call, with a risk level.",
    handsOn: "The call",
    roles: [
      {
        id: "pm",
        name: "Portfolio manager",
        short: "Portfolio manager",
        icon: Briefcase,
        reads: "The whole risk debate and the trader’s plan.",
        hands: "The final rating, from Sell to Buy, and a risk level.",
        model: "Your pick for the risk manager",
      },
    ],
  },
];

const RATINGS = ["SELL", "UNDERWEIGHT", "HOLD", "OVERWEIGHT", "BUY"] as const;
const STEP_MS = 4200;
const EASE = [0.23, 1, 0.32, 1] as const;
const SPRING = { type: "spring", bounce: 0, duration: 0.4 } as const;

type RoleWithStage = Role & { stage: number };
const ROLES: RoleWithStage[] = STAGES.flatMap((s, i) => s.roles.map((r) => ({ ...r, stage: i })));

export type DeskCall = { ticker: string; decision: string; stance: Stance } | null;

/* ------------------------------------------------------------------ */
/*  Stage pictures: each plays when its stage is active                */
/* ------------------------------------------------------------------ */

function AnalystsPicture({ play, still }: { play: boolean; still: boolean }) {
  // Reports fill in run order; the four bars mirror the four role chips.
  return (
    <div className="space-y-1.5" aria-hidden>
      {STAGES[0].roles.map((r, i) => (
        <div key={r.id} className="flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div
              key={play ? `p-${i}` : `s-${i}`}
              className="h-full origin-left rounded-full bg-brand/70"
              initial={still ? false : { scaleX: play ? 0 : 1 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, delay: play ? 0.15 + i * 0.75 : 0, ease: EASE }}
            />
          </div>
          <motion.span
            key={play ? `c-${i}` : `cs-${i}`}
            initial={still ? false : { opacity: play ? 0 : 1, scale: play ? 0.6 : 1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: play ? 0.85 + i * 0.75 : 0, duration: 0.2 }}
            className="text-brand-soft"
          >
            <Check className="h-3.5 w-3.5" />
          </motion.span>
        </div>
      ))}
    </div>
  );
}

function ResearchPicture({ play, still }: { play: boolean; still: boolean }) {
  // The ball crosses the floor: bull, bear, bull, bear. Then the gavel.
  return (
    <div aria-hidden>
      <div className="flex items-center gap-2 text-[11px]">
        <span className="text-gain">Bull</span>
        <div className="relative h-4 flex-1">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-border" />
          <motion.span
            key={play ? "ball" : "ball-still"}
            className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/80"
            initial={{ left: "0%" }}
            animate={play && !still ? { left: ["0%", "100%", "0%", "100%", "50%"] } : { left: "50%" }}
            transition={play && !still ? { duration: 2.4, ease: "easeInOut", times: [0, 0.27, 0.54, 0.8, 1] } : { duration: 0 }}
          />
        </div>
        <span className="text-loss">Bear</span>
      </div>
      <motion.div
        key={play ? "gavel" : "gavel-still"}
        initial={still ? false : { opacity: play ? 0 : 1, y: play ? -4 : 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: play ? 2.5 : 0, duration: 0.3, ease: EASE }}
        className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground"
      >
        <Gavel className="h-3.5 w-3.5 text-foreground/80" /> Manager rules, plan written
      </motion.div>
    </div>
  );
}

function TradingPicture({ play, still }: { play: boolean; still: boolean }) {
  const rows = ["Action", "Confidence", "Horizon", "Risk to reward"];
  return (
    <div className="space-y-1.5 rounded-md border border-border bg-background/60 p-2" aria-hidden>
      {rows.map((label, i) => (
        <div key={label} className="flex items-center justify-between gap-2 text-[10.5px] text-muted-foreground">
          <span>{label}</span>
          <span className="h-1.5 w-12 overflow-hidden rounded-full bg-muted">
            <motion.span
              key={play ? `t-${i}` : `ts-${i}`}
              className="block h-full origin-left rounded-full bg-foreground/50"
              initial={still ? false : { scaleX: play ? 0 : 1 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45, delay: play ? 0.3 + i * 0.45 : 0, ease: EASE }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

function RiskPicture({ play, still }: { play: boolean; still: boolean }) {
  // The floor passes between the three views.
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!play || still) return;
    setTurn(0);
    const t = setInterval(() => setTurn((x) => (x + 1) % 3), 900);
    return () => clearInterval(t);
  }, [play, still]);
  const views = [
    { label: "More upside", tone: "bg-chart-3" },
    { label: "Balance", tone: "bg-foreground/60" },
    { label: "Protect capital", tone: "bg-brand" },
  ];
  return (
    <div className="flex items-end justify-between gap-1.5" aria-hidden>
      {views.map((v, i) => {
        const speaking = play && !still && turn === i;
        return (
          <div key={v.label} className="flex flex-1 flex-col items-center gap-1">
            <motion.span
              className={cn("w-full rounded-sm", v.tone)}
              animate={{ height: speaking ? 22 : 8, opacity: speaking ? 1 : 0.45 }}
              transition={SPRING}
            />
            <span className="text-center text-[10px] leading-tight text-muted-foreground">{v.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function DecisionPicture({ play, still, call }: { play: boolean; still: boolean; call: DeskCall }) {
  const idx = call ? RATINGS.indexOf(call.decision as (typeof RATINGS)[number]) : -1;
  const at = idx >= 0 ? idx : null;
  return (
    <div aria-hidden={at === null}>
      <div className="relative">
        <div className="grid grid-cols-5 gap-0.5">
          {RATINGS.map((r, i) => (
            <span
              key={r}
              className={cn(
                "h-1.5 rounded-full",
                i < 2 ? "bg-loss/50" : i === 2 ? "bg-chart-3/50" : "bg-gain/50",
              )}
            />
          ))}
        </div>
        {at !== null && (
          <motion.span
            key={play ? "m" : "ms"}
            className="absolute -top-1 h-3.5 w-1 -translate-x-1/2 rounded-full bg-foreground"
            initial={still ? false : { left: "50%", opacity: 0 }}
            animate={{ left: `${10 + at * 20}%`, opacity: 1 }}
            transition={{ duration: 0.9, delay: play ? 0.3 : 0, ease: EASE }}
          />
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
        <span>Sell</span>
        <span>Hold</span>
        <span>Buy</span>
      </div>
      {call && at !== null && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          Latest run: <span className="text-foreground">{decisionLabel(call.decision)}</span> on {call.ticker}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */

function Connector({ flowing, lit, vertical }: { flowing: boolean; lit: boolean; vertical?: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative shrink-0",
        vertical ? "ml-[19px] h-8 w-px lg:hidden" : "hidden w-6 self-center lg:block xl:w-10",
      )}
    >
      <div className={cn("absolute bg-border", vertical ? "inset-y-0 w-px" : "inset-x-0 h-px")} />
      <motion.div
        className={cn("absolute bg-brand", vertical ? "inset-y-0 w-px origin-top" : "inset-x-0 h-px origin-left")}
        initial={false}
        animate={vertical ? { scaleY: lit ? 1 : 0 } : { scaleX: lit ? 1 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      />
      {flowing && (
        <motion.span
          className="absolute h-[7px] w-[7px] rounded-full bg-brand shadow-[0_0_10px_hsl(var(--brand))]"
          style={vertical ? { left: -3 } : { top: -3 }}
          initial={vertical ? { top: "0%", opacity: 0 } : { left: "0%", opacity: 0 }}
          animate={
            vertical
              ? { top: ["0%", "100%"], opacity: [0, 1, 0] }
              : { left: ["0%", "100%"], opacity: [0, 1, 0] }
          }
          transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}

function RoleChip({
  role,
  on,
  picked,
  onPick,
}: {
  role: Role;
  on: boolean;
  picked: boolean;
  onPick: () => void;
}) {
  const Icon = role.icon;
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={picked}
      title={role.name}
      className={cn(
        "relative flex min-w-0 items-center gap-2 rounded-md border px-2 py-1.5 text-left outline-none transition-[border-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
        picked ? "border-brand/70" : "border-border hover:border-foreground/30",
      )}
    >
      {picked && (
        <motion.span layoutId="desk-picked" transition={SPRING} className="absolute inset-0 rounded-md bg-brand/10" />
      )}
      <span
        className={cn(
          "relative grid h-6 w-6 shrink-0 place-items-center rounded transition-colors duration-300",
          on ? "bg-brand text-background" : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="relative truncate text-[12.5px] font-medium text-foreground">{role.short}</span>
    </button>
  );
}

function RoleDetail({ role, onClose }: { role: RoleWithStage; onClose: () => void }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-[0.8fr_1fr_1fr_0.8fr] md:gap-8">
      <div>
        <p className="text-xs text-muted-foreground">{STAGES[role.stage].name}</p>
        <p className="mt-1 text-lg font-medium text-foreground">{role.name}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-2 rounded text-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          Back to the walkthrough
        </button>
      </div>
      {[
        ["Reads", role.reads],
        ["Hands on", role.hands],
        ["Runs on", role.model],
      ].map(([k, v]) => (
        <div key={k}>
          <p className="text-xs text-muted-foreground">{k}</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/90">{v}</p>
        </div>
      ))}
    </div>
  );
}

function StagePicture({ stage, play, still, call }: { stage: Stage; play: boolean; still: boolean; call: DeskCall }) {
  switch (stage.key) {
    case "analysts":
      return <AnalystsPicture play={play} still={still} />;
    case "research":
      return <ResearchPicture play={play} still={still} />;
    case "trading":
      return <TradingPicture play={play} still={still} />;
    case "risk":
      return <RiskPicture play={play} still={still} />;
    case "decision":
      return <DecisionPicture play={play} still={still} call={call} />;
  }
}

/* ------------------------------------------------------------------ */
/*  The section                                                        */
/* ------------------------------------------------------------------ */

/**
 * The five stages a run passes through, as a flow. On wide screens a run
 * walks through it on its own while it is on screen, with a line of
 * narration; on phones each stage lights as you scroll to it. Pick any role
 * to read what it reads, hands on and runs on.
 */
export function DeskFlow({ call }: { call: DeskCall }) {
  const reduce = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [wide, setWide] = useState(false);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Wide screens: walk the stages while on screen.
  const walking = wide && inView && playing && !picked && !reduce;
  useEffect(() => {
    if (!walking) return;
    const t = setInterval(() => setActive((i) => (i + 1) % STAGES.length), STEP_MS);
    return () => clearInterval(t);
  }, [walking]);

  // Phones: the stage nearest the middle of the screen is the active one.
  useEffect(() => {
    if (wide) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stageRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [wide]);

  const pickedRole = picked ? ROLES.find((r) => r.id === picked) ?? null : null;
  const pick = (role: RoleWithStage) => {
    setPicked((p) => (p === role.id ? null : role.id));
    setActive(role.stage);
  };

  const stage = STAGES[active];

  return (
    <div ref={ref}>
      {/* What you choose before a run */}
      <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-1 text-muted-foreground">You choose</span>
        {["A ticker", "A date", "Research depth (Pro)", "A model for each agent (Pro)"].map((c, i) => (
          <motion.span
            key={c}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={seen ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: 0.05 * i, duration: 0.4, ease: EASE }}
            className="rounded-full border border-border bg-card px-3 py-1 text-foreground/90"
          >
            {c}
          </motion.span>
        ))}
        <span className="ml-1 text-muted-foreground">and the desk does the rest.</span>
      </div>

      <LayoutGroup id="desk-flow">
        <div className="relative flex flex-col lg:flex-row lg:items-stretch">
          {STAGES.map((s, i) => {
            const isActive = i === active;
            const done = i < active;
            return (
              <div key={s.key} className="contents">
                {i > 0 && (
                  <>
                    <Connector lit={i <= active} flowing={isActive && !reduce && (walking || !wide)} />
                    <Connector vertical lit={i <= active} flowing={isActive && !reduce && !wide} />
                  </>
                )}
                <motion.div
                  ref={(el) => {
                    stageRefs.current[i] = el;
                  }}
                  data-index={i}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={seen ? { opacity: 1, y: 0 } : undefined}
                  transition={{ delay: 0.08 * i, duration: 0.55, ease: EASE }}
                  className={cn(
                    "relative flex min-w-0 flex-1 flex-col rounded-xl border bg-card p-4 transition-[border-color,box-shadow] duration-500",
                    isActive
                      ? "border-brand/50 shadow-[0_0_0_4px_hsl(var(--brand)/0.08)]"
                      : "border-border",
                    s.key === "research" && "lg:flex-[1.25]",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "grid h-5 w-5 place-items-center rounded-full text-[11px] tabular-nums transition-colors duration-300",
                        isActive || done ? "bg-brand text-background" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </span>
                    <p className={cn("text-sm transition-colors", isActive ? "text-foreground" : "text-muted-foreground")}>
                      {s.name}
                    </p>
                  </div>

                  {/* Phones read the narration inside each stage. */}
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground lg:hidden">{s.what}</p>

                  <div
                    className={cn(
                      "mt-3 grid gap-1.5",
                      s.roles.length > 1 ? "grid-cols-2 lg:grid-cols-1" : "grid-cols-1",
                      s.key === "research" && "lg:grid-cols-2 [&>*:last-child]:col-span-2",
                    )}
                  >
                    {s.roles.map((r) => (
                      <RoleChip
                        key={r.id}
                        role={r}
                        on={isActive}
                        picked={picked === r.id}
                        onPick={() => pick({ ...r, stage: i })}
                      />
                    ))}
                  </div>

                  <div className="mt-4 min-h-[64px] flex-1">
                    <StagePicture stage={s} play={isActive && !reduce} still={reduce} call={call} />
                  </div>

                  <p className="mt-3 border-t border-border pt-3 text-[11.5px] text-muted-foreground">
                    Hands on <span className="text-foreground/90">{s.handsOn.toLowerCase()}</span>
                  </p>

                  {/* Phones: a picked role opens under its stage. */}
                  <AnimatePresence initial={false}>
                    {pickedRole && pickedRole.stage === i && !wide && (
                      <motion.div
                        key="detail"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 rounded-lg bg-muted/60 p-3">
                          <RoleDetail role={pickedRole} onClose={() => setPicked(null)} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            );
          })}
        </div>
      </LayoutGroup>

      {/* Wide screens: one line of narration, or the picked role. */}
      <div className="mt-6 hidden overflow-hidden rounded-xl border border-border bg-card lg:block" aria-live="polite">
        <div className="flex items-start gap-6 p-5">
          <div className="min-w-0 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pickedRole ? `role-${pickedRole.id}` : `stage-${active}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE }}
              >
                {pickedRole ? (
                  <RoleDetail role={pickedRole} onClose={() => setPicked(null)} />
                ) : (
                  <div className="grid grid-cols-[auto_1fr_auto] items-baseline gap-x-6">
                    <p className="text-xs tabular-nums text-muted-foreground">
                      Stage {active + 1} of {STAGES.length}
                    </p>
                    <p className="text-[15px] leading-relaxed text-foreground/90">{stage.what}</p>
                    <p className="text-xs text-muted-foreground">
                      Hands on <span className="text-foreground">{stage.handsOn.toLowerCase()}</span>
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          {!pickedRole && !reduce && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause the walkthrough" : "Play the walkthrough"}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-border text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
        <div className="grid h-0.5 grid-cols-5 gap-px bg-border/40">
          {STAGES.map((s, i) => (
            <div key={s.key} className="bg-muted">
              {i < active && <div className="h-full bg-brand/70" />}
              {i === active && (
                <motion.div
                  key={`bar-${active}-${walking}`}
                  className="h-full origin-left bg-brand/70"
                  initial={{ scaleX: walking ? 0 : 1 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: walking ? STEP_MS / 1000 : 0, ease: "linear" }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Pick any role to see what it reads, what it hands on and which model runs it.</p>
    </div>
  );
}
