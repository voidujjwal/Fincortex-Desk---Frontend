'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowUp, ChevronDown, CircleSlash, AlertTriangle, SearchX, RotateCcw } from 'lucide-react';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { GlassCard } from '@/components/shared/glass-card';
import { EASE_OUT } from '@/components/shared/motion';
import { AgentPanel } from '@/components/analysis/agent-panel';
import { DebateCard } from '@/components/analysis/debate-card';
import { TraderCard } from '@/components/analysis/trader-card';
import { RiskManagerCard } from '@/components/analysis/risk-manager-card';
import { VerdictCard } from '@/components/analysis/verdict-card';
import { RunPipeline, type PipelineStage, type StageState } from '@/components/analysis/run-pipeline';
import { ConnectionIndicator } from '@/components/analysis/connection-indicator';
import { TradingViewWidget } from '@/components/analysis/tradingview-widget';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { getSupabase } from '@/lib/supabase-singleton';
import { useAnalysisStream } from '@/lib/store';
import { AGENT_CONFIG, ANALYST_AGENTS } from '@/lib/constants';
import { getDemoAnalysis } from '@/lib/demo-analysis';
import { buildFullReportMarkdown } from '@/lib/report-export';
import { cn } from '@/lib/utils';
import type {
  Analysis,
  AgentKey,
  AgentOutput,
  AgentStatus,
  DebateOutput,
  TraderOutput,
  RiskManagerOutput,
  SSEEvent,
  VerdictOutput,
} from '@/lib/types';

function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('fincortex-desk-demo-user') !== null;
}

/** md and up gets the resizable report | chart split; phones get one stacked column. */
function useIsDesktop() {
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return desktop;
}

function formatDuration(ms?: number | null) {
  if (!ms || ms < 0) return null;
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
}

function stageOf(...statuses: (AgentStatus | undefined)[]): StageState {
  if (statuses.some((s) => s === 'failed')) return 'failed';
  if (statuses.length && statuses.every((s) => s === 'completed')) return 'done';
  if (statuses.some((s) => s === 'running' || s === 'connecting' || s === 'completed')) return 'running';
  return 'idle';
}

const SHORT: Record<string, string> = {
  technical: 'Technical',
  fundamental: 'Fundamental',
  news: 'News',
  social: 'Social',
};

/** A titled block of the report: the page reads as call, argument, plan, evidence. */
function Section({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className="mt-8 scroll-mt-4" id={id}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id={`${id}-title`} className="text-base font-semibold">
          {title}
        </h2>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  );
}

