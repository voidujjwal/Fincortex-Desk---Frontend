export type Market = 'US' | 'India' | 'Crypto' | 'Forex';
export type InvestmentHorizon = 'Intraday' | 'Swing' | 'Long Term';
export type Decision = 'BUY' | 'SELL' | 'HOLD';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type AgentKey =
  | 'technical'
  | 'fundamental'
  | 'news'
  | 'social'
  | 'sentiment'
  | 'debate_bull'
  | 'debate_bear'
  | 'trader'
  | 'risk_manager';

export type AgentStatus = 'idle' | 'connecting' | 'running' | 'completed' | 'failed';

export type StreamConnection = 'connecting' | 'connected' | 'disconnected' | 'reconnecting';

export interface ModelOption {
  id: string;
  label: string;
  provider: string;
  /** 'free' models are the only ones the Free plan may use. */
  tier?: 'free' | 'pro';
}

export interface ModelsResponse {
  models?: ModelOption[];
  /** Ids of the models the Free plan includes. */
  free_models?: string[];
  defaults?: { quick_think_llm: string; deep_think_llm: string };
  [agent: string]: ModelOption[] | string[] | { quick_think_llm: string; deep_think_llm: string } | undefined;
}

export interface ModelSelection {
  [agent: string]: string;
}

export interface AgentOutput {
  status: AgentStatus;
  model: string;
  content: string;
  progress: number;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface DebateSide {
  status: AgentStatus;
  model: string;
  content: string;
  arguments: string[];
  /** The researcher's stated conviction (CONVICTION: NN%); null if not stated. */
  confidence: number | null;
}

export interface DebateOutput {
  bull: DebateSide;
  bear: DebateSide;
  /** From the research manager's DEBATE WINNER line; null if not stated. */
  winner: 'bull' | 'bear' | 'tie' | null;
  summary: string | null;
  judgeDecision?: string;
}

export interface TraderOutput {
  decision: Decision;
  confidence: number | null;
  reasoning: string | null;
  riskReward: string | null;
  timeHorizon: string | null;
  entryPrice?: number;
  targetPrice?: number;
  stopLoss?: number;
  plan?: string;
  judgment?: string;
  report?: string;
}

export interface RiskManagerOutput {
  riskScore: number | null;
  riskLevel: RiskLevel | null;
  portfolioRecommendation: string | null;
  positionSizeSuggestion: string | null;
  warnings: string[];
  judgment?: string;
}

export interface VerdictOutput {
  decision: Decision;
  /** BUY | OVERWEIGHT | HOLD | UNDERWEIGHT | SELL, as the portfolio manager rated it. */
  rating?: string | null;
  confidence: number | null;
  riskLevel: RiskLevel | null;
  summary: string;
  bullScore: number | null;
  bearScore: number | null;
  judgment?: string;
}

export interface Analysis {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  market: Market;
  analysis_date: string;
  investment_horizon: InvestmentHorizon;
  notes: string | null;
  model_selection: ModelSelection;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'canceled';
  decision: Decision | null;
  confidence: number | null;
  risk_score: number | null;
  risk_level: RiskLevel | null;
  summary: string | null;
  agent_outputs: Record<string, AgentOutput>;
  debate: DebateOutput | Record<string, never>;
  trader: TraderOutput | Record<string, never>;
  risk_manager: RiskManagerOutput | Record<string, never>;
  verdict: VerdictOutput | Record<string, never>;
  models_used: string[];
  duration_ms: number | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface AnalysisRow {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  market: Market;
  analysis_date: string;
  investment_horizon: InvestmentHorizon;
  notes: string | null;
  model_selection: ModelSelection;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'canceled';
  decision: Decision | null;
  /** The portfolio manager's 5-level rating (BUY…SELL), when the run stored one. */
  rating?: string | null;
  confidence: number | null;
  risk_score: number | null;
  risk_level: RiskLevel | null;
  summary: string | null;
  agent_outputs: Record<string, AgentOutput>;
  debate: DebateOutput | Record<string, never>;
  trader: TraderOutput | Record<string, never>;
  risk_manager: RiskManagerOutput | Record<string, never>;
  verdict: VerdictOutput | Record<string, never>;
  models_used: string[];
  duration_ms: number | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  /** Bull and bear researchers' stated conviction (0-100), from the verdict. */
  bull_score?: number | null;
  bear_score?: number | null;
  /** Which side the research manager said won the debate. */
  debate_winner?: 'bull' | 'bear' | 'tie' | null;
}

/** How the desk's past calls played out, from GET /api/learning. */
export interface LearningSummary {
  enabled: boolean;
  holding_days: number;
  scored_calls: number;
  lessons: number;
  /** Share of directional (non-Hold) scored calls that made money; null if none yet. */
  hit_rate: number | null;
  avg_position_return_pct: number | null;
  /** Newest scored calls first. Returns are percentages over the holding period. */
  recent?: ScoredCall[];
}

export interface ScoredCall {
  id: string;
  ticker: string;
  analysis_date: string;
  decision: string | null;
  outcome_return_pct: number | null;
  outcome_position_return_pct: number | null;
  outcome_benchmark_return_pct: number | null;
  outcome_exit_date: string | null;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  plan?: 'free' | 'pro' | 'enterprise';
  subscription: 'free' | 'pro' | 'enterprise';
  daily_limit: number | null;
  joined_at: string;
}

export interface UserSettings {
  user_id: string;
  default_models: ModelSelection;
  theme: 'light' | 'dark' | 'system';
  notifications_enabled: boolean;
  streaming_mode: boolean;
  auto_scroll: boolean;
  markdown_rendering: boolean;
  export_format: 'markdown' | 'pdf';
  api_endpoint: string | null;
  updated_at: string;
}

export interface SSEEvent {
  agent: AgentKey | 'system';
  type: 'start' | 'chunk' | 'progress' | 'complete' | 'error' | 'heartbeat';
  content?: string;
  progress?: number;
  model?: string;
  error?: string;
  data?: Record<string, unknown>;
}
