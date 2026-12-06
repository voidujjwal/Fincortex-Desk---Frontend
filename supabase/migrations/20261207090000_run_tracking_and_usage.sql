/*
  Run tracking and an atomic daily limit.

  1. analyses gets the fields the New Analysis form collects (investment
     horizon, notes), why a run failed, which agent it was on, token use,
     an estimated cost, and time per agent.
  2. usage gets one row per user per UTC day, and two functions the backend
     calls to count a run and to give one back:
       claim_daily_run(user, day, limit) -> new count, or NULL at the limit
       refund_daily_run(user, day)
     The check and the write happen in one statement, so parallel requests
     cannot both get under the limit.

  Only the backend (service role) may call the functions.
  Safe to run more than once.
*/

-- 1. analyses ---------------------------------------------------------------

ALTER TABLE public.analyses
  ADD COLUMN IF NOT EXISTS investment_horizon text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS error_code text,
  ADD COLUMN IF NOT EXISTS error_message text,
  ADD COLUMN IF NOT EXISTS failed_stage text,
  ADD COLUMN IF NOT EXISTS input_tokens integer,
  ADD COLUMN IF NOT EXISTS output_tokens integer,
  ADD COLUMN IF NOT EXISTS cost_usd numeric(12, 6),
  ADD COLUMN IF NOT EXISTS token_usage jsonb,
  ADD COLUMN IF NOT EXISTS agent_timings jsonb,
  ADD COLUMN IF NOT EXISTS usage_date date,
  ADD COLUMN IF NOT EXISTS usage_refunded boolean NOT NULL DEFAULT false;

-- Finding a user's active runs, and stuck runs after a restart.
CREATE INDEX IF NOT EXISTS analyses_status_idx ON public.analyses (status)
  WHERE status IN ('pending', 'running');

-- 2. usage ------------------------------------------------------------------

-- Merge any duplicate (user, day) rows before adding the unique index.
WITH duplicates AS (
  DELETE FROM public.usage u
  WHERE (u.user_id, u.date) IN (
    SELECT user_id, date FROM public.usage GROUP BY user_id, date HAVING count(*) > 1
  )
  RETURNING u.user_id, u.date, u.analysis_count, u.created_at
)
INSERT INTO public.usage (user_id, date, analysis_count, created_at, updated_at)
  SELECT user_id, date, sum(analysis_count)::integer, min(created_at), now()
  FROM duplicates
  GROUP BY user_id, date;

CREATE UNIQUE INDEX IF NOT EXISTS usage_user_id_date_key ON public.usage (user_id, date);

CREATE OR REPLACE FUNCTION public.claim_daily_run(p_user_id uuid, p_date date, p_limit integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  IF p_limit IS NOT NULL AND p_limit <= 0 THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.usage AS u (user_id, date, analysis_count, created_at, updated_at)
  VALUES (p_user_id, p_date, 1, now(), now())
  ON CONFLICT (user_id, date) DO UPDATE
    SET analysis_count = u.analysis_count + 1,
        updated_at = now()
    WHERE p_limit IS NULL OR u.analysis_count < p_limit
  RETURNING u.analysis_count INTO v_count;

  RETURN v_count;  -- NULL when the limit was already reached
END;
$$;

CREATE OR REPLACE FUNCTION public.refund_daily_run(p_user_id uuid, p_date date)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.usage
  SET analysis_count = greatest(analysis_count - 1, 0),
      updated_at = now()
  WHERE user_id = p_user_id AND date = p_date;
$$;

REVOKE ALL ON FUNCTION public.claim_daily_run(uuid, date, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.refund_daily_run(uuid, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_daily_run(uuid, date, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.refund_daily_run(uuid, date) TO service_role;

-- PostgREST picks up the new functions and columns.
NOTIFY pgrst, 'reload schema';
