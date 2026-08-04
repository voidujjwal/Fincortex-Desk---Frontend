/*
# Trading Research Platform — Core Schema

Creates the database tables for a multi-user AI stock research platform.
Each authenticated user owns their analyses and settings.

## 1. New Tables

### profiles
- `id` (uuid, PK, references auth.users)
- `full_name` (text)
- `avatar_url` (text)
- `subscription` (text, default 'free')
- `daily_limit` (int, default 4)
- `joined_at` (timestamptz, default now())
Public profile data for the authenticated user.

### analyses
- `id` (uuid, PK)
- `user_id` (uuid, NOT NULL, default auth.uid(), references auth.users, cascade delete)
- `ticker` (text, not null) — e.g. "AAPL"
- `market` (text, not null) — US | India | Crypto | Forex
- `analysis_date` (date, not null)
- `investment_horizon` (text, not null) — Intraday | Swing | Long Term
- `notes` (text, nullable)
- `model_selection` (jsonb) — per-agent model selections
- `status` (text, not null, default 'pending') — pending | running | completed | failed
- `decision` (text, nullable) — BUY | SELL | HOLD
- `confidence` (int, nullable) — 0-100
- `risk_level` (text, nullable) — Low | Medium | High
- `risk_score` (int, nullable) — 0-100
- `agent_outputs` (jsonb) — per-agent streaming markdown outputs
- `debate` (jsonb) — bull/bear debate outputs + winner
- `trader` (jsonb) — trader agent recommendation details
- `risk_manager` (jsonb) — risk manager details
- `verdict` (jsonb) — final verdict summary
- `models_used` (jsonb) — list of models used
- `duration_ms` (int, nullable)
- `error_message` (text, nullable)
- `created_at` (timestamptz, default now())
- `completed_at` (timestamptz, nullable)
The central record for each analysis run.

### user_settings
- `user_id` (uuid, PK, references auth.users, cascade delete)
- `default_models` (jsonb) — per-agent default model selections
- `theme` (text, default 'dark')
- `notifications_enabled` (bool, default true)
- `streaming_mode` (bool, default true)
- `auto_scroll` (bool, default true)
- `markdown_rendering` (bool, default true)
- `export_format` (text, default 'markdown') — markdown | pdf
- `api_endpoint` (text, nullable)
- `updated_at` (timestamptz, default now())
Per-user application preferences.

## 2. Indexes
- analyses(user_id) — for listing a user's analyses
- analyses(created_at DESC) — for recent research ordering
- analyses(status) — for filtering

## 3. Security (RLS)
- profiles: owner-scoped CRUD (authenticated, auth.uid() = id)
- analyses: owner-scoped CRUD (authenticated, auth.uid() = user_id)
- user_settings: owner-scoped CRUD (authenticated, auth.uid() = user_id)
- All owner columns default to auth.uid() so inserts succeed even when the client omits the owner.
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  avatar_url text DEFAULT '',
  subscription text NOT NULL DEFAULT 'free',
  daily_limit integer NOT NULL DEFAULT 4,
  joined_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Analyses table
CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  ticker text NOT NULL,
  market text NOT NULL,
  analysis_date date NOT NULL,
  investment_horizon text NOT NULL,
  notes text,
  model_selection jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending',
  decision text,
  confidence integer,
  risk_level text,
  risk_score integer,
  agent_outputs jsonb DEFAULT '{}'::jsonb,
  debate jsonb DEFAULT '{}'::jsonb,
  trader jsonb DEFAULT '{}'::jsonb,
  risk_manager jsonb DEFAULT '{}'::jsonb,
  verdict jsonb DEFAULT '{}'::jsonb,
  models_used jsonb DEFAULT '[]'::jsonb,
  duration_ms integer,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_analyses" ON analyses;
CREATE POLICY "select_own_analyses" ON analyses FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_analyses" ON analyses;
CREATE POLICY "insert_own_analyses" ON analyses FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_analyses" ON analyses;
CREATE POLICY "update_own_analyses" ON analyses FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_analyses" ON analyses;
CREATE POLICY "delete_own_analyses" ON analyses FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analyses_status ON analyses(status);

-- User settings table
CREATE TABLE IF NOT EXISTS user_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  default_models jsonb NOT NULL DEFAULT '{}'::jsonb,
  theme text NOT NULL DEFAULT 'dark',
  notifications_enabled boolean NOT NULL DEFAULT true,
  streaming_mode boolean NOT NULL DEFAULT true,
  auto_scroll boolean NOT NULL DEFAULT true,
  markdown_rendering boolean NOT NULL DEFAULT true,
  export_format text NOT NULL DEFAULT 'markdown',
  api_endpoint text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_settings" ON user_settings;
CREATE POLICY "select_own_settings" ON user_settings FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_settings" ON user_settings;
CREATE POLICY "insert_own_settings" ON user_settings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_settings" ON user_settings;
CREATE POLICY "update_own_settings" ON user_settings FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_settings" ON user_settings;
CREATE POLICY "delete_own_settings" ON user_settings FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
