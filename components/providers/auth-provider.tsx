'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabase-singleton';

const DEMO_KEY = 'fincortex-desk-demo-user';
const DEMO_COOKIE = 'ta-demo-session';
// Fired when a demo session starts or ends, so the mounted AuthProvider picks it up
// without a page reload.
const DEMO_EVENT = 'fincortex-demo-session-change';

export interface DemoUser {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
    avatar_url: string;
    email_verified: boolean;
  };
  created_at: string;
}

function getDemoUser(): DemoUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    return raw ? (JSON.parse(raw) as DemoUser) : null;
  } catch {
    return null;
  }
}

function setDemoCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${DEMO_COOKIE}=true; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

function clearDemoCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${DEMO_COOKIE}=; path=/; max-age=0`;
}

export function startDemoSession() {
  const demo: DemoUser = {
    id: 'demo-user-00000000-0000-0000-0000-000000000000',
    email: 'demo@fincortexdesk.ai',
    user_metadata: {
      full_name: 'Demo Trader',
      avatar_url: '',
      email_verified: true,
    },
    created_at: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEMO_KEY, JSON.stringify(demo));
  }
  setDemoCookie();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(DEMO_EVENT));
}

export function clearDemoSession() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(DEMO_KEY);
  }
  clearDemoCookie();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(DEMO_EVENT));
}

interface AuthContextValue {
  user: User | DemoUser | null;
  session: Session | null;
  loading: boolean;
  isDemo: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  isDemo: false,
  signOut: async () => {},
});

// Stable module-level reference — prevents the supabase object from changing
// between renders and triggering infinite useEffect/useMemo re-runs.
const supabase = getSupabase();

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [demoUser, setDemoUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);
  // Guard against React StrictMode double-invoking the effect
  const initialized = useRef(false);

  // Follow demo sessions started or ended after mount (e.g. "Explore Demo" on /login).
  useEffect(() => {
    function sync() {
      setDemoUser(getDemoUser());
      setLoading(false);
    }
    window.addEventListener(DEMO_EVENT, sync);
    return () => window.removeEventListener(DEMO_EVENT, sync);
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    // Check for demo session first
    const demo = getDemoUser();
    if (demo) {
      setDemoUser(demo);
      setLoading(false);
      return;
    }

    let cleanup = () => {};

    async function initAuth() {
      try {
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
      } finally {
        setLoading(false);
      }

      const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
        setSession(newSession);
        setLoading(false);
      });

      cleanup = () => {
        sub.subscription.unsubscribe();
      };
    }

    initAuth();

    return () => cleanup();
  }, []); // supabase is module-level (stable), initialized ref handles StrictMode

  const value = useMemo<AuthContextValue>(
    () => ({
      user: demoUser ?? session?.user ?? null,
      session,
      loading,
      isDemo: !!demoUser,
      signOut: async () => {
        if (demoUser) {
          clearDemoSession();
          setDemoUser(null);
          return;
        }
        await supabase.auth.signOut();
      },
    }),
    [session, loading, demoUser] // supabase removed from deps — it's now a stable constant
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
