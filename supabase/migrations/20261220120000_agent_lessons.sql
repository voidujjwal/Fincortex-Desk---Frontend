/*
# Self-learning: score past calls and keep the agents' lessons

Twenty trading days after a completed analysis, the backend looks up what the
stock actually did, asks each deciding agent (bull, bear, research manager,
trader, portfolio manager) to review its own call against that result, and
stores the review here. Later runs for the same user recall the most similar
past lessons before each of those agents speaks.

1. `analyses` gains outcome columns, written by the backend only:
   - `outcome_status`: null until scored; then 'scored', 'no_price' (no price
     history for the ticker) or 'error' (gave up after repeated failures)
   - `outcome_return_pct`: the stock's move from the close on the analysis
     date to the close 20 trading days later, in percent
   - `outcome_position_return_pct`: that move as the call positioned it
     (long for BUY/OVERWEIGHT, short for SELL/UNDERWEIGHT, flat for HOLD)
   - `outcome_benchmark_return_pct`: the market's move over the same days
     (SPY for US tickers, ^NSEI for Indian ones; null for others)
   - `outcome_exit_date`, `outcome_evaluated_at`, `outcome_attempts`,
     `outcome_error`

2. `agent_lessons`: one row per (analysis, role). Users may read their own
   lessons; only the backend (service role) writes them.

Re-running this file is safe.
*/

ALTER TABLE public.analyses
  ADD COLUMN IF NOT EXISTS outcome_status text,
  ADD COLUMN IF NOT EXISTS outcome_return_pct numeric,
  ADD COLUMN IF NOT EXISTS outcome_position_return_pct numeric,
  ADD COLUMN IF NOT EXISTS outcome_benchmark_return_pct numeric,
  ADD COLUMN IF NOT EXISTS outcome_exit_date date,
  ADD COLUMN IF NOT EXISTS outcome_evaluated_at timestamptz,
  ADD COLUMN IF NOT EXISTS outcome_attempts integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS outcome_error text;

-- The learning job looks for completed runs that have not been scored yet.
CREATE INDEX IF NOT EXISTS analyses_outcome_due_idx
  ON public.analyses (analysis_date)
  WHERE status = 'completed' AND outcome_status IS NULL;

CREATE TABLE IF NOT EXISTS public.agent_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  analysis_id uuid NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  ticker text NOT NULL,
  role text NOT NULL CHECK (role IN ('bull', 'bear', 'research_manager', 'trader', 'portfolio_manager')),
  decision text,
  -- The four analyst reports the call was made on; recall matches new runs against it.
  situation text NOT NULL,
  -- The agent's review of its own call, prefixed with the outcome.
  lesson text NOT NULL,
  return_pct numeric,
  position_return_pct numeric,
  model text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (analysis_id, role)
);

CREATE INDEX IF NOT EXISTS agent_lessons_user_created_idx
  ON public.agent_lessons (user_id, created_at DESC);

ALTER TABLE public.agent_lessons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_lessons" ON public.agent_lessons;
CREATE POLICY "select_own_lessons" ON public.agent_lessons FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

REVOKE INSERT, UPDATE, DELETE ON public.agent_lessons FROM anon, authenticated;
