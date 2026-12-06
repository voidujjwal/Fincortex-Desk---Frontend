/*
  Live run events and single counting of daily usage

  1. The analysis_events.agent column (enum agent_name) only accepted the
     four analysts plus bull, bear, trader and risk. Live progress also
     reports system, research manager, the three risk analysts and the
     portfolio manager, and those events were rejected.

  2. A trigger on analyses (created outside these migrations) added one to
     usage on every insert and took one away on every delete. Runs are now
     counted by claim_daily_run before the row is inserted, so each run
     was charged twice, and deleting an analysis gave a run back. Any
     trigger on analyses whose function touches usage is dropped.

  3. Today's usage counts are recomputed from the runs that were charged
     and not refunded.

  Safe to run more than once.
*/

-- 1. agent_name values ------------------------------------------------------

ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'system';
ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'debate_bull';
ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'debate_bear';
ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'research_manager';
ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'risk_aggressive';
ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'risk_neutral';
ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'risk_conservative';
ALTER TYPE public.agent_name ADD VALUE IF NOT EXISTS 'risk_manager';

-- 2. usage triggers on analyses -------------------------------------------

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT tg.tgname
    FROM pg_trigger tg
    JOIN pg_proc p ON p.oid = tg.tgfoid
    WHERE tg.tgrelid = 'public.analyses'::regclass
      AND NOT tg.tgisinternal
      AND p.prosrc ILIKE '%usage%'
  LOOP
    RAISE NOTICE 'Dropping usage trigger % on public.analyses', t.tgname;
    EXECUTE format('DROP TRIGGER %I ON public.analyses', t.tgname);
  END LOOP;
END
$$;

-- 3. recount today ----------------------------------------------------------

UPDATE public.usage u
SET analysis_count = (
      SELECT count(*)
      FROM public.analyses a
      WHERE a.user_id = u.user_id
        AND a.usage_date = u.date
        AND NOT a.usage_refunded
    ),
    updated_at = now()
WHERE u.date = (now() AT TIME ZONE 'utc')::date;
