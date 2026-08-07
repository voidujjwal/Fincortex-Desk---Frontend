'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AgentOutput,
  AgentStatus,
  DebateOutput,
  RiskManagerOutput,
  StreamConnection,
  TraderOutput,
  VerdictOutput,
  UserSettings,
} from './types';

const DEFAULT_SETTINGS: UserSettings = {
  user_id: '',
  default_models: {},
  theme: 'dark',
  notifications_enabled: true,
  streaming_mode: true,
  auto_scroll: true,
  markdown_rendering: true,
  export_format: 'markdown',
  api_endpoint: null,
  updated_at: new Date().toISOString(),
};

interface AppState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;

  settings: UserSettings;
  setSettings: (s: Partial<UserSettings>) => void;

  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

      settings: DEFAULT_SETTINGS,
      setSettings: (s) =>
        set((state) => ({ settings: { ...state.settings, ...s } })),

      commandOpen: false,
      setCommandOpen: (v) => set({ commandOpen: v }),
    }),
    {
      name: 'fincortex-desk-app',
      partialize: (s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        settings: s.settings,
      }),
    }
  )
);

interface AnalysisStreamState {
  connection: StreamConnection;
  agents: Record<string, AgentOutput>;
  debate: DebateOutput | null;
  trader: TraderOutput | null;
  riskManager: RiskManagerOutput | null;
  verdict: VerdictOutput | null;
  heartbeat: number;
  error: string | null;

  setConnection: (c: StreamConnection) => void;
  setAgent: (key: string, patch: Partial<AgentOutput>) => void;
  initAgent: (key: string, model: string) => void;
  appendAgentContent: (key: string, chunk: string) => void;
  setAgentStatus: (key: string, status: AgentStatus) => void;
  setDebate: (d: DebateOutput) => void;
  setTrader: (t: TraderOutput) => void;
  setRiskManager: (r: RiskManagerOutput) => void;
  setVerdict: (v: VerdictOutput) => void;
  bumpHeartbeat: () => void;
  setError: (e: string | null) => void;
  reset: () => void;
}

export const useAnalysisStream = create<AnalysisStreamState>((set) => ({
  connection: 'disconnected',
  agents: {},
  debate: null,
  trader: null,
  riskManager: null,
  verdict: null,
  heartbeat: 0,
  error: null,

  setConnection: (c) => set({ connection: c }),
  setAgent: (key, patch) =>
    set((s) => ({
      agents: { ...s.agents, [key]: { ...s.agents[key], ...patch } },
    })),
  initAgent: (key, model) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [key]: {
          status: 'connecting',
          model,
          content: '',
          progress: 0,
          startedAt: new Date().toISOString(),
        },
      },
    })),
  appendAgentContent: (key, chunk) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [key]: {
          ...(s.agents[key] || { status: 'running', model: '', content: '', progress: 0 }),
          content: (s.agents[key]?.content || '') + chunk,
          status: 'running',
        },
      },
    })),
  setAgentStatus: (key, status) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [key]: { ...(s.agents[key] || { model: '', content: '', progress: 0 }), status },
      },
    })),
  setDebate: (d) => set({ debate: d }),
  setTrader: (t) => set({ trader: t }),
  setRiskManager: (r) => set({ riskManager: r }),
  setVerdict: (v) => set({ verdict: v }),
  bumpHeartbeat: () => set((s) => ({ heartbeat: s.heartbeat + 1 })),
  setError: (e) => set({ error: e }),
  reset: () =>
    set({
      connection: 'disconnected',
      agents: {},
      debate: null,
      trader: null,
      riskManager: null,
      verdict: null,
      heartbeat: 0,
      error: null,
    }),
}));
