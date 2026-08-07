'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { useHotkeys } from 'react-hotkeys-hook';
import {
  Sparkles,
  Loader2,
  Calendar,
  Clock,
  Globe,
  StickyNote,
  Hash,
  Zap,
  Layers,
  Brain,
  Cpu,
  CheckCircle2,
  Lock,
} from 'lucide-react';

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
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { useModels, useProfile, useUserSettings } from '@/hooks/use-data';
import { api } from '@/lib/api';
import { MARKETS, HORIZONS } from '@/lib/constants';
import { getSupabase } from '@/lib/supabase-singleton';
import type { Market, InvestmentHorizon, ModelOption, ModelSelection as MS } from '@/lib/types';

const schema = z.object({
  ticker: z
    .string()
    .min(1, 'Ticker is required')
    .max(10, 'Max 10 characters')
    .regex(/^[A-Za-z0-9.\-]+$/, 'Letters, numbers, dot, hyphen only'),
  analysis_date: z.string().min(1, 'Date is required'),
  investment_horizon: z.string().min(1, 'Select a horizon'),
  market: z.string().min(1, 'Select a market'),
  research_depth: z.string().default('shallow'),
  quick_think_llm: z.string().optional(),
  deep_think_llm: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const ANALYST_OPTIONS = [
  { id: 'market', label: 'Market Analysis', description: 'Technical indicators, price action, trends' },
  { id: 'fundamentals', label: 'Fundamental Analysis', description: 'Financial statements, balance sheets, cashflow' },
  { id: 'social', label: 'Social Media Analyst', description: 'Sentiment analysis, market buzz, social feeds' },
  { id: 'news', label: 'News Analyst', description: 'Global news sentiment, macroeconomic headlines' },
];

const DEPTH_OPTIONS = [
  { value: 'shallow', label: 'Shallow Research', description: 'Fast summary analysis (1 round)' },
  { value: 'medium', label: 'Medium Research', description: 'Balanced debate & risk analysis (2 rounds)' },
  { value: 'deep', label: 'Deep Research', description: 'Exhaustive debate & risk evaluation (3 rounds)' },
];

const PRO_DEPTH_VALUES = ['medium', 'deep'];

const FREE_MODEL_ID = 'nvidia/nemotron-3-nano-30b-a3b';

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
      <path d="M4 17v2" />
      <path d="M5 18H3" />
    </svg>
  );
}

