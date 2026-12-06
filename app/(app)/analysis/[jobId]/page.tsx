'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { GlassCard } from '@/components/shared/glass-card';
import { AgentPanel } from '@/components/analysis/agent-panel';
import { DebateCard } from '@/components/analysis/debate-card';
import { TraderCard } from '@/components/analysis/trader-card';
import { RiskManagerCard } from '@/components/analysis/risk-manager-card';
import { VerdictCard } from '@/components/analysis/verdict-card';
import { ConnectionIndicator } from '@/components/analysis/connection-indicator';
import { TradingViewWidget } from '@/components/analysis/tradingview-widget';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, ArrowLeft, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getSupabase } from '@/lib/supabase-singleton';
import { useAnalysisStream } from '@/lib/store';
import { ANALYST_AGENTS } from '@/lib/constants';
import { getDemoAnalysis } from '@/lib/demo-analysis';
import { buildFullReportMarkdown } from '@/lib/report-export';
import type {
  Analysis,
  AgentOutput,
  DebateOutput,
  TraderOutput,
  RiskManagerOutput,
  VerdictOutput,
  SSEEvent,
} from '@/lib/types';

const STAGE_LABELS: Record<string, string> = {
  technical: 'market analyst',
  social: 'social analyst',
  news: 'news analyst',
  fundamental: 'fundamentals analyst',
  debate_bull: 'bull researcher',
  debate_bear: 'bear researcher',
  research_manager: 'research manager',
  trader: 'trader',
  risk_aggressive: 'aggressive risk analyst',
  risk_neutral: 'neutral risk analyst',
  risk_conservative: 'conservative risk analyst',
  risk_manager: 'portfolio manager',
};

function stageLabel(key: string): string | undefined {
  return STAGE_LABELS[key];
}

function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('fincortex-desk-demo-user') !== null;
}

