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
  confidence: number;
}

export interface DebateOutput {
  bull: DebateSide;
  bear: DebateSide;
  winner: 'bull' | 'bear' | 'tie';
  summary: string;
  judgeDecision?: string;
}

export interface TraderOutput {
  decision: Decision;
  confidence: number;
  reasoning: string;
  riskReward: string;
  timeHorizon: string;
  entryPrice?: number;
  targetPrice?: number;
  stopLoss?: number;
  plan?: string;
  judgment?: string;
  report?: string;
}

export interface RiskManagerOutput {
  riskScore: number;
  riskLevel: RiskLevel;
  portfolioRecommendation: string;
  positionSizeSuggestion: string;
  warnings: string[];
  judgment?: string;
}

export interface VerdictOutput {
  decision: Decision;
  confidence: number;
  riskLevel: RiskLevel;
  summary: string;
  bullScore: number;
  bearScore: number;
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
  agent: AgentKey | 'system';
  type: 'start' | 'chunk' | 'progress' | 'complete' | 'error' | 'heartbeat';
  content?: string;
  progress?: number;
  model?: string;
  error?: string;
  data?: Record<string, unknown>;
}
