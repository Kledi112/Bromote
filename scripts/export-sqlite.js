/**
 * Optional one-way helper: inspect a local SQLite Bromote database and dump
 * its user / redemption / ledger rows as JSON for manual review before a
 * production import.
 *
 *   npm run db:export-sqlite -- ./data/bromote.db
 *
 * NEVER run this against production, and NEVER copy dev OAuth tokens into
 * production — tokens are excluded from the export by design. Import only
 * after human review; for a fresh launch the Genesis pool initialises itself
 * from GENESIS_POOL_TOTAL / GENESIS_ENDS_AT on first migrate.
 */
import Database from "better-sqlite3";

const file = process.argv[2] || "./data/bromote.db";
const db = new Database(file, { readonly: true });

const users = db.prepare("SELECT id, x_user_id, x_username, x_display_name, genesis_status, genesis_started_at, genesis_credits, created_at, updated_at FROM users ORDER BY id").all();
const redemptions = db.prepare("SELECT user_id, x_post_id, reward_amount, status, created_at, verified_at FROM genesis_redemptions ORDER BY id").all();
const txs = db.prepare("SELECT user_id, amount, type, reference_id, created_at FROM credit_transactions ORDER BY id").all();
let pool = null;
try {
  pool = db.prepare("SELECT total_credits, remaining_credits, status, starts_at, ends_at FROM genesis_pool WHERE id = 1").get();
} catch {
  pool = null;
}

console.log(JSON.stringify({ exported_from: file, users, redemptions, transactions: txs, pool }, null, 2));