export default function AnalysisPage() {
  const params = useParams<{ jobId: string }>();
  const router = useRouter();
  const jobId = params.jobId;

  const stream = useAnalysisStream();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const streamRef = useRef<{ close: () => void } | null>(null);

  // load initial analysis record
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        // demo mode: load pre-built demo analysis
        if (isDemoMode()) {
          const demo = getDemoAnalysis(jobId);
          if (!cancelled && demo) {
            setAnalysis(demo);
            hydrateFromAnalysis(demo);
          }
          return;
        }
        // try the backend API first
        const data = await api.getAnalysis(jobId);
        if (!cancelled) {
          setAnalysis(data);
          hydrateFromAnalysis(data);
        }
      } catch {
        // fall back to local supabase record
        try {
          const supabase = getSupabase();
          const { data } = await supabase
            .from('analyses')
            .select('*')
            .eq('id', jobId)
            .maybeSingle();
          if (!cancelled && data) {
            setAnalysis(data as Analysis);
            hydrateFromAnalysis(data as Analysis);
          }
        } catch {
          // ignore — will show empty state
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  function hydrateFromAnalysis(data: Analysis) {
    if (data.agent_outputs) {
      for (const [key, out] of Object.entries(data.agent_outputs)) {
        stream.setAgent(key, out as AgentOutput);
      }
    }
    if (data.debate && 'bull' in data.debate)
      stream.setDebate(data.debate as DebateOutput);
    if (data.trader && 'decision' in data.trader)
      stream.setTrader(data.trader as TraderOutput);
    if (data.risk_manager && 'riskScore' in data.risk_manager)
      stream.setRiskManager(data.risk_manager as RiskManagerOutput);
    if (data.verdict && 'decision' in data.verdict)
      stream.setVerdict(data.verdict as VerdictOutput);
  }

  function handleEvent(event: SSEEvent) {
    switch (event.type) {
      case 'start':
        if (event.model) stream.initAgent(event.agent, event.model);
        stream.setConnection('connected');
        break;
      case 'chunk':
        if (event.content) stream.appendAgentContent(event.agent, event.content);
        break;
      case 'progress':
        if (event.agent === 'system') break;
        stream.setAgent(event.agent, {
          status: 'running',
          ...(event.progress != null ? { progress: event.progress } : {}),
        });
        break;
      case 'complete':
        if (event.agent !== 'system') {
          // Each event carries the agent's whole latest output, so replace
          // rather than append: a reconnect replays events without doubling.
          stream.setAgent(event.agent, {
            status: 'completed',
            progress: 100,
            ...(event.content ? { content: event.content } : {}),
            completedAt: new Date().toISOString(),
          });
          break;
        }
        if (event.data) {
          // The final payload carries the formatted analysis: hydrate every
          // section and stop the stream (otherwise EventSource reconnects).
          const data = event.data as unknown as Analysis;
          setAnalysis(data);
          hydrateFromAnalysis(data);
          streamRef.current?.close();
        }
        break;
      case 'error':
        if (event.agent === 'system') {
          // The run failed. The final payload follows with the stored reason.
          setAnalysis((prev) =>
            prev ? { ...prev, status: 'failed', error_message: event.error ?? prev.error_message } : prev
          );
        } else {
          stream.setAgent(event.agent, { status: 'failed', error: event.error });
        }
        break;
      case 'heartbeat':
        stream.bumpHeartbeat();
        break;
    }
  }

  function openStream() {
    streamRef.current?.close();
    const s = api.streamAnalysis(jobId, {
      onOpen: () => stream.setConnection('connected'),
      onError: () => stream.setConnection('reconnecting'),
      onClose: () => stream.setConnection('disconnected'),
      onEvent: handleEvent,
    });
    streamRef.current = s;
    return s;
  }

  // SSE streaming (skip in demo mode — data is pre-loaded)
  useEffect(() => {
    if (isDemoMode()) {
      stream.setConnection('connected');
      return;
    }
    stream.reset();
    const s = openStream();
    return () => s.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  async function handleSave() {
    // The backend stores every completed analysis with the values the agents
    // produced; the browser never overwrites them.
    if (isDemoMode()) {
      toast.success('Demo analysis saved (demo mode — no persistence)');
    }
  }

  function handleRetry() {
    stream.reset();
    stream.setError(null);
    openStream();
  }

  const ticker = analysis?.ticker || '—';
  const market = analysis?.market || 'US';

  const reportMarkdown = useMemo(() => {
    if (!analysis) return '';
    return buildFullReportMarkdown(
      analysis,
      stream.trader && 'decision' in stream.trader ? stream.trader : null,
      stream.riskManager && 'riskScore' in stream.riskManager ? stream.riskManager : null,
      stream.verdict && 'decision' in stream.verdict ? stream.verdict : null,
      stream.debate && 'bull' in stream.debate ? stream.debate : null
    );
  }, [analysis, stream.trader, stream.riskManager, stream.verdict, stream.debate]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <div className="mb-6 flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* header */}
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push('/history')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-bold">{ticker}</span>
              <span className="rounded-md border border-border bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground">
                {market}
              </span>
              {analysis?.investment_horizon && (
                <span className="text-xs text-muted-foreground">
                  · {analysis.investment_horizon}
                </span>
              )}
            </div>
            {analysis?.notes && (
              <p className="mt-0.5 line-clamp-1 max-w-[52ch] text-xs text-muted-foreground" title={analysis.notes}>
                Your notes: {analysis.notes}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ConnectionIndicator
            connection={stream.connection}
            heartbeat={stream.heartbeat}
            onRetry={handleRetry}
          />
          {stream.connection === 'connected' && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          )}
        </div>
      </div>

      {/* main content — resizable */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* left: agents */}
          <ResizablePanel defaultSize={65} minSize={40}>
            <div className="scrollbar-thin h-full overflow-y-auto px-4 py-4 md:px-6">
              {analysis?.status === 'failed' && (
                <div
                  role="alert"
                  className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-destructive">This analysis didn’t finish</p>
                    <p className="mt-0.5 text-muted-foreground">
                      {analysis.error_message || 'No reason was recorded for this run.'}
                      {analysis.failed_stage && stageLabel(analysis.failed_stage)
                        ? ` It stopped at the ${stageLabel(analysis.failed_stage)}.`
                        : ''}
                      {analysis.usage_refunded ? ' It didn’t count toward today’s limit.' : ''}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => router.push('/new-analysis')}>
                    Start a new analysis
                  </Button>
                </div>
              )}

              {stream.error && analysis?.status !== 'failed' && (
                <div className="mb-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                  {stream.error}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-2 h-7"
                    onClick={handleRetry}
                  >
                    <RotateCcw className="mr-1 h-3 w-3" /> Retry
                  </Button>
                </div>
              )}

              {/* analyst agent panels */}
              <div className="grid gap-4 lg:grid-cols-2">
                {ANALYST_AGENTS.map((key) => (
                  <AgentPanel
                    key={key}
                    agentKey={key}
                    output={stream.agents[key]}
                  />
                ))}
              </div>

              {/* debate */}
              <div className="mt-4">
                <DebateCard debate={stream.debate} />
              </div>

              {/* trader + risk */}
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <TraderCard
                  trader={stream.trader}
                  status={stream.agents.trader?.status}
                />
                <RiskManagerCard
                  risk={stream.riskManager}
                  status={stream.agents.risk_manager?.status}
                />
              </div>

              {/* verdict — scrolls with the report */}
              <div className="mt-4">
                <VerdictCard
                  verdict={stream.verdict}
                  ticker={ticker}
                  report={reportMarkdown}
                  onSave={handleSave}
                  agentStatuses={Object.fromEntries(
                    Object.entries(stream.agents).map(([k, v]) => [k, v.status])
                  )}
                  debateReady={!!stream.debate}
                  traderReady={!!stream.trader}
                  riskReady={!!stream.riskManager}
                />
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* right: TradingView */}
          <ResizablePanel defaultSize={35} minSize={25}>
            <div className="h-full p-1 md:p-10">
              <TradingViewWidget ticker={ticker} market={market} className="h-full" />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
