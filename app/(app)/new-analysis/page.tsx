'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useHotkeys } from 'react-hotkeys-hook';
import { ArrowRight, Check, ChevronDown, Loader2, Lock } from 'lucide-react';

import { GlassCard } from '@/components/shared/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useModels, useProfile, useRecentAnalyses, useUsage, useUserSettings } from '@/hooks/use-data';
import { api } from '@/lib/api';
import { DECISION_STYLES, MARKETS, HORIZONS } from '@/lib/constants';
import { DEFAULT_DEEP_MODEL, DEFAULT_QUICK_MODEL, FREE_MODEL_IDS, MODEL_LIST } from '@/lib/models';
import type { AnalysisRow, Market, InvestmentHorizon, ModelOption, ModelSelection as MS } from '@/lib/types';
import { cn } from '@/lib/utils';
import { marketForTicker, tickerProblem } from '@/lib/ticker';
import { useWatchlist } from '@/hooks/use-watchlist';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { EASE_OUT } from '@/components/shared/motion';

const LAST_SETUP_KEY = 'fincortex-last-setup';
type LastSetup = {
  ticker: string;
  market: string;
  investment_horizon: string;
  research_depth: string;
  analysts: string[];
};

const schema = z.object({
  ticker: z
    .string()
    .trim()
    .superRefine((v, ctx) => {
      const problem = tickerProblem(v);
      if (problem) ctx.addIssue({ code: z.ZodIssueCode.custom, message: problem });
    }),
  analysis_date: z.string().min(1, 'Pick an as-of date'),
  investment_horizon: z.string().min(1, 'Pick a horizon'),
  market: z.string().min(1, 'Pick a market'),
  research_depth: z.string().default('shallow'),
  quick_think_llm: z.string().optional(),
  deep_think_llm: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const ANALYST_OPTIONS = [
  { id: 'market', label: 'Market analyst', description: 'Price action, trend and technical indicators' },
  { id: 'fundamentals', label: 'Fundamentals analyst', description: 'Statements, balance sheet and cash flow' },
  { id: 'social', label: 'Social analyst', description: 'Sentiment and chatter on social feeds' },
  { id: 'news', label: 'News analyst', description: 'Company and macro headlines' },
];
const ALL_ANALYSTS = ANALYST_OPTIONS.map((a) => a.id);

const DEPTH_OPTIONS = [
  { value: 'shallow', label: 'Shallow', rounds: 1, time: 'Usually 5–10 min', adds: 'One bull vs bear round, one risk review' },
  { value: 'medium', label: 'Medium', rounds: 2, time: 'Usually 10–15 min', adds: 'A second debate round and risk review' },
  { value: 'deep', label: 'Deep', rounds: 3, time: '15 min or more', adds: 'Three debate rounds and risk reviews' },
];
const PRO_DEPTH_VALUES = ['medium', 'deep'];

/** One stage of the desk, in the order the agents work. */
function Stage({
  step,
  title,
  note,
  children,
  className,
  ready = false,
  order = 0,
}: {
  step: string;
  title: string;
  note: string;
  children?: React.ReactNode;
  className?: string;
  /** Lit once a valid ticker is in: the desk is assembled for it. */
  ready?: boolean;
  order?: number;
}) {
  return (
    <motion.li
      className={cn('relative flex flex-col rounded-lg border bg-muted/20 p-3.5', className)}
      initial={false}
      animate={{
        borderColor: ready ? 'hsl(var(--primary) / 0.45)' : 'hsl(var(--border) / 0.6)',
        backgroundColor: ready ? 'hsl(var(--primary) / 0.05)' : 'hsl(var(--muted) / 0.2)',
      }}
      transition={{ duration: 0.3, ease: EASE_OUT, delay: ready ? order * 0.09 : 0 }}
    >
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <motion.span
          className="flex h-5 w-5 items-center justify-center rounded-full border text-xs tabular-nums"
          initial={false}
          animate={{
            borderColor: ready ? 'hsl(var(--primary))' : 'hsl(var(--border))',
            color: ready ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
          }}
          transition={{ duration: 0.3, delay: ready ? order * 0.09 : 0 }}
        >
          {step}
        </motion.span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{note}</p>
      {children}
    </motion.li>
  );
}

/** Filled marks for the rounds this depth runs, out of the three the deepest runs. */
function Rounds({ n, label }: { n: number; label: string }) {
  return (
    <div className="mt-3 flex items-center gap-2" aria-label={`${n} ${label} round${n === 1 ? '' : 's'}`}>
      <span aria-hidden className="flex gap-1">
        {[1, 2, 3].map((i) => (
          <span key={i} className="relative h-1.5 w-5 overflow-hidden rounded-full bg-border">
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-primary"
              initial={false}
              animate={{ scaleX: i <= n ? 1 : 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT, delay: (i - 1) * 0.06 }}
            />
          </span>
        ))}
      </span>
      <span className="text-xs tabular-nums text-muted-foreground">
        {n} round{n === 1 ? '' : 's'}
      </span>
    </div>
  );
}

export default function NewAnalysisPage() {
  const router = useRouter();
  const { data: models } = useModels();
  const { data: settings } = useUserSettings();
  const { data: profile } = useProfile();
  const { data: usage } = useUsage();
  const { data: recentData } = useRecentAnalyses(20);
  const recent = (recentData || []) as AnalysisRow[];
  const watchlist = useWatchlist();
  const [lastSetup, setLastSetup] = useState<LastSetup | null>(null);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAST_SETUP_KEY);
      if (raw) setLastSetup(JSON.parse(raw) as LastSetup);
    } catch {
      // a corrupt entry just means no saved setup
    }
  }, []);
  const [selectedAnalysts, setSelectedAnalysts] = useState<string[]>(ALL_ANALYSTS);
  const [running, setRunning] = useState(false);
  const [lockNote, setLockNote] = useState<string | null>(null);

  const plan =
    (profile && 'plan' in profile ? (profile.plan as string | undefined) : undefined) ??
    profile?.subscription ??
    'free';
  const isPro = plan === 'pro' || plan === 'enterprise';

  // The Free plan gets the two free models; the backend says which they are.
  const freeModelIds: string[] = Array.isArray(models?.free_models) ? models.free_models : FREE_MODEL_IDS;
  const defaultQuick = models?.defaults?.quick_think_llm || DEFAULT_QUICK_MODEL;
  const defaultDeep = models?.defaults?.deep_think_llm || DEFAULT_DEEP_MODEL;
  const isLockedModel = (id: string) => !isPro && !freeModelIds.includes(id);
  const modelOptionsList: ModelOption[] = Array.isArray(models?.models) && models.models.length > 0
    ? models.models
    : MODEL_LIST;
  const offeredIds = new Set(modelOptionsList.map((m) => m.id));
  const labelFor = (id: string | undefined) => modelOptionsList.find((m) => m.id === id)?.label ?? id ?? '';

  const today = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ticker: '',
      analysis_date: today,
      investment_horizon: 'Swing',
      market: 'US',
      research_depth: 'shallow',
      quick_think_llm: DEFAULT_QUICK_MODEL,
      deep_think_llm: DEFAULT_DEEP_MODEL,
      notes: '',
    },
  });

  const ticker = watch('ticker');
  const market = watch('market');
  const horizon = watch('investment_horizon');
  const depth = watch('research_depth');
  const quickThink = watch('quick_think_llm');
  const deepThink = watch('deep_think_llm');
  const depthOption = DEPTH_OPTIONS.find((d) => d.value === depth) ?? DEPTH_OPTIONS[0];

  const tickerOk = tickerProblem(ticker || '') === null;
  // The desk's latest call on this ticker, if it has made one.
  const pastCall = tickerOk
    ? recent.find((a) => a.ticker.toUpperCase() === (ticker || '').trim().toUpperCase() && a.decision)
    : undefined;
  // Quick picks: the watchlist, then recently researched tickers.
  const quickPicks = Array.from(
    new Map(
      [
        ...watchlist.items.map((w) => [w.ticker.toUpperCase(), w.market] as const),
        ...recent.map((a) => [a.ticker.toUpperCase(), a.market as string] as const),
      ]
    ).entries()
  ).slice(0, 8) as [string, string][];

  function pickTicker(t: string, m: string) {
    setValue('ticker', t, { shouldValidate: true });
    setValue('market', marketForTicker(t) ?? (MARKETS.some((x) => x.value === m) ? m : 'US'));
  }

  function applyLastSetup() {
    if (!lastSetup) return;
    setValue('ticker', lastSetup.ticker, { shouldValidate: true });
    setValue('market', lastSetup.market);
    setValue('investment_horizon', lastSetup.investment_horizon);
    setValue('research_depth', !isPro && PRO_DEPTH_VALUES.includes(lastSetup.research_depth) ? 'shallow' : lastSetup.research_depth);
    if (lastSetup.analysts?.length) setSelectedAnalysts(lastSetup.analysts.filter((a) => ALL_ANALYSTS.includes(a)));
  }

  const remaining = usage?.remaining;
  const outOfRuns = remaining === 0;

  // Prefill from links such as /new-analysis?ticker=NVDA&market=US (dashboard, "Run again").
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('ticker');
    const m = params.get('market');
    if (t) setValue('ticker', t.toUpperCase().slice(0, 20));
    if (m && MARKETS.some((x) => x.value === m)) setValue('market', m as Market);
    else if (t && marketForTicker(t)) setValue('market', marketForTicker(t) as Market);
    if (!t) setFocus('ticker');
  }, [setValue, setFocus]);

  // A suffix such as .NS names the exchange, so the market follows the ticker.
  useEffect(() => {
    const inferred = marketForTicker(ticker || '');
    if (inferred && inferred !== market) setValue('market', inferred);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticker]);

  useHotkeys('r', () => handleSubmit(onSubmit)(), { enabled: !running && !outOfRuns }, [running, outOfRuns]);

  // Free-tier users may only pick the free models; reset any pro-only selection.
  useEffect(() => {
    if (profile === undefined) return;
    if (!isPro) {
      if (isLockedModel(watch('quick_think_llm') || '')) setValue('quick_think_llm', defaultQuick);
      if (isLockedModel(watch('deep_think_llm') || '')) setValue('deep_think_llm', defaultDeep);
      if (PRO_DEPTH_VALUES.includes(watch('research_depth') || 'shallow')) {
        setValue('research_depth', 'shallow');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPro, profile, models]);

  function toggleAnalyst(id: string) {
    setSelectedAnalysts((prev) => {
      if (prev.includes(id)) return prev.length === 1 ? prev : prev.filter((a) => a !== id);
      return [...prev, id];
    });
  }

  function pickDepth(value: string) {
    if (!isPro && PRO_DEPTH_VALUES.includes(value)) {
      const d = DEPTH_OPTIONS.find((x) => x.value === value);
      setLockNote(`${d?.label} research is on Pro. ${d?.adds}.`);
      return;
    }
    setLockNote(null);
    setValue('research_depth', value);
  }

  function resetToDefaults() {
    reset({
      ticker: watch('ticker'),
      analysis_date: today,
      investment_horizon: 'Swing',
      market: marketForTicker(watch('ticker') || '') ?? 'US',
      research_depth: 'shallow',
      quick_think_llm: defaultQuick,
      deep_think_llm: defaultDeep,
      notes: '',
    });
    setSelectedAnalysts(ALL_ANALYSTS);
    setLockNote(null);
  }

  async function onSubmit(values: FormValues) {
    if (outOfRuns) return;
    setRunning(true);
    try {
      const quickModel = values.quick_think_llm || defaultQuick;
      const deepModel = values.deep_think_llm || defaultDeep;

      if (!isPro && (PRO_DEPTH_VALUES.includes(values.research_depth) || isLockedModel(quickModel) || isLockedModel(deepModel))) {
        setValue('research_depth', 'shallow');
        setValue('quick_think_llm', defaultQuick);
        setValue('deep_think_llm', defaultDeep);
        setLockNote('That setup needs Pro, so it was reset to the Free plan defaults. Check it and start again.');
        setRunning(false);
        return;
      }

      // Build a unified model map: quick_think and deep_think used for all agents
      const merged: MS = {
        quick_think_llm: quickModel,
        deep_think_llm: deepModel,
        technical: quickModel,
        fundamental: deepModel,
        news: quickModel,
        social: quickModel,
        sentiment: quickModel,
        debate_bull: deepModel,
        debate_bear: deepModel,
        trader: deepModel,
        risk_manager: deepModel,
        // Per-agent defaults from Settings, keeping only models this server
        // offers and this plan allows (saved picks can name retired models).
        ...Object.fromEntries(
          Object.entries(settings?.default_models || {}).filter(
            ([, id]) => typeof id === 'string' && offeredIds.has(id) && !isLockedModel(id)
          )
        ),
      };
      const payload = {
        ticker: values.ticker.toUpperCase(),
        market: values.market as Market,
        analysis_date: values.analysis_date,
        investment_horizon: values.investment_horizon as InvestmentHorizon,
        research_depth: values.research_depth,
        quick_think_llm: quickModel,
        deep_think_llm: deepModel,
        selected_analysts: selectedAnalysts.length > 0 ? selectedAnalysts : ALL_ANALYSTS,
        notes: values.notes || undefined,
        model_selection: merged,
      };

      try {
        const saved: LastSetup = {
          ticker: payload.ticker,
          market: payload.market,
          investment_horizon: payload.investment_horizon,
          research_depth: payload.research_depth,
          analysts: payload.selected_analysts,
        };
        window.localStorage.setItem(LAST_SETUP_KEY, JSON.stringify(saved));
      } catch {
        // storage full or blocked: nothing to remember
      }

      // demo mode: navigate to the demo AAPL analysis
      if (typeof window !== 'undefined' && localStorage.getItem('fincortex-desk-demo-user')) {
        toast.success('Demo research started. Showing the sample AAPL desk…');
        router.push('/analysis/demo-1');
        return;
      }

      const { job_id } = await api.createAnalysis(payload);

      // The backend has already stored the analysis row; nothing to write here.
      toast.success(`Research on ${payload.ticker} started. Watch the desk live.`);
      router.push(`/analysis/${job_id}`);
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 429) {
        const limit = usage?.daily_limit;
        toast.error(
          limit
            ? `You've used all ${limit} runs for today. The limit resets at 00:00 UTC.`
            : 'Daily run limit reached. The limit resets at 00:00 UTC.'
        );
      } else if (status === 403) {
        toast.error('That depth or model needs Pro. Switch to Shallow and the free models, then start again.');
      } else {
        const detail = err instanceof Error ? err.message.replace(/^API \d+:\s*/, '') : '';
        toast.error(`Couldn't start the research${detail ? `: ${detail}` : ''}. Your settings are kept; try again.`);
      }
      setRunning(false);
    }
  }

  // Group models by provider for display
  const modelsByProvider = modelOptionsList.reduce<Record<string, ModelOption[]>>((acc, m) => {
    const p = m.provider || 'Other';
    if (!acc[p]) acc[p] = [];
    acc[p].push(m);
    return acc;
  }, {});

  function ModelSelect({
    id,
    value,
    onChange,
  }: {
    id: string;
    value: string | undefined;
    onChange: (v: string) => void;
  }) {
    return (
      <Select value={value} onValueChange={onChange} disabled={running}>
        <SelectTrigger id={id} className="bg-muted/30 text-left [&>span]:truncate">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(modelsByProvider).map(([provider, providerModels]) => (
            <div key={provider} role="group" aria-label={provider}>
              <div className="border-b border-border/40 px-2 py-1.5 text-xs font-medium text-muted-foreground">
                {provider}
              </div>
              {providerModels.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </div>
          ))}
        </SelectContent>
      </Select>
    );
  }

  const tickerShown = (ticker || '').trim().toUpperCase();
  const quotaText =
    remaining === undefined || remaining === null
      ? null
      : outOfRuns
        ? 'No runs left today. The limit resets at 00:00 UTC.'
        : `Uses 1 of ${remaining} run${remaining === 1 ? '' : 's'} left today`;

  return (
    <MotionConfig reducedMotion="user">
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">New research</h1>
        <p className="mt-1 max-w-[65ch] text-sm text-muted-foreground">
          Pick a stock. The desk&rsquo;s analysts research it, bull and bear argue it out, then the
          trader and risk team make the call.
        </p>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* the one field every run needs */}
        <GlassCard className="p-5 md:p-6">
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <div className="space-y-2">
              <Label htmlFor="ticker" className="text-sm font-medium">
                Stock ticker
              </Label>
              <Input
                id="ticker"
                placeholder="e.g. NVDA, AAPL, RELIANCE.NS"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={!!errors.ticker}
                aria-describedby={errors.ticker ? 'ticker-error' : 'ticker-hint'}
                className="h-14 font-mono text-2xl uppercase tracking-wide placeholder:font-sans placeholder:text-base placeholder:normal-case placeholder:tracking-normal"
                disabled={running}
                {...register('ticker')}
              />
              {errors.ticker ? (
                <p id="ticker-error" className="text-xs text-destructive">
                  {errors.ticker.message}
                </p>
              ) : (
                <p id="ticker-hint" className="text-xs text-muted-foreground">
                  Add .NS or .BO for Indian stocks; the market follows.
                </p>
              )}
              {(quickPicks.length > 0 || lastSetup) && (
                <div role="group" aria-label="Quick picks" className="flex flex-wrap items-center gap-1.5 pt-1">
                  {lastSetup && (
                    <button
                      type="button"
                      onClick={applyLastSetup}
                      disabled={running}
                      className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs text-foreground transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Use last setup · <span className="font-mono">{lastSetup.ticker}</span>
                    </button>
                  )}
                  {quickPicks.map(([t, m]) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => pickTicker(t, m)}
                      disabled={running}
                      aria-pressed={(ticker || '').trim().toUpperCase() === t}
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 font-mono text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        (ticker || '').trim().toUpperCase() === t
                          ? 'border-primary/60 bg-primary/15 text-foreground'
                          : 'border-border/60 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
              <AnimatePresence initial={false}>
                {pastCall && (
                  <motion.div
                    key={pastCall.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/20 px-3 py-2 text-sm">
                      <span className="text-muted-foreground">
                        Last call on <span className="font-mono text-foreground">{pastCall.ticker}</span>:{' '}
                        <span className={cn('font-medium', DECISION_STYLES[pastCall.decision!].text)}>
                          {pastCall.decision!.charAt(0) + pastCall.decision!.slice(1).toLowerCase()}
                          {pastCall.confidence != null && ` ${pastCall.confidence}%`}
                        </span>{' '}
                        on {new Date(pastCall.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.
                        The desk recalls lessons from checked calls on this stock.
                      </span>
                      <Link href={`/analysis/${pastCall.id}`} className="text-xs font-medium text-primary underline-offset-4 hover:underline">
                        Open it
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-2 md:w-56">
              <Label htmlFor="market" className="text-sm font-medium">
                Market
              </Label>
              <Select value={market} onValueChange={(v) => setValue('market', v)} disabled={running}>
                <SelectTrigger id="market" className="h-14 bg-muted/30 text-left [&>span]:truncate">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MARKETS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-medium">Investment horizon</legend>
            <div role="radiogroup" aria-label="Investment horizon" className="grid grid-cols-3 gap-2">
              {HORIZONS.map((h) => {
                const active = horizon === h.value;
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    key={h.value}
                    disabled={running}
                    onClick={() => setValue('investment_horizon', h.value)}
                    className={cn(
                      'rounded-lg border px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60',
                      active
                        ? 'border-primary/60 bg-primary/10'
                        : 'border-border/60 bg-muted/20 hover:bg-muted/40'
                    )}
                  >
                    <div className="text-sm font-medium">{h.label}</div>
                    <div className="text-xs text-muted-foreground">{h.description}</div>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </GlassCard>

        {/* the desk this run convenes */}
        <GlassCard className="p-5 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold">Your desk</h2>
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {tickerOk ? <>Assembled for <span className="font-mono text-foreground">{(ticker || '').trim().toUpperCase()}</span></> : 'Agents work in this order'}
            </p>
          </div>

          <ol className="mt-4 grid gap-3 md:grid-cols-3">
            <Stage step="1" title="Analysts" note="Gather the evidence. Pick at least one." className="md:col-span-3" ready={tickerOk} order={0}>
              <div className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                {ANALYST_OPTIONS.map((a) => {
                  const active = selectedAnalysts.includes(a.id);
                  const last = active && selectedAnalysts.length === 1;
                  return (
                    <button
                      type="button"
                      key={a.id}
                      aria-pressed={active}
                      aria-disabled={last || undefined}
                      title={last ? 'At least one analyst is needed' : a.description}
                      disabled={running}
                      onClick={() => toggleAnalyst(a.id)}
                      className={cn(
                        'flex w-full items-start gap-2 rounded-md border px-2.5 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        active
                          ? 'border-primary/50 bg-primary/10'
                          : 'border-border/60 bg-transparent text-muted-foreground hover:bg-muted/40',
                        last && 'cursor-not-allowed'
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                          active ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/60'
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-foreground">{a.label}</span>
                        <span className="block text-xs text-muted-foreground">{a.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </Stage>

            <Stage step="2" title="Bull vs bear" note="Two researchers argue the case for and against." ready={tickerOk} order={1}>
              <Rounds n={depthOption.rounds} label="debate" />
            </Stage>

            <Stage step="3" title="Trader" note="Turns the winning case into a plan: entry, target and stop." ready={tickerOk} order={2} />

            <Stage step="4" title="Risk team" note="Aggressive, neutral and conservative reviewers test the plan." ready={tickerOk} order={3}>
              <Rounds n={depthOption.rounds} label="risk" />
            </Stage>
          </ol>

          <fieldset className="mt-5 border-t border-border/40 pt-5">
            <legend className="sr-only">Research depth</legend>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <span aria-hidden className="text-sm font-medium">
                Research depth
              </span>
              {!isPro && <span className="text-xs text-muted-foreground">Free plan: Shallow</span>}
            </div>
            <div role="radiogroup" aria-label="Research depth" className="grid gap-2 sm:grid-cols-3">
              {DEPTH_OPTIONS.map((d) => {
                const active = depth === d.value;
                const locked = !isPro && PRO_DEPTH_VALUES.includes(d.value);
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-disabled={locked || undefined}
                    key={d.value}
                    disabled={running}
                    onClick={() => pickDepth(d.value)}
                    className={cn(
                      'rounded-lg border p-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active
                        ? 'border-primary/60 bg-primary/10'
                        : locked
                          ? 'border-dashed border-border bg-transparent'
                          : 'border-border/60 bg-muted/20 hover:bg-muted/40'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn('text-sm font-medium', locked && 'text-muted-foreground')}>{d.label}</span>
                      {locked ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Lock aria-hidden className="h-3.5 w-3.5" /> Pro
                        </span>
                      ) : (
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {d.rounds} round{d.rounds === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{d.time}</div>
                  </button>
                );
              })}
            </div>
            {lockNote && (
              <p role="status" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span>{lockNote}</span>
                <Link href="/#plans" className="font-medium text-primary underline-offset-4 hover:underline">
                  See Pro plans
                </Link>
                <button
                  type="button"
                  onClick={() => setLockNote(null)}
                  className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Keep Shallow
                </button>
              </p>
            )}
          </fieldset>
        </GlassCard>

        {/* everything most runs leave alone */}
        <GlassCard className="p-0">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-6 [&::-webkit-details-marker]:hidden">
              <span>
                <h2 className="text-base font-semibold">Advanced</h2>
                <span className="block text-xs text-muted-foreground">
                  As-of date {watch('analysis_date') === today ? 'today' : watch('analysis_date')} ·{' '}
                  {labelFor(quickThink)} and {labelFor(deepThink)}
                </span>
              </span>
              <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
            </summary>

            <div className="space-y-5 border-t border-border/40 px-5 py-5 md:px-6">
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="analysis_date" className="text-sm font-medium">
                    As-of date
                  </Label>
                  <Input
                    id="analysis_date"
                    type="date"
                    max={today}
                    aria-describedby="date-hint"
                    disabled={running}
                    {...register('analysis_date')}
                  />
                  <p id="date-hint" className="text-xs text-muted-foreground">
                    The desk only uses data available up to this date. Leave it on today for a live call.
                  </p>
                  {errors.analysis_date && (
                    <p className="text-xs text-destructive">{errors.analysis_date.message}</p>
                  )}
                </div>
              </div>

              {isPro ? (
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="quick-model" className="text-sm font-medium">
                      Fast model
                    </Label>
                    <ModelSelect
                      id="quick-model"
                      value={quickThink}
                      onChange={(v) => setValue('quick_think_llm', v)}
                    />
                    <p className="text-xs text-muted-foreground">Analysts use it to gather and summarise data.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deep-model" className="text-sm font-medium">
                      Reasoning model
                    </Label>
                    <ModelSelect
                      id="deep-model"
                      value={deepThink}
                      onChange={(v) => setValue('deep_think_llm', v)}
                    />
                    <p className="text-xs text-muted-foreground">The debate, trader and risk team reason with it.</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-border/60 bg-muted/20 p-3.5 text-sm">
                  <p>
                    The Free plan runs on <span className="font-medium">{labelFor(defaultQuick)}</span> for data
                    gathering and <span className="font-medium">{labelFor(defaultDeep)}</span> for the debate and call.
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Pro unlocks Gemini and other models, plus Medium and Deep research.{' '}
                    <Link href="/#plans" className="font-medium text-primary underline-offset-4 hover:underline">
                      See Pro plans
                    </Link>
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="notes" className="text-sm font-medium">
                  Notes for the desk <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Anything the agents should weigh, e.g. earnings tomorrow or a sector rotation"
                  className="min-h-[70px] bg-muted/30"
                  disabled={running}
                  {...register('notes')}
                />
              </div>

              <button
                type="button"
                onClick={resetToDefaults}
                disabled={running}
                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-60"
              >
                Reset to defaults
              </button>
            </div>
          </details>
        </GlassCard>

        {/* start */}
        <div className="sticky bottom-3 z-10 md:bottom-4">
          <GlassCard className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="min-w-0" aria-live="polite">
              <div className="truncate text-sm font-medium">
                {tickerShown ? (
                  <>
                    <span className="font-mono">{tickerShown}</span> · {depthOption.label} · {depthOption.time.toLowerCase()}
                  </>
                ) : (
                  'Enter a ticker to start'
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {quotaText ?? `${selectedAnalysts.length} analyst${selectedAnalysts.length === 1 ? '' : 's'} on the desk`}
                <span className="hidden md:inline">
                  {' '}
                  · Press <kbd className="rounded border border-border bg-muted px-1 font-mono text-xs">R</kbd> to start
                </span>
              </div>
            </div>
            <Button
              type="submit"
              size="lg"
              className="group/start h-11 w-full gap-2 px-6 sm:w-auto"
              disabled={running || outOfRuns}
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Starting…
                </>
              ) : (
                <>
                  Start research <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover/start:translate-x-0.5" />
                </>
              )}
            </Button>
          </GlassCard>
        </div>
      </form>
    </div>
    </MotionConfig>
  );
}
