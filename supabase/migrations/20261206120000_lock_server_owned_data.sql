/*
# Lock data only the backend may write

Before this migration, a signed-in user could use the public anon key and
their own session to:

- set `profiles.plan` to 'pro' (or raise `daily_limit`) on their own row and
  get paid features for free;
- insert or rewrite their own `analyses` rows, including made-up "completed"
  verdicts. The public landing page lists completed analyses, so a fake call
  would be shown to everyone;
- rewrite or delete their own `usage` rows and reset the free daily limit.

After it:

- profiles: users may insert and update only full_name, avatar_url, email and
  updated_at. plan and daily_limit are written by the backend
  (service role) only.
- analyses: users may read and delete their own rows. Only the backend
  creates them and writes results.
- usage, agent_reports, analysis_events, news_cache: read-only to users
  (where their row-level policies allow reading at all).

The backend uses the service-role key, which these grants do not affect.
Re-running this file is safe.
*/

-- profiles: column-level grants keep plan and daily_limit server-owned.
DO $$
BEGIN
  IF to_regclass('public.profiles') IS NOT NULL THEN
    REVOKE INSERT, UPDATE ON public.profiles FROM anon, authenticated;
    GRANT INSERT (id, full_name, avatar_url, email, updated_at) ON public.profiles TO authenticated;
    GRANT UPDATE (full_name, avatar_url, email, updated_at) ON public.profiles TO authenticated;
  END IF;
END $$;

-- analyses: the backend creates every row and writes every result.
DO $$
BEGIN
  IF to_regclass('public.analyses') IS NOT NULL THEN
    REVOKE INSERT, UPDATE ON public.analyses FROM anon, authenticated;
    DROP POLICY IF EXISTS "insert_own_analyses" ON public.analyses;
    DROP POLICY IF EXISTS "update_own_analyses" ON public.analyses;
  END IF;
END $$;

-- Tables only the backend writes.
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['usage', 'agent_reports', 'analysis_events', 'news_cache'] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON public.%I FROM anon, authenticated', t);
    END IF;
  END LOOP;
END $$;