/** Shown in the call slot when the run did not reach a call. */
function RunStopped({
  kind,
  message,
  ticker,
  market,
}: {
  kind: 'failed' | 'canceled';
  message?: string | null;
  ticker: string;
  market: string;
}) {
  const failed = kind === 'failed';
  const Icon = failed ? AlertTriangle : CircleSlash;
  return (
    <GlassCard className={cn('p-5 md:p-6', failed ? 'border-destructive/40' : 'border-border')}>
      <div className="flex items-start gap-3">
        <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', failed ? 'text-destructive' : 'text-muted-foreground')} aria-hidden />
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{failed ? 'This run stopped before the desk made a call' : 'This run was canceled'}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {failed
              ? message || 'An agent failed and the run could not continue.'
              : 'It was stopped before the desk reached a call.'}{' '}
            Anything the agents finished is kept below.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href={`/new-analysis?ticker=${encodeURIComponent(ticker)}&market=${encodeURIComponent(market)}`}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden /> Run {ticker} again
            </Link>
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}

export default function AnalysisPage() {
  const params = useParams<{ jobId: string }>();
  const router = useRouter();
  const jobId = params.jobId;
  const desktop = useIsDesktop();

  const stream = useAnalysisStream();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [streamDone, setStreamDone] = useState(false);
  const [showCallChip, setShowCallChip] = useState(false);
  const streamRef = useRef<{ close: () => void } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  /** True once the call has been on screen, so a hydrated call never triggers the arrival chip. */
  const hadVerdict = useRef(false);

  function hydrate(data: Partial<Analysis>) {
    if (data.agent_outputs) {
      for (const [key, out] of Object.entries(data.agent_outputs)) {
        stream.setAgent(key, out as AgentOutput);
      }
    }
    if (data.debate && 'bull' in data.debate) stream.setDebate(data.debate as DebateOutput);
    if (data.trader && 'decision' in data.trader) stream.setTrader(data.trader as TraderOutput);
    if (data.risk_manager && 'riskScore' in data.risk_manager)
      stream.setRiskManager(data.risk_manager as RiskManagerOutput);
    if (data.verdict && 'decision' in data.verdict) stream.setVerdict(data.verdict as VerdictOutput);
  }

  // One handler for every stream event, whether from the first connection or a reconnect.
  const handleEvent = useCallback((event: SSEEvent) => {
    const s = useAnalysisStream.getState();
    switch (event.type) {
      case 'start':
        if (event.model) s.initAgent(event.agent, event.model);
        s.setConnection('connected');
        break;
      case 'chunk':
        if (event.content) s.appendAgentContent(event.agent, event.content);
        break;
      case 'progress':
        if (event.progress != null) s.setAgent(event.agent, { progress: event.progress });
        break;
      case 'complete':
        s.setAgent(event.agent, { status: 'completed', progress: 100, completedAt: new Date().toISOString() });
        if (event.data) {
          if (event.agent === 'trader') s.setTrader(event.data as unknown as TraderOutput);
          if (event.agent === 'risk_manager') s.setRiskManager(event.data as unknown as RiskManagerOutput);
          // The final system payload carries the formatted analysis; the backend
          // closes after it, otherwise EventSource would reconnect forever.
          if (event.agent === 'system') {
            const data = event.data as Partial<Analysis>;
            hydrate(data);
            setAnalysis((a) => (a ? { ...a, ...data, status: 'completed' } : a));
            setStreamDone(true);
            streamRef.current?.close();
          }
        }
        break;
      case 'error':
        s.setAgent(event.agent, { status: 'failed', error: event.error });
        break;
      case 'heartbeat':
        s.bumpHeartbeat();
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openStream = useCallback(() => {
    streamRef.current?.close();
    const s = api.streamAnalysis(jobId, {
      onOpen: () => useAnalysisStream.getState().setConnection('connected'),
      onError: () => useAnalysisStream.getState().setConnection('reconnecting'),
      onClose: () => useAnalysisStream.getState().setConnection('disconnected'),
      onEvent: handleEvent,
    });
    streamRef.current = s;
  }, [jobId, handleEvent]);

  // Load the run, then stream only if it is still going.
  useEffect(() => {
    let cancelled = false;
    stream.reset();
    hadVerdict.current = false;
    setStreamDone(false);
    setNotFound(false);

    async function load() {
      let data: Analysis | null = null;
      try {
        if (isDemoMode()) {
          data = getDemoAnalysis(jobId) ?? null;
        } else {
          try {
            data = await api.getAnalysis(jobId);
          } catch {
            const { data: row } = await getSupabase()
              .from('analyses')
              .select('*')
              .eq('id', jobId)
              .maybeSingle();
            data = (row as Analysis) ?? null;
          }
        }
      } catch {
        data = null;
      }
      if (cancelled) return;
      if (!data) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setAnalysis(data);
      hydrate(data);
      if (data.verdict && 'decision' in data.verdict) hadVerdict.current = true;
      setLoading(false);
      const live = (data.status === 'pending' || data.status === 'running') && !isDemoMode();
      if (live) {
        useAnalysisStream.getState().setConnection('connecting');
        openStream();
      }
    }

    load();
    return () => {
      cancelled = true;
      streamRef.current?.close();
      streamRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  // When the call lands during a live run, bring it into view, or offer to.
  useEffect(() => {
    if (!stream.verdict || hadVerdict.current) return;
    hadVerdict.current = true;
    const el = scrollRef.current;
    if (el && el.scrollTop < 320) el.scrollTo({ top: 0, behavior: 'smooth' });
    else setShowCallChip(true);
  }, [stream.verdict]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !showCallChip) return;
    const onScroll = () => el.scrollTop < 120 && setShowCallChip(false);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [showCallChip]);

  const ticker = analysis?.ticker || '—';
  const market = analysis?.market || 'US';
  const verdict = stream.verdict && 'decision' in stream.verdict ? stream.verdict : null;
  const status = analysis?.status;
  const finished = !!verdict || status === 'completed' || streamDone;
  const stopped = !verdict && (status === 'failed' || status === 'canceled') ? status : null;
  const live = !finished && !stopped;

  const reportMarkdown = useMemo(() => {
    if (!analysis) return '';
    return buildFullReportMarkdown(
      analysis,
      stream.trader && 'decision' in stream.trader ? stream.trader : null,
      stream.riskManager && 'riskScore' in stream.riskManager ? stream.riskManager : null,
      verdict,
      stream.debate && 'bull' in stream.debate ? stream.debate : null
    );
  }, [analysis, stream.trader, stream.riskManager, verdict, stream.debate]);

  // Where the desk is, stage by stage.
  const { stages, stageLabel } = useMemo(() => {
    const a = stream.agents;
    const analystStatuses = ANALYST_AGENTS.map((k) => a[k]?.status);
    const analystsDone = analystStatuses.filter((s) => s === 'completed').length;
    const analysts = stageOf(...analystStatuses);
    const debate: StageState = stream.debate ? 'done' : stageOf(a.debate_bull?.status, a.debate_bear?.status);
    const trader: StageState = stream.trader ? 'done' : stageOf(a.trader?.status);
    const risk: StageState = stream.riskManager ? 'done' : stageOf(a.risk_manager?.status);
    const call: StageState = verdict ? 'done' : risk === 'done' ? 'running' : 'idle';
    const list: PipelineStage[] = [
      { key: 'analysts', label: 'Analysts', detail: `${analystsDone} of ${ANALYST_AGENTS.length}`, state: analysts },
      { key: 'debate', label: 'Bull vs bear', state: debate },
      { key: 'trader', label: 'Trader', state: trader },
      { key: 'risk', label: 'Risk team', state: risk },
      { key: 'call', label: 'The call', state: call },
    ];
    let label = 'Starting the desk…';
    const waiting = ANALYST_AGENTS.filter((k) => a[k]?.status !== 'completed').map((k) => SHORT[k] ?? k);
    if (analysts === 'failed') label = 'An analyst failed. The desk continues with the reports it has.';
    else if (waiting.length && analystStatuses.some(Boolean))
      label = `Analysts are reading the market. Waiting on ${waiting.join(', ')}.`;
    else if (debate !== 'done' && analysts === 'done') label = 'The bull and the bear are arguing it out.';
    else if (trader !== 'done' && debate === 'done') label = 'The trader is drafting a plan.';
    else if (risk !== 'done' && trader === 'done') label = 'The risk team is stress-testing the plan.';
    else if (risk === 'done') label = 'The portfolio manager is making the call.';
    return { stages: list, stageLabel: label };
  }, [stream.agents, stream.debate, stream.trader, stream.riskManager, verdict]);

  const failedAgents = (Object.entries(stream.agents) as [string, AgentOutput][])
    .filter(([, v]) => v.status === 'failed')
    .map(([k]) => AGENT_CONFIG[k as AgentKey]?.label ?? k);

  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push('/history');
  }

  if (loading || desktop === null) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-6" aria-busy="true">
        <div className="mb-6 flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <Skeleton className="h-7 w-40" />
        </div>
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="mt-8 h-6 w-48" />
        <Skeleton className="mt-3 h-56 rounded-xl" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
        <SearchX className="h-8 w-8 text-muted-foreground" aria-hidden />
        <h1 className="mt-4 text-xl font-semibold">We couldn&rsquo;t find this research</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The link may be wrong, or the run belongs to another account.
        </p>
        <div className="mt-6 flex gap-2">
          <Button asChild variant="outline">
            <Link href="/history">Your research</Link>
          </Button>
          <Button asChild>
            <Link href="/new-analysis">Start new research</Link>
          </Button>
        </div>
      </div>
    );
  }

  const runDate = analysis?.created_at
    ? new Date(analysis.created_at).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : null;
  const duration = formatDuration(analysis?.duration_ms);

  const report = (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-5 md:px-6">
      {/* The call, or what the desk is doing to reach it. One slot, so the wait turns into the answer. */}
      <AnimatePresence mode="wait" initial={false}>
        {verdict ? (
          <motion.div key="call" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <VerdictCard
              verdict={verdict}
              ticker={ticker}
              report={reportMarkdown}
              debateWinner={stream.debate?.winner ?? null}
            />
          </motion.div>
        ) : stopped ? (
          <motion.div key="stopped" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <RunStopped kind={stopped} message={analysis?.error_message} ticker={ticker} market={market} />
          </motion.div>
        ) : (
          <motion.div
            key="pipeline"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.18, ease: EASE_OUT } }}
          >
            <RunPipeline stages={stages} label={stageLabel} startedAt={analysis?.created_at} />
          </motion.div>
        )}
      </AnimatePresence>

      {failedAgents.length > 0 && !stopped && (
        <p className="mt-3 flex items-start gap-2 text-sm text-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {failedAgents.join(', ')} failed. The desk worked from the other reports.
        </p>
      )}

      <Section
        id="debate"
        title="Why: bull vs bear"
        note={stream.debate?.winner ? undefined : live ? 'Starts once the analysts finish' : undefined}
      >
        <DebateCard
          debate={stream.debate}
          liveBull={stream.agents.debate_bull}
          liveBear={stream.agents.debate_bear}
        />
      </Section>

      <Section id="plan" title="The trade plan and its risk">
        <div className="grid gap-4 xl:grid-cols-2">
          <TraderCard
            trader={stream.trader}
            status={stream.trader ? 'completed' : stream.agents.trader?.status}
            liveText={stream.agents.trader?.content}
            market={market}
            finalDecision={verdict?.decision}
          />
          <RiskManagerCard
            risk={stream.riskManager}
            status={stream.riskManager ? 'completed' : stream.agents.risk_manager?.status}
            liveText={stream.agents.risk_manager?.content}
          />
        </div>
      </Section>

      <Section id="evidence" title="Evidence: the analyst reports" note="Each analyst works alone, before the debate">
        <div className="grid gap-4 xl:grid-cols-2">
          {ANALYST_AGENTS.map((key) => (
            <AgentPanel key={key} agentKey={key} output={stream.agents[key]} />
          ))}
        </div>
      </Section>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-full min-h-0 flex-col">
        {/* header */}
        <header className="flex items-center justify-between gap-3 border-b border-border/60 px-3 py-2.5 md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Button variant="ghost" size="icon" onClick={goBack} aria-label="Back">
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </Button>
            <div className="min-w-0">
              <div className="flex min-w-0 items-baseline gap-2">
                <h1 className="font-mono text-lg font-bold">{ticker}</h1>
                {analysis?.company_name && (
                  <span className="truncate text-sm text-muted-foreground">{analysis.company_name}</span>
                )}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {[market, analysis?.investment_horizon, runDate].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            {finished ? (
              <span className="flex items-center gap-1.5 rounded-full bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
                Run complete{duration ? ` · ${duration}` : ''}
              </span>
            ) : stopped ? (
              <span className="rounded-full bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground">
                {stopped === 'failed' ? 'Run failed' : 'Run canceled'}
              </span>
            ) : (
              <ConnectionIndicator
                connection={stream.connection}
                heartbeat={stream.heartbeat}
                onRetry={openStream}
              />
            )}
          </div>
        </header>

        {/* announce the call to screen readers once, not every streamed token */}
        <p className="sr-only" aria-live="polite">
          {verdict ? `The desk's call on ${ticker}: ${verdict.rating || verdict.decision}, ${verdict.confidence ?? ''}% confidence.` : ''}
        </p>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          {desktop ? (
            <ResizablePanelGroup direction="horizontal" className="h-full">
              <ResizablePanel defaultSize={68} minSize={45}>
                <div ref={scrollRef} className="scrollbar-thin h-full overflow-y-auto">
                  {report}
                </div>
              </ResizablePanel>
              <ResizableHandle withHandle aria-label="Resize the report and chart" />
              <ResizablePanel defaultSize={32} minSize={22}>
                <div className="flex h-full flex-col p-3">
                  <h2 className="sr-only">Price chart</h2>
                  <TradingViewWidget ticker={ticker} market={market} className="h-full" />
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          ) : (
            <div ref={scrollRef} className="h-full overflow-y-auto">
              {report}
              <details className="group mx-4 mb-24 rounded-xl border border-border/60">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium">
                  {ticker} price chart
                  <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden />
                </summary>
                <div className="h-[420px] border-t border-border/60 p-2">
                  <TradingViewWidget ticker={ticker} market={market} className="h-full" />
                </div>
              </details>
            </div>
          )}

          {/* the call arrived while the reader was deep in a report */}
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex justify-center">
            <AnimatePresence>
              {showCallChip && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  onClick={() => {
                    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    setShowCallChip(false);
                  }}
                  className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden /> The call is in
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
