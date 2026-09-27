import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { nowIso } from "./crypto.js";

let db = null;

export function isPostgresUrl(url = config.databaseUrl) {
  return /^postgres(ql)?:\/\//i.test(String(url || ""));
}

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

// ---------------------------------------------------------------------------
// SQLite backend (dev + tests). Synchronous better-sqlite3 API, unchanged.
// ---------------------------------------------------------------------------

function openSqliteDatabase(dbPath) {
  let file = String(dbPath || "./data/bromote.db");
  if (file.startsWith("file:")) file = file.slice(5);
  if (file !== ":memory:") {
    const dir = path.dirname(path.resolve(file));
    fs.mkdirSync(dir, { recursive: true });
  }
  const database = new Database(file);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(SCHEMA);
  seedPool(database);
  database.isPostgres = false;
  database.withTransaction = (fn) => {
    // SQLite is single-connection: run the (sync) body directly.
    // awardGenesisSqlite wraps itself in database.transaction() for atomicity.
    return fn(database);
  };
  database.closeDb = () => database.close();
  return database;
}

// ---------------------------------------------------------------------------
// PostgreSQL backend (production - Neon). Async pg pool with a
// `prepare()`-shaped façade so application code stays uniform:
//   await database.prepare("SELECT ... WHERE id = ?").get(id)
// `?` placeholders are translated to $1, $2, … for pg.
// ---------------------------------------------------------------------------

function translatePlaceholders(sql) {
  let i = 0;
  return String(sql).replace(/\?/g, () => `$${(i += 1)}`);
}

function normalizePgRow(row) {
  if (!row || typeof row !== "object") return row;
  // pg returns TIMESTAMPTZ as Date - serialize to ISO strings so the rest of
  // the app (which compares/returns ISO text) behaves identically to SQLite.
  for (const k of Object.keys(row)) {
    if (row[k] instanceof Date) row[k] = row[k].toISOString();
  }
  return row;
}

function statementFor(queryFn, sql) {
  // NOTE: never auto-append RETURNING here. Only statements whose SQL
  // explicitly contains RETURNING get an id back - several tables
  // (oauth_pending, oauth_accounts) have no `id` column, and appending
  // blindly crashed production with 42703 (see users/redemptions INSERTs
  // in app.js, which carry an explicit `RETURNING id` instead).
  const text = translatePlaceholders(sql);
  return {
    async get(...params) {
      const res = await queryFn(text, params);
      return normalizePgRow(res.rows[0] ?? null) || null;
    },
    async all(...params) {
      const res = await queryFn(text, params);
      return res.rows.map(normalizePgRow);
    },
    async run(...params) {
      const res = await queryFn(text, params);
      let lastInsertRowid = null;
      if (res.rows && res.rows[0] != null && res.rows[0].id != null) {
        lastInsertRowid = Number(res.rows[0].id);
      }
      return { lastInsertRowid, changes: typeof res.rowCount === "number" ? res.rowCount : 0 };
    },
  };
}

// Exported for regression tests (stub queryFn, no live database needed).
export { translatePlaceholders, statementFor };

async function createPgDatabase(databaseUrl) {
  const { default: pg } = await import("pg");
  // BIGINT (int8) comes back as text by default - our credit counters are far
  // below 2^53, so parse them as numbers to match the SQLite behavior.
  try {
    const types = pg.types;
    if (types && typeof types.setTypeParser === "function") types.setTypeParser(20, (v) => (v == null ? v : Number(v)));
  } catch {
    // ignore - fall back to Number() coercion at use sites (already in place)
  }
  const pool = new pg.Pool({
    connectionString: databaseUrl,
    max: config.dbPoolMax,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: /localhost|127\.0\.0\.1/.test(String(databaseUrl)) ? undefined : { rejectUnauthorized: true },
  });
  pool.on("error", (err) => console.error(new Date().toISOString(), "[bromote] pg pool error", err.message));
  const database = {
    isPostgres: true,
    _pool: pool,
    prepare(sql) {
      return statementFor((text, params) => pool.query(text, params), sql);
    },
    async withTransaction(fn) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const tx = { isPostgres: true, prepare: (sql) => statementFor((t, p) => client.query(t, p), sql) };
        const out = await fn(tx);
        await client.query("COMMIT");
        return out;
      } catch (e) {
        try {
          await client.query("ROLLBACK");
        } catch {
          // ignore rollback errors
        }
        throw e;
      } finally {
        client.release();
      }
    },
    async closeDb() {
      await pool.end();
    },
  };
  return database;
}

export function openDatabase(dbPath = config.databaseUrl) {
  if (isPostgresUrl(dbPath)) {
    throw new Error(
      "openDatabase() is synchronous and cannot open PostgreSQL. Use openDatabaseAsync() instead."
    );
  }
  return openSqliteDatabase(dbPath);
}

export async function openDatabaseAsync(dbPath = config.databaseUrl) {
  if (isPostgresUrl(dbPath)) {
    const database = await createPgDatabase(String(dbPath));
    await ensurePgPoolSeeded(database);
    return database;
  }
  return openSqliteDatabase(dbPath);
}

async function ensurePgPoolSeeded(database) {
  // Insert-once semantics: if the pool row exists, NEVER touch balances.
  // (Unlike the SQLite dev path, production must not rewrite ends_at or
  // totals on restart - see PART 27.)
  const existing = await database.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
  if (!existing) {
    const now = nowIso();
    await database
      .prepare(
        `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
         VALUES (1, ?, ?, 'active', ?, ?, ?, ?)`
      )
      .run(config.genesisTotal, config.genesisTotal, now, config.genesisEndsAt, now, now);
  }
}

export function seedPool(database) {
  if (database && database.isPostgres) {
    throw new Error("seedPool() is SQLite-only. PostgreSQL seeding happens in migrations / ensurePgPoolSeeded().");
  }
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
      // Column already exists - nothing to do.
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

export async function getDbAsync() {
  if (!db) db = await openDatabaseAsync();
  return db;
}

export async function closeDb() {
  if (db && typeof db.closeDb === "function") await db.closeDb();
  else if (db && typeof db.close === "function") db.close();
  db = null;
}

/** For tests: create an isolated in-memory DB. */
export function openTestDb() {
  const database = new Database(":memory:");
  database.pragma("foreign_keys = ON");
  database.exec(SCHEMA);
  database.isPostgres = false;
  database.withTransaction = (fn) => fn(database);
  database.closeDb = () => database.close();
  return database;
}