export default function NewAnalysisPage() {
  const router = useRouter();
  const { data: models } = useModels();
  const { data: settings } = useUserSettings();
  const { data: profile } = useProfile();
  const [selectedAnalysts, setSelectedAnalysts] = useState<string[]>([
    'market',
    'fundamentals',
    'social',
    'news',
  ]);
  const [running, setRunning] = useState(false);
  const [proPopup, setProPopup] = useState<string | null>(null);

  const plan =
    (profile && 'plan' in profile ? (profile.plan as string | undefined) : undefined) ??
    profile?.subscription ??
    'free';
  const isPro = plan === 'pro' || plan === 'enterprise';

  const isLockedModel = (id: string) => !isPro && id !== FREE_MODEL_ID;

  const today = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ticker: '',
      analysis_date: today,
      investment_horizon: 'Swing',
      market: 'US',
      research_depth: 'shallow',
      quick_think_llm: 'gpt-5-mini',
      deep_think_llm: 'gpt-5.4',
      notes: '',
    },
  });

  const market = watch('market');
  const horizon = watch('investment_horizon');
  const depth = watch('research_depth');
  const quickThink = watch('quick_think_llm');
  const deepThink = watch('deep_think_llm');

  useHotkeys('r', () => handleSubmit(onSubmit)(), { enabled: !running }, [running]);

  // Free-tier users are locked to the free model; reset any pro-only selection.
  useEffect(() => {
    if (profile === undefined) return;
    if (!isPro) {
      setValue('quick_think_llm', FREE_MODEL_ID);
      setValue('deep_think_llm', FREE_MODEL_ID);
      if (PRO_DEPTH_VALUES.includes(watch('research_depth') || 'shallow')) {
        setValue('research_depth', 'shallow');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPro, profile]);

  function toggleAnalyst(id: string) {
    setSelectedAnalysts((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  async function onSubmit(values: FormValues) {
    setRunning(true);
    try {
      const quickModel = values.quick_think_llm || 'gpt-5-mini';
      const deepModel = values.deep_think_llm || 'gpt-5.4';

      if (!isPro) {
        if (PRO_DEPTH_VALUES.includes(values.research_depth)) {
          setProPopup(
            values.research_depth === 'medium' ? 'Medium Research' : 'Deep Research'
          );
          setRunning(false);
          return;
        }
        if (isLockedModel(quickModel) || isLockedModel(deepModel)) {
          setProPopup('Premium LLM Models');
          setRunning(false);
          return;
        }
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
        ...(settings?.default_models || {}),
      };
      const payload = {
        ticker: values.ticker.toUpperCase(),
        market: values.market as Market,
        analysis_date: values.analysis_date,
        investment_horizon: values.investment_horizon as InvestmentHorizon,
        research_depth: values.research_depth,
        quick_think_llm: values.quick_think_llm || 'gpt-5-mini',
        deep_think_llm: values.deep_think_llm || 'gpt-5.4',
        selected_analysts: selectedAnalysts.length > 0 ? selectedAnalysts : ['market', 'fundamentals', 'social', 'news'],
        notes: values.notes || undefined,
        model_selection: merged,
      };

      // demo mode: navigate to the demo AAPL analysis
      if (typeof window !== 'undefined' && localStorage.getItem('fincortex-desk-demo-user')) {
        toast.success('Demo analysis started. Showing sample AAPL research…');
        router.push('/analysis/demo-1');
        return;
      }

      const { job_id } = await api.createAnalysis(payload);

      // store a local record in supabase for history
      try {
        const supabase = getSupabase();
        const { data: authData } = await supabase.auth.getUser();
        if (authData.user) {
          await supabase.from('analyses').upsert(
            {
              id: job_id,
              ticker: payload.ticker,
              market: payload.market,
              analysis_date: payload.analysis_date,
              selected_models: merged,
              status: 'running',
            },
            { onConflict: 'id', ignoreDuplicates: true }
          );
        }
      } catch {
        // local record optional
      }

      toast.success('Analysis started. Streaming agents now…');
      router.push(`/analysis/${job_id}`);
    } catch (err) {
      const status = (err as Error & { status?: number }).status;
      if (status === 429) {
        toast.error(
          'Daily research quota reached — you have used all 4 free analyses today. Try again tomorrow.'
        );
      } else {
        toast.error(err instanceof Error ? err.message : 'Failed to start analysis');
      }
      setRunning(false);
    }
  }

  const DEFAULT_MODELS: ModelOption[] = [
    // OpenAI
    { id: 'gpt-5-mini', label: 'GPT-5 Mini - Balanced speed, cost, and capability', provider: 'OpenAI' },
    { id: 'gpt-5-nano', label: 'GPT-5 Nano - High-throughput, simple tasks', provider: 'OpenAI' },
    { id: 'gpt-5.4', label: 'GPT-5.4 - Latest frontier, 1M context', provider: 'OpenAI' },
    { id: 'gpt-4.1', label: 'GPT-4.1 - Smartest non-reasoning model', provider: 'OpenAI' },
    // Anthropic
    { id: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 - Best speed and intelligence balance', provider: 'Anthropic' },
    { id: 'claude-haiku-4-5', label: 'Claude Haiku 4.5 - Fast, near-instant responses', provider: 'Anthropic' },
    { id: 'claude-sonnet-4-5', label: 'Claude Sonnet 4.5 - Agents and coding', provider: 'Anthropic' },
    // Google
    { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash - Next-gen fast', provider: 'Google' },
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash - Balanced, stable', provider: 'Google' },
    { id: 'gemini-3.1-flash-lite-preview', label: 'Gemini 3.1 Flash Lite - Most cost-efficient', provider: 'Google' },
    { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite - Fast, low-cost', provider: 'Google' },
    // xAI
    { id: 'grok-4-1-fast-non-reasoning', label: 'Grok 4.1 Fast (Non-Reasoning) - Speed optimized, 2M ctx', provider: 'xAI' },
    { id: 'grok-4-fast-non-reasoning', label: 'Grok 4 Fast (Non-Reasoning) - Speed optimized', provider: 'xAI' },
    { id: 'grok-4-1-fast-reasoning', label: 'Grok 4.1 Fast (Reasoning) - High-performance, 2M ctx', provider: 'xAI' },
    // NVIDIA
    { id: 'nvidia/nemotron-3-super-120b-a12b', label: 'NVIDIA Nemotron 3 Super 120B (free)', provider: 'NVIDIA' },
    { id: 'nvidia/nemotron-3-nano-30b-a3b', label: 'NVIDIA Nemotron 3 Nano 30B (free)', provider: 'NVIDIA' },
    { id: 'nvidia/nemotron-3-ultra-550b-a55b', label: 'NVIDIA Nemotron 3 Ultra (free)', provider: 'NVIDIA' },
    { id: 'nvidia/llama-3.1-nemotron-70b-instruct', label: 'NVIDIA Llama 3.1 Nemotron 70B (free)', provider: 'NVIDIA' },
    { id: 'meta/llama-3.3-70b-instruct', label: 'Meta Llama 3.3 70B (NVIDIA, free)', provider: 'NVIDIA' },
    // OpenRouter
    { id: 'z-ai/glm-4.5-air', label: 'Z.AI GLM 4.5 Air (free)', provider: 'OpenRouter' },
    { id: 'poolside/laguna-s-2.1:free', label: 'Laguna S 2.1 (free)', provider: 'OpenRouter' },
    // Ollama (local)
    { id: 'qwen3:latest', label: 'Qwen3:latest (8B, local)', provider: 'Ollama' },
    { id: 'gpt-oss:latest', label: 'GPT-OSS:latest (20B, local)', provider: 'Ollama' },
    { id: 'glm-4.7-flash:latest', label: 'GLM-4.7-Flash:latest (30B, local)', provider: 'Ollama' },
  ];
  const modelOptionsList: ModelOption[] = (Array.isArray(models?.models) && models.models.length > 0
    ? models.models
    : DEFAULT_MODELS) as ModelOption[];

  // Group models by provider for display
  const modelsByProvider = modelOptionsList.reduce<Record<string, ModelOption[]>>((acc, m) => {
    const p = m.provider || 'Other';
    if (!acc[p]) acc[p] = [];
    acc[p].push(m);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">New Analysis</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure stock, research depth, thinking models, and agent analysts for multi-agent execution.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* main form card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <GlassCard className="p-6">
            <div className="grid gap-5 md:grid-cols-2">
              {/* ticker */}
              <div className="space-y-2">
                <Label htmlFor="ticker" className="flex items-center gap-1.5 font-semibold">
                  <Hash className="h-4 w-4 text-primary" /> Stock Ticker
                </Label>
                <Input
                  id="ticker"
                  placeholder="e.g. AAPL, NVDA, TSLA"
                  className="font-mono uppercase text-base"
                  disabled={running}
                  {...register('ticker')}
                />
                {errors.ticker && (
                  <p className="text-xs text-destructive">{errors.ticker.message}</p>
                )}
              </div>

              {/* date */}
              <div className="space-y-2">
                <Label htmlFor="analysis_date" className="flex items-center gap-1.5 font-semibold">
                  <Calendar className="h-4 w-4 text-primary" /> Analysis Date
                </Label>
                <Input
                  id="analysis_date"
                  type="date"
                  defaultValue={today}
                  disabled={running}
                  {...register('analysis_date')}
                />
                {errors.analysis_date && (
                  <p className="text-xs text-destructive">{errors.analysis_date.message}</p>
                )}
              </div>

              {/* horizon */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 font-semibold">
                  <Clock className="h-4 w-4 text-primary" /> Investment Horizon
                </Label>
                <Select
                  value={horizon}
                  onValueChange={(v) => setValue('investment_horizon', v)}
                  disabled={running}
                >
                  <SelectTrigger className="bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HORIZONS.map((h) => (
                      <SelectItem key={h.value} value={h.value}>
                        <span className="flex items-center gap-2">
                          {h.label}
                          <span className="text-xs text-muted-foreground">
                            · {h.description}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* market */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 font-semibold">
                  <Globe className="h-4 w-4 text-primary" /> Market Region
                </Label>
                <Select
                  value={market}
                  onValueChange={(v) => setValue('market', v)}
                  disabled={running}
                >
                  <SelectTrigger className="bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MARKETS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        <span className="flex items-center gap-2">
                          {m.label}
                          <span className="text-xs text-muted-foreground">
                            · {m.symbol}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Analyst Agent Selection */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <GlassCard className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <Label className="flex items-center gap-2 text-base font-semibold">
                  <Cpu className="h-4 w-4 text-primary" /> Select Analyst Agents
                </Label>
                <p className="text-xs text-muted-foreground">
                  Choose which analysis domains to include in the research process
                </p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {ANALYST_OPTIONS.map((a) => {
                const active = selectedAnalysts.includes(a.id);
                return (
                  <button
                    type="button"
                    key={a.id}
                    onClick={() => toggleAnalyst(a.id)}
                    className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-all ${
                      active
                        ? 'border-primary/60 bg-primary/10 shadow-sm'
                        : 'border-border/60 bg-muted/20 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? 'text-primary' : 'text-muted-foreground/40'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-semibold">{a.label}</div>
                      <div className="text-xs text-muted-foreground">{a.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>

        {/* Level of Research Depth & Thinking Models */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="p-6 space-y-6">
            <div>
              <Label className="flex items-center gap-2 text-base font-semibold mb-3">
                <Layers className="h-4 w-4 text-primary" /> Research Depth Level
              </Label>
              <div className="grid gap-3 sm:grid-cols-3">
                {DEPTH_OPTIONS.map((d) => {
                  const active = depth === d.value;
                  const locked = !isPro && PRO_DEPTH_VALUES.includes(d.value);
                  return (
                    <button
                      type="button"
                      key={d.value}
                      onClick={() => {
                        if (locked) {
                          setProPopup(d.label);
                          return;
                        }
                        setValue('research_depth', d.value);
                      }}
                      className={`rounded-lg border p-3 text-left transition-all ${
                        active
                          ? 'border-primary/60 bg-primary/10 shadow-sm ring-1 ring-primary/40'
                          : 'border-border/60 bg-muted/20 hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-semibold">{d.label}</div>
                        {locked && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                            <Lock className="h-3 w-3" /> Pro
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">{d.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 pt-2 border-t border-border/40">
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 font-semibold text-sm">
                  <Brain className="h-4 w-4 text-primary" /> Thinking Agent LLM (Quick)
                </Label>
                <Select
                  value={quickThink}
                  onValueChange={(v) => {
                    if (isLockedModel(v)) {
                      setProPopup('Premium LLM Models');
                      return;
                    }
                    setValue('quick_think_llm', v);
                  }}
                >
                  <SelectTrigger className="bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(modelsByProvider).map(([provider, providerModels]) => (
                      <div key={provider}>
                        <div className="px-2 py-1.5 text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-wider border-b border-border/40">{provider}</div>
                        {providerModels.map((m) => {
                          const locked = isLockedModel(m.id);
                          return (
                            <SelectItem
                              key={m.id}
                              value={m.id}
                              className={locked ? 'opacity-60' : ''}
                            >
                              <span className="flex items-center justify-between gap-2">
                                {m.label}
                                {locked && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    <Lock className="h-3 w-3" /> Pro
                                  </span>
                                )}
                              </span>
                            </SelectItem>
                          );
                        })}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 font-semibold text-sm">
                  <Sparkles className="h-4 w-4 text-primary" /> Deep Thinking Agent LLM
                </Label>
                <Select
                  value={deepThink}
                  onValueChange={(v) => {
                    if (isLockedModel(v)) {
                      setProPopup('Premium LLM Models');
                      return;
                    }
                    setValue('deep_think_llm', v);
                  }}
                >
                  <SelectTrigger className="bg-muted/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(modelsByProvider).map(([provider, providerModels]) => (
                      <div key={provider}>
                        <div className="px-2 py-1.5 text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-wider border-b border-border/40">{provider}</div>
                        {providerModels.map((m) => {
                          const locked = isLockedModel(m.id);
                          return (
                            <SelectItem
                              key={m.id}
                              value={m.id}
                              className={locked ? 'opacity-60' : ''}
                            >
                              <span className="flex items-center justify-between gap-2">
                                {m.label}
                                {locked && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    <Lock className="h-3 w-3" /> Pro
                                  </span>
                                )}
                              </span>
                            </SelectItem>
                          );
                        })}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="flex items-center gap-1.5 text-sm font-semibold">
                <StickyNote className="h-3.5 w-3.5" /> Optional Notes
              </Label>
              <Textarea
                id="notes"
                placeholder="Any context you want the agents to consider (e.g. earnings tomorrow, sector rotation…)"
                className="min-h-[70px] bg-muted/30"
                disabled={running}
                {...register('notes')}
              />
            </div>
          </GlassCard>
        </motion.div>

        {/* run button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="sticky bottom-4 z-10"
        >
          <GlassCard className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold">Ready to run</div>
                <div className="text-xs text-muted-foreground">
                  Press <kbd className="rounded border border-border bg-muted px-1 text-[10px]">R</kbd> or click below
                </div>
              </div>
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 px-8"
              disabled={running}
            >
              {running ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Starting…
                </>
              ) : (
                <>
                  <SparklesIcon className="mr-2 h-5 w-5" /> Run Analysis
                </>
              )}
            </Button>
          </GlassCard>
        </motion.div>
      </form>

      <AlertDialog open={proPopup !== null} onOpenChange={(open) => !open && setProPopup(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" /> {proPopup ?? 'Pro Feature'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              You are not a pro user. Upgrade to Pro to unlock this feature.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setProPopup(null)}>Got it</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

