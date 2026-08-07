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
} from '@/lib/demo-data';
import type { AnalysisRow, Profile, UserSettings } from '@/lib/types';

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
        return DEMO_ANALYSES.slice(0, limit);
      }
      try {
        const supabase = getSupabase();
        const { data } = await supabase
          .from('analyses')
          .select(
            'id, ticker, market, analysis_date, status, decision, confidence, risk_level, selected_models, execution_time, created_at'
          )
          .order('created_at', { ascending: false })
          .limit(limit);
        return ((data || []) as Record<string, unknown>[]).map((r) => ({
          ...r,
          models_used: Array.isArray(r.selected_models)
            ? r.selected_models
            : r.selected_models && typeof r.selected_models === 'object'
              ? Array.from(new Set(Object.values(r.selected_models as Record<string, string>)))
              : [],
          duration_ms: typeof r.execution_time === 'number' ? r.execution_time * 1000 : null,
        })) as unknown as AnalysisRow[];
      } catch {
        return [];
      }
    },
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
        return { used_today: today, remaining: 3, daily_limit: 4 };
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
