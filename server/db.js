import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { nowIso } from "./crypto.js";

let db = null;

const SCHEMA = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  x_user_id TEXT UNIQUE NOT NULL,
  x_username TEXT NOT NULL,
  x_display_name TEXT NOT NULL,
  x_profile_image_url TEXT,
  x_connected_at TEXT NOT NULL,
  genesis_status TEXT NOT NULL DEFAULT 'connected',
  genesis_started_at TEXT,
  genesis_credits INTEGER NOT NULL DEFAULT 0,
  genesis_reward INTEGER,
  genesis_avg_views REAL,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  marketing_consented_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_x_user_id ON users(x_user_id);

CREATE TABLE IF NOT EXISTS oauth_accounts (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  access_token_enc TEXT NOT NULL,
  refresh_token_enc TEXT,
  scope TEXT,
  expires_at TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth_pending (
  state TEXT PRIMARY KEY,
  code_verifier TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS genesis_pool (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  total_credits INTEGER NOT NULL,
  remaining_credits INTEGER NOT NULL CHECK (remaining_credits >= 0),
  status TEXT NOT NULL DEFAULT 'active',
  starts_at TEXT,
  ends_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS genesis_redemptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  x_post_id TEXT UNIQUE NOT NULL,
  reward_amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'verified',
  created_at TEXT NOT NULL,
  verified_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_redemptions_post ON genesis_redemptions(x_post_id);

CREATE TABLE IF NOT EXISTS credit_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL,
  reference_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tx_user ON credit_transactions(user_id);
`;

export function openDatabase(dbPath = config.databasePath) {
  // Allow DATABASE_URL to be a file path (sqlite). Strip file: prefix if present.
  let file = String(dbPath || "./data/bromote.db");
  if (file.startsWith("file:")) file = file.slice(5);
  // Support in-memory for tests.
  if (file !== ":memory:") {
    const dir = path.dirname(path.resolve(file));
    fs.mkdirSync(dir, { recursive: true });
  }
  const database = new Database(file);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(SCHEMA);
  seedPool(database);
  return database;
}

export function seedPool(database) {
  // Lightweight migration for DBs created before tiered rewards existed.
  for (const col of [
    "genesis_reward INTEGER",
    "genesis_avg_views REAL",
    "first_name TEXT",
    "last_name TEXT",
    "email TEXT",
    "marketing_consent INTEGER NOT NULL DEFAULT 0",
    "marketing_consented_at TEXT",
  ]) {
    try {
      database.prepare(`ALTER TABLE users ADD COLUMN ${col}`).run();
    } catch {
      // Column already exists — nothing to do.
    }
  }
  const now = nowIso();
  const existing = database.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
  if (!existing) {
    database
      .prepare(
        `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
         VALUES (1, ?, ?, 'active', ?, ?, ?, ?)`
      )
      .run(config.genesisTotal, config.genesisTotal, now, config.genesisEndsAt, now, now);
    return;
  }
  // Refresh ends_at from env when explicitly configured (keeps window enforceable).
  if (config.genesisEndsAt && existing.ends_at !== config.genesisEndsAt) {
    database.prepare("UPDATE genesis_pool SET ends_at = ?, updated_at = ? WHERE id = 1").run(config.genesisEndsAt, now);
  }
}

export function getDb() {
  if (!db) db = openDatabase();
  return db;
}

/** For tests: create an isolated in-memory DB. */
export function openTestDb() {
  const database = new Database(":memory:");
  database.pragma("foreign_keys = ON");
  database.exec(SCHEMA);
  return database;
}
