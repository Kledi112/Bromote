import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openTestDb, translatePlaceholders, statementFor } from "./db.js";

/**
 * Regression tests for the production Postgres crash (42703
 * `column "id" does not exist`): the pg adapter must NEVER auto-append
 * `RETURNING id`, because oauth_pending / oauth_accounts have no id column.
 * Only statements carrying an explicit RETURNING clause yield lastInsertRowid.
 */
describe("pg adapter: no auto-RETURNING", () => {
  function stubPool(capture) {
    return async (text, params) => {
      capture.text = text;
      capture.params = params;
      return { rows: [], rowCount: 1 };
    };
  }

  it("INSERT without RETURNING is sent unchanged (id-less tables safe)", async () => {
    const capture = {};
    const st = statementFor(stubPool(capture), "INSERT INTO oauth_pending (state, code_verifier) VALUES (?, ?)");
    const out = await st.run("s", "v");
    assert.ok(!/returning/i.test(capture.text), `must not append RETURNING, got: ${capture.text}`);
    assert.deepEqual(capture.params, ["s", "v"]);
    assert.equal(out.lastInsertRowid, null);
    assert.equal(out.changes, 1);
  });

  it("INSERT with explicit RETURNING id parses lastInsertRowid", async () => {
    const pool = async () => ({ rows: [{ id: 42 }], rowCount: 1 });
    const st = statementFor(pool, "INSERT INTO users (x_user_id) VALUES (?) RETURNING id");
    const out = await st.run("x-1");
    assert.equal(out.lastInsertRowid, 42);
  });

  it("? placeholders translate to $n in order", () => {
    assert.equal(
      translatePlaceholders("SELECT * FROM t WHERE a = ? AND b = ?"),
      "SELECT * FROM t WHERE a = $1 AND b = $2"
    );
  });
});

describe("sqlite: explicit RETURNING keeps lastInsertRowid", () => {
  it("shared users-style INSERT works via .run()", () => {
    const db = openTestDb();
    const now = new Date().toISOString();
    const info = db
      .prepare(
        `INSERT INTO users (x_user_id, x_username, x_display_name, x_profile_image_url, x_connected_at, genesis_status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'connected', ?, ?) RETURNING id`
      )
      .run("xr-1", "bob", "Bob", null, now, now, now);
    assert.equal(info.changes, 1);
    assert.ok(typeof info.lastInsertRowid === "number");
    const u = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
    assert.equal(u.x_user_id, "xr-1");
  });
});
