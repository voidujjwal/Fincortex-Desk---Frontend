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
} from '@/lib/types';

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

  // SSE streaming (skip in demo mode — data is pre-loaded)
  useEffect(() => {
    if (isDemoMode()) {
      stream.setConnection('connected');
      return;
    }

    stream.reset();

    const s = api.streamAnalysis(jobId, {
      onOpen: () => stream.setConnection('connected'),
      onError: () => stream.setConnection('reconnecting'),
      onClose: () => stream.setConnection('disconnected'),
      onEvent: (event) => {
        switch (event.type) {
          case 'start':
            if (event.model) stream.initAgent(event.agent, event.model);
            stream.setConnection('connected');
            break;
          case 'chunk':
            if (event.content) stream.appendAgentContent(event.agent, event.content);
            break;
          case 'progress':
            if (event.progress != null) {
              stream.setAgent(event.agent, { progress: event.progress });
            }
            break;
          case 'complete':
            stream.setAgent(event.agent, {
              status: 'completed',
              progress: 100,
              completedAt: new Date().toISOString(),
            });
            // handle special payloads
            if (event.agent === 'debate_bull' || event.agent === 'debate_bear') {
              // debate assembled on complete of either side
            }
            if (event.data) {
              if (event.agent === 'trader') {
                stream.setTrader(event.data as unknown as TraderOutput);
              }
              if (event.agent === 'risk_manager') {
                stream.setRiskManager(event.data as unknown as RiskManagerOutput);
              }
              // final system payload carries the fully formatted analysis;
              // hydrate every section and stop the stream (backend closes
              // after this event, otherwise EventSource auto-reconnects forever)
              if (event.agent === 'system') {
                const data = event.data as Partial<Analysis>;
                if (data.debate && 'bull' in data.debate)
                  stream.setDebate(data.debate as DebateOutput);
                if (data.trader && 'decision' in data.trader)
                  stream.setTrader(data.trader as TraderOutput);
                if (data.risk_manager && 'riskScore' in data.risk_manager)
                  stream.setRiskManager(data.risk_manager as RiskManagerOutput);
                if (data.verdict && 'decision' in data.verdict)
                  stream.setVerdict(data.verdict as VerdictOutput);
                if (data.agent_outputs) {
                  for (const [key, out] of Object.entries(data.agent_outputs)) {
                    stream.setAgent(key, out as AgentOutput);
                  }
                }
                streamRef.current?.close();
              }
            }
            break;
          case 'error':
            stream.setAgent(event.agent, {
              status: 'failed',
              error: event.error,
            });
            stream.setError(event.error || 'Agent failed');
            break;
          case 'heartbeat':
            stream.bumpHeartbeat();
            break;
        }
      },
    });

    streamRef.current = s;
    return () => s.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  async function handleSave() {
    if (isDemoMode()) {
      toast.success('Demo analysis saved (demo mode — no persistence)');
      return;
    }
    const supabase = getSupabase();
    const riskLevelRaw = stream.verdict?.riskLevel || analysis?.risk_level;
    await supabase.from('analyses').upsert({
      id: jobId,
      ticker: analysis?.ticker,
      status: 'completed',
      decision: stream.verdict?.decision || analysis?.decision,
      confidence: stream.verdict?.confidence || analysis?.confidence,
      risk_level:
        typeof riskLevelRaw === 'string'
          ? riskLevelRaw.toLowerCase()
          : riskLevelRaw,
      agent_outputs: stream.agents,
      debate: stream.debate,
      trader: stream.trader,
      risk_manager: stream.riskManager,
      verdict: stream.verdict,
      completed_at: new Date().toISOString(),
    });
  }

  function handleRetry() {
    streamRef.current?.close();
    stream.reset();
    // re-open
    const s = api.streamAnalysis(jobId, {
      onOpen: () => stream.setConnection('connected'),
      onError: () => stream.setConnection('reconnecting'),
      onClose: () => stream.setConnection('disconnected'),
      onEvent: (event) => {
        if (event.type === 'chunk' && event.content) {
          stream.appendAgentContent(event.agent, event.content);
        }
        if (event.type === 'start' && event.model) {
          stream.initAgent(event.agent, event.model);
        }
        if (event.type === 'complete') {
          stream.setAgent(event.agent, { status: 'completed', progress: 100 });
          if (event.agent === 'system' && event.data) {
            const data = event.data as Partial<Analysis>;
            if (data.debate && 'bull' in data.debate)
              stream.setDebate(data.debate as DebateOutput);
            if (data.trader && 'decision' in data.trader)
              stream.setTrader(data.trader as TraderOutput);
            if (data.risk_manager && 'riskScore' in data.risk_manager)
              stream.setRiskManager(data.risk_manager as RiskManagerOutput);
            if (data.verdict && 'decision' in data.verdict)
              stream.setVerdict(data.verdict as VerdictOutput);
            if (data.agent_outputs) {
              for (const [key, out] of Object.entries(data.agent_outputs)) {
                stream.setAgent(key, out as AgentOutput);
              }
            }
            streamRef.current?.close();
          }
        }
        if (event.type === 'heartbeat') stream.bumpHeartbeat();
      },
    });
    streamRef.current = s;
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
              {stream.error && (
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
