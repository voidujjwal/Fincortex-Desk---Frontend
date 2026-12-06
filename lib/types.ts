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
}

export interface ModelsResponse {
  models?: ModelOption[];
  [agent: string]: ModelOption[] | undefined;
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
  /** null on runs made before the horizon was stored */
  investment_horizon: InvestmentHorizon | null;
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
  /** Why the run failed, safe to show. */
  error_message: string | null;
  error_code?: string | null;
  /** Agent key the run was on when it failed. */
  failed_stage?: string | null;
  /** True when a failed run was given back to the daily limit. */
  usage_refunded?: boolean | null;
  input_tokens?: number | null;
  output_tokens?: number | null;
  cost_usd?: number | null;
  token_usage?: Record<string, AgentTokenUsage> | null;
  agent_timings?: Record<string, number> | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface AgentTokenUsage {
  model: string | null;
  provider: string | null;
  calls: number;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number | null;
}

export interface AnalysisRow {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  market: Market;
  analysis_date: string;
  investment_horizon: InvestmentHorizon | null;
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
  /** An AgentKey, 'system', or a role without its own panel (e.g. research_manager). */
  agent: string;
  type: 'start' | 'chunk' | 'progress' | 'complete' | 'error' | 'heartbeat';
  /** For progress events: 'queued' | 'running'. */
  status?: string;
  content?: string;
  progress?: number;
  model?: string;
  error?: string;
  data?: Record<string, unknown>;
}
