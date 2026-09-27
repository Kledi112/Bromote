-- Bromote migration 001: initial PostgreSQL schema.
-- Mirrors the SQLite data model (users, oauth_accounts, oauth_pending,
-- sessions, genesis_pool, genesis_redemptions, credit_transactions).
-- Applied once via `npm run db:migrate` (tracked in schema_migrations).

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  x_user_id TEXT UNIQUE NOT NULL,
  x_username TEXT NOT NULL,
  x_display_name TEXT NOT NULL,
  x_profile_image_url TEXT,
  x_connected_at TIMESTAMPTZ NOT NULL,
  genesis_status TEXT NOT NULL DEFAULT 'connected',
  genesis_started_at TIMESTAMPTZ,
  genesis_credits BIGINT NOT NULL DEFAULT 0,
  genesis_reward BIGINT,
  genesis_avg_views DOUBLE PRECISION,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  marketing_consented_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_x_user_id ON users(x_user_id);

CREATE TABLE IF NOT EXISTS oauth_accounts (
  user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  access_token_enc TEXT NOT NULL,
  refresh_token_enc TEXT,
  scope TEXT,
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS oauth_pending (
  state TEXT PRIMARY KEY,
  code_verifier TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS genesis_pool (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  total_credits BIGINT NOT NULL,
  remaining_credits BIGINT NOT NULL CHECK (remaining_credits >= 0),
  status TEXT NOT NULL DEFAULT 'active',
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS genesis_redemptions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  x_post_id TEXT UNIQUE NOT NULL,
  reward_amount BIGINT NOT NULL,
  status TEXT NOT NULL DEFAULT 'verified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_redemptions_post ON genesis_redemptions(x_post_id);

CREATE TABLE IF NOT EXISTS credit_transactions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL,
  type TEXT NOT NULL,
  reference_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_tx_user ON credit_transactions(user_id);
