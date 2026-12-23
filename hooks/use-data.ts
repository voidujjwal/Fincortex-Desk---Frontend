'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getSupabase } from '@/lib/supabase-singleton';
import { useAppStore } from '@/lib/store';
import {
  DEMO_PROFILE,
  DEMO_SETTINGS,
  DEMO_ANALYSES,
  DEMO_MODELS,
  DEMO_DEBATE,
  DEMO_LEARNING,
} from '@/lib/demo-data';
import type { AnalysisRow, LearningSummary, Profile, UserSettings } from '@/lib/types';

/** PostgREST returns ->> values as text. */
function toScore(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.round(n) : null;
}

function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('fincortex-desk-demo-user') !== null;
}

export function useModels() {
  const setSettings = useAppStore((s) => s.setSettings);
  return useQuery({
    queryKey: ['models'],
    queryFn: async () => {
      if (isDemoMode()) {
        return DEMO_MODELS;
      }
      try {
        const models = await api.getModels();
        return models;
      } catch {
        return DEMO_MODELS;
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      if (isDemoMode()) {
        return DEMO_PROFILE;
      }
      try {
        const supabase = getSupabase();
        const { data } = await supabase.auth.getUser();
        const id = data.user?.id;
        if (!id) return null;
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', id)
          .maybeSingle();
        return profile as Profile | null;
      } catch {
        return null;
      }
    },
  });
}

export function useUserSettings() {
  return useQuery({
    queryKey: ['user-settings'],
    queryFn: async () => {
      if (isDemoMode()) {
        return DEMO_SETTINGS;
      }
      try {
        const supabase = getSupabase();
        const { data } = await supabase.auth.getUser();
        const id = data.user?.id;
        if (!id) return null;
        const { data: settings } = await supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', id)
          .maybeSingle();
        return settings as UserSettings | null;
      } catch {
        return null;
      }
    },
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<UserSettings>) => {
      if (isDemoMode()) {
        return { ...DEMO_SETTINGS, ...patch };
      }
      const supabase = getSupabase();
      const { data } = await supabase.auth.getUser();
      const id = data.user?.id;
      if (!id) throw new Error('Not authenticated');
      const { data: updated, error } = await supabase
        .from('user_settings')
        .upsert({ user_id: id, ...patch, updated_at: new Date().toISOString() })
        .select()
        .maybeSingle();
      if (error) throw error;
      return updated as UserSettings;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['user-settings'] }),
  });
}

export function useRecentAnalyses(limit = 5) {
  return useQuery({
    queryKey: ['analyses-recent', limit],
    queryFn: async () => {
      if (isDemoMode()) {
        return DEMO_ANALYSES.slice(0, limit).map((a) => ({ ...a, ...DEMO_DEBATE[a.id] })) as unknown as AnalysisRow[];
      }
      // Errors propagate: a failed load must not look like an empty history.
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('analyses')
        .select(
          'id, ticker, market, analysis_date, status, decision, confidence, risk_level, selected_models, execution_time, created_at, rating:verdict->>rating, bull_score:verdict->>bullScore, bear_score:verdict->>bearScore, debate_winner:debate->>winner'
        )
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return ((data || []) as Record<string, unknown>[]).map((r) => ({
        ...r,
        models_used: Array.isArray(r.selected_models)
          ? r.selected_models
          : r.selected_models && typeof r.selected_models === 'object'
            ? Array.from(new Set(Object.values(r.selected_models as Record<string, string>)))
            : [],
        duration_ms: typeof r.execution_time === 'number' ? r.execution_time * 1000 : null,
        bull_score: toScore(r.bull_score),
        bear_score: toScore(r.bear_score),
      })) as unknown as AnalysisRow[];
    },
    retry: 1,
  });
}

/**
 * Counts over the user's whole history (not the few rows the dashboard lists):
 * total runs, runs today, and average confidence over completed runs that stated one.
 */
export function useAnalysisSummary() {
  return useQuery({
    queryKey: ['analyses-summary'],
    queryFn: async () => {
      type Row = { status: string; decision: string | null; confidence: number | null; created_at: string };
      let rows: Row[];
      let total: number;
      if (isDemoMode()) {
        rows = DEMO_ANALYSES as unknown as Row[];
        total = rows.length;
      } else {
        const supabase = getSupabase();
        const { data, error, count } = await supabase
          .from('analyses')
          .select('status, decision, confidence, created_at', { count: 'exact' })
          .order('created_at', { ascending: false })
          .limit(1000);
        if (error) throw error;
        rows = (data || []) as Row[];
        total = count ?? rows.length;
      }
      // The daily limit resets on the UTC date, so "today" counts in UTC too.
      const todayKey = new Date().toISOString().slice(0, 10);
      const today = rows.filter((r) => new Date(r.created_at).toISOString().slice(0, 10) === todayKey).length;
      const completed = rows.filter((r) => r.status === 'completed');
      const rated = completed.filter((r) => r.confidence != null);
      const avgConfidence = rated.length
        ? Math.round(rated.reduce((s, r) => s + (r.confidence as number), 0) / rated.length)
        : null;
      // The desk's calls over the last 7 days, by direction.
      const weekAgo = Date.now() - 7 * 86400000;
      const week = { BUY: 0, HOLD: 0, SELL: 0 };
      for (const r of completed) {
        const d = (r.decision || '').toUpperCase() as keyof typeof week;
        if (d in week && new Date(r.created_at).getTime() >= weekAgo) week[d] += 1;
      }
      return { total, today, completed: completed.length, rated: rated.length, avgConfidence, week };
    },
    retry: 1,
  });
}

/** How past calls played out once their holding period ended. null when the backend has no learning data. */
export function useLearning() {
  return useQuery({
    queryKey: ['learning'],
    queryFn: async (): Promise<LearningSummary | null> => {
      if (isDemoMode()) return DEMO_LEARNING;
      try {
        return await api.getLearning();
      } catch (err) {
        // 503: self-learning is not set up on this server; nothing to show.
        if ((err as Error & { status?: number }).status === 503) return null;
        throw err;
      }
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

export function useUsage() {
  return useQuery({
    queryKey: ['usage'],
    queryFn: async () => {
      if (isDemoMode()) {
        const today = DEMO_ANALYSES.filter((a) => {
          const d = new Date(a.created_at);
          return d.toDateString() === new Date().toDateString();
        }).length;
        // The demo profile is on Pro, which has no daily limit.
        return { used_today: today, remaining: null, daily_limit: null };
      }
      return api.getUsage();
    },
    refetchInterval: 30_000,
  });
}

export function useAnalyses(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
  sort?: string;
}) {
  return useQuery({
    queryKey: ['analyses', params],
    queryFn: async () => {
      if (isDemoMode()) {
        return { items: DEMO_ANALYSES, total: DEMO_ANALYSES.length };
      }
      return api.listAnalyses(params);
    },
  });
}

export function useDeleteAnalysis() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode()) return;
      return api.deleteAnalysis(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['analyses'] });
      qc.invalidateQueries({ queryKey: ['analyses-recent'] });
    },
  });
}
