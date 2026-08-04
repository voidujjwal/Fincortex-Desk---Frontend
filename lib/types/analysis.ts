import type {
  AnalysisStatus,
  RiskLevel,
  AgentName,
} from "./enums";
import type { Database, Json } from "./database";

// ── Analyses ────────────────────────────────────────────

export type AnalysisRow = Omit<Database['public']['Tables']['analyses']['Row'], 'decision' | 'risk_level' | 'market' | 'investment_horizon' | 'status'> & {
  market: 'US' | 'India' | 'Crypto' | 'Forex';
  investment_horizon: 'Intraday' | 'Swing' | 'Long Term';
  status: AnalysisStatus;
  decision: 'BUY' | 'SELL' | 'HOLD' | null;
  risk_level: 'Low' | 'Medium' | 'High' | 'Critical' | null;
};
export type Analysis = AnalysisRow;
export type AnalysisInsert = Database['public']['Tables']['analyses']['Insert'];
export type AnalysisUpdate = Database['public']['Tables']['analyses']['Update'];

/** Analysis with its agent reports and events joined. */
export interface AnalysisWithRelations extends Analysis {
  agent_reports?: AgentReport[];
  analysis_events?: AnalysisEvent[];
  is_favorited?: boolean;
}

/** Create-analysis request payload from frontend. */
export interface CreateAnalysisRequest {
  ticker: string;
  company_name?: string;
  market?: string;
  model_selection: Record<AgentName, string>;
}

/** Final analysis result returned to frontend. */
export interface AnalysisResult {
  id: string;
  ticker: string;
  status: AnalysisStatus;
  summary: string | null;
  decision: string | null;
  confidence: number | null;
  risk_score: number | null;
  risk_level: RiskLevel | null;
  execution_time: number | null;
  completed_at: string | null;
}

// ── Agent Reports ───────────────────────────────────────

export type AgentReport = Database["public"]["Tables"]["agent_reports"]["Row"];
export type AgentReportInsert = Database["public"]["Tables"]["agent_reports"]["Insert"];
export type AgentReportUpdate = Database["public"]["Tables"]["agent_reports"]["Update"];

/** Agent report with its parent analysis joined. */
export interface AgentReportWithAnalysis extends AgentReport {
  analysis?: Pick<Analysis, "id" | "ticker" | "analysis_date">;
}

// ── Analysis Events ─────────────────────────────────────

export type AnalysisEvent = Database["public"]["Tables"]["analysis_events"]["Row"];
export type AnalysisEventInsert = Database["public"]["Tables"]["analysis_events"]["Insert"];
export type AnalysisEventUpdate = Database["public"]["Tables"]["analysis_events"]["Update"];

/** Realtime event pushed via Supabase channels. */
export interface AnalysisRealtimeEvent {
  eventType: "INSERT" | "UPDATE" | "DELETE";
  new: AnalysisEvent;
  old: AnalysisEvent | null;
}

// ── Dashboard ──────────────────────────────────────────

export type DashboardUserSummary =
  Database["public"]["Views"]["dashboard_user_summary"]["Row"];

export type DashboardUserTopTickers =
  Database["public"]["Views"]["dashboard_user_top_tickers"]["Row"];

/** Shape of `dashboard_stats()` RPC return. */
export interface DashboardStats {
  total_analyses: number;
  analyses_today: number;
  completed_analyses: number;
  pending_analyses: number;
  running_analyses: number;
  favorite_count: number;
  watchlist_count: number;
  remaining_daily_usage: number | null;
}