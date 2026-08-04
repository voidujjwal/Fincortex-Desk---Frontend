import type { AgentName } from "./enums";
import type { Database } from "./database";

export type ModelConfig = Database["public"]["Tables"]["model_config"]["Row"];
export type ModelConfigInsert = Database["public"]["Tables"]["model_config"]["Insert"];
export type ModelConfigUpdate = Database["public"]["Tables"]["model_config"]["Update"];

/** All agent slots and their assigned model names. */
export type ModelMap = Record<AgentName, string | null>;

/** Form payload for saving model config from the UI. */
export interface ModelConfigFormPayload {
  technical_model: string;
  fundamental_model: string;
  news_model: string;
  social_model: string;
  sentiment_model: string;
  bull_model: string;
  bear_model: string;
  trader_model: string;
  risk_model: string;
}

/** Available LLM model option for the UI dropdown. */
export interface ModelOption {
  id: string;
  label: string;
  provider: "openai" | "anthropic" | "google" | "groq" | "ollama" | "mistral";
  context_window: number;
}