/**
 * Production-safe PostgreSQL migrations.
 *   npm run db:migrate   apply pending migrations (tracked in schema_migrations)
 *   npm run db:status    list applied / pending migrations
 *
 * Never drops tables. Each migration runs once, in filename order, inside a
 * transaction. Refuses to run against SQLite URLs.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import "dotenv/config";

const here = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.resolve(here, "../migrations");

function databaseUrl() {
  const url = process.env.DATABASE_URL || "";
  if (!/^postgres(ql)?:\/\//i.test(url)) {
    console.error("[migrate] DATABASE_URL must be a postgresql:// URL. Refusing to run.");
    process.exit(2);
  }
  return url;
}

async function openPool(url) {
  const { default: pg } = await import("pg");
  try {
    if (pg.types?.setTypeParser) pg.types.setTypeParser(20, (v) => (v == null ? v : Number(v)));
  } catch {
    // ignore
  }
  return new pg.Pool({
    connectionString: url,
    max: 2,
    connectionTimeoutMillis: 15_000,
    ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: true },
  });
}

function listMigrationFiles() {
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

async function appliedVersions(pool) {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  const res = await pool.query("SELECT version FROM schema_migrations ORDER BY version ASC");
  return new Set(res.rows.map((r) => r.version));
}

export async function migrate() {
  const pool = await openPool(databaseUrl());
  try {
    const files = listMigrationFiles();
    if (!files.length) {
      console.log("[migrate] No migration files found.");
      return;
    }
    const applied = await appliedVersions(pool);
    let ran = 0;
    for (const file of files) {
      const version = file.replace(/\.sql$/, "");
      if (applied.has(version)) {
        console.log(`[migrate] ${version}: already applied — skipping`);
        continue;
      }
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [version]);
        await client.query("COMMIT");
        console.log(`[migrate] ${version}: applied`);
        ran += 1;
      } catch (e) {
        try {
          await client.query("ROLLBACK");
        } catch {
          // ignore
        }
        throw e;
      } finally {
        client.release();
      }
    }
    console.log(`[migrate] Done. ${ran} migration(s) applied.`);
  } finally {
    await pool.end();
  }
}

export async function status() {
  const pool = await openPool(databaseUrl());
  try {
    const files = listMigrationFiles();
    const applied = await appliedVersions(pool);
    for (const file of files) {
      const version = file.replace(/\.sql$/, "");
      console.log(`${applied.has(version) ? "applied " : "pending "} ${version}`);
    }
  } finally {
    await pool.end();
  }
}

const cmd = process.argv[2] || "migrate";
if (cmd === "status") {
  status().catch((e) => {
    console.error("[migrate] status failed:", e.message);
    process.exit(1);
  });
} else {
  migrate().catch((e) => {
    console.error("[migrate] failed:", e.message);
    process.exit(1);
  });
}
