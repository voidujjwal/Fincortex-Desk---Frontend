/*
# Personalized News Feed — Core Schema

Creates the tables for the "News For Your Interest" feature.

## 1. New Tables

### user_interests
- `id` (uuid, PK)
- `user_id` (uuid, NOT NULL, references auth.users, cascade delete)
- `ticker` (text, NOT NULL) — e.g. "AAPL"
- `market` (text, NOT NULL, default 'US') — US | India | Crypto | Forex
- `source` (text, NOT NULL, default 'watchlist') — watchlist | research
- `created_at` (timestamptz, default now())
- UNIQUE (user_id, ticker) — one interest row per user+ticker

The single source of truth for which stocks a user cares about.
Populated whenever a user adds a stock to their watchlist or runs
an analysis on a stock.

### news_cache
- `ticker` (text, PK)
- `news` (jsonb, NOT NULL) — array of {headline, summary, source, url, published_at, sentiment}
- `fetched_at` (timestamptz, default now())

One row per ticker shared across all users. Refreshed every
`NEWS_REFRESH_INTERVAL_HOURS` (default 4) by the backend scheduler
or on-demand when a user clicks refresh.

## 2. Indexes
- user_interests(user_id) — for listing a user's interests

## 3. Security (RLS)
- user_interests: owner-scoped CRUD (authenticated, auth.uid() = user_id)
- news_cache: no RLS — only accessed via the backend service role client
*/

-- User interests table
CREATE TABLE IF NOT EXISTS user_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ticker text NOT NULL,
  market text NOT NULL DEFAULT 'US',
  source text NOT NULL DEFAULT 'watchlist',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, ticker)
);

ALTER TABLE user_interests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_interests" ON user_interests;
CREATE POLICY "select_own_interests" ON user_interests FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_interests" ON user_interests;
CREATE POLICY "insert_own_interests" ON user_interests FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_interests" ON user_interests;
CREATE POLICY "update_own_interests" ON user_interests FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_interests" ON user_interests;
CREATE POLICY "delete_own_interests" ON user_interests FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_user_interests_user_id ON user_interests(user_id);

-- Shared per-ticker news cache (service-role only)
CREATE TABLE IF NOT EXISTS news_cache (
  ticker text PRIMARY KEY,
  news jsonb NOT NULL DEFAULT '[]'::jsonb,
  fetched_at timestamptz NOT NULL DEFAULT now()
);
