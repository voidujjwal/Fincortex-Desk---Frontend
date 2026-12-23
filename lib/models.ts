import type { ModelOption } from '@/lib/types';

/**
 * Model catalog shown when the backend's /api/models cannot be reached (and in
 * demo mode). Keep in step with TradingAgents/backend/app/models_catalog.py,
 * which is the source of truth: the live list comes from the backend and only
 * includes models whose provider has an API key on the server.
 */

/** The only models the Free plan may use. */
export const FREE_MODEL_IDS = [
  'nvidia/nemotron-3.5-super-vl-120b-a12b',
  'nvidia/nemotron-3.5-lightning-30b-a3b',
];

export const DEFAULT_QUICK_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';
export const DEFAULT_DEEP_MODEL = 'nvidia/nemotron-3.5-super-vl-120b-a12b';

export const MODEL_LIST: ModelOption[] = [
  // NVIDIA (free)
  { id: 'nvidia/nemotron-3.5-super-vl-120b-a12b', label: 'NVIDIA Nemotron 3.5 Super 120B (free)', provider: 'NVIDIA', tier: 'free' },
  { id: 'nvidia/nemotron-3.5-lightning-30b-a3b', label: 'NVIDIA Nemotron 3.5 Lightning 30B - Fast (free)', provider: 'NVIDIA', tier: 'free' },
  // Google
  { id: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash - Fast, capable', provider: 'Google', tier: 'pro' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash Lite - Fastest, low-cost', provider: 'Google', tier: 'pro' },
  { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash Lite - Cost-efficient', provider: 'Google', tier: 'pro' },
  { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash (preview)', provider: 'Google', tier: 'pro' },
];
