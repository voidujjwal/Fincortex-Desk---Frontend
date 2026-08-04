/**
 * Re-exports of all PostgreSQL enum types.
 * Import from here in domain files to avoid circular deps.
 */
export type UserPlan = "free" | "pro" | "enterprise";
export type AnalysisStatus = "pending" | "running" | "completed" | "failed" | "canceled";
export type RiskLevel = "Low" | "Medium" | "High" | "Critical";
export type AgentName =
  | "technical"
  | "fundamental"
  | "news"
  | "social"
  | "sentiment"
  | "bull"
  | "bear"
  | "trader"
  | "risk";
export type UiTheme = "light" | "dark" | "system";
export type NotificationType = "info" | "warning" | "alert" | "success" | "update";

export const USER_PLAN_VALUES: UserPlan[] = ["free", "pro", "enterprise"];
export const ANALYSIS_STATUS_VALUES: AnalysisStatus[] = [
  "pending", "running", "completed", "failed", "canceled",
];
export const RISK_LEVEL_VALUES: RiskLevel[] = ["Low", "Medium", "High", "Critical"];
export const AGENT_NAME_VALUES: AgentName[] = [
  "technical", "fundamental", "news", "social",
  "sentiment", "bull", "bear", "trader", "risk",
];
export const UI_THEME_VALUES: UiTheme[] = ["light", "dark", "system"];
export const NOTIFICATION_TYPE_VALUES: NotificationType[] = [
  "info", "warning", "alert", "success", "update",
];