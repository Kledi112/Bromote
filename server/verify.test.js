import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openTestDb } from "./db.js";
import { createApp } from "./app.js";
import { encryptToken } from "./crypto.js";

async function startApp(db, fetchImpl) {
  const app = createApp({ db, fetchImpl });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  return { base: `http://127.0.0.1:${port}`, close: () => server.close() };
}

describe("api: full genesis verify happy path (mocked X)", () => {
  it("verify awards credits atomically and second attempt is rejected", async () => {
    const db = openTestDb();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run(now, "2099-01-01T00:00:00.000Z", now, now);

    const startedAt = new Date(Date.now() - 60 * 1000).toISOString();
    const uinfo = db
      .prepare(
        `INSERT INTO users (x_user_id, x_username, x_display_name, x_profile_image_url, x_connected_at, genesis_status, genesis_started_at, created_at, updated_at)
         VALUES ('x-happy', 'happyfounder', 'Happy Founder', NULL, ?, 'in_progress', ?, ?, ?)`
      )
      .run(now, startedAt, now, now);
    const userId = uinfo.lastInsertRowid;
    db.prepare(
      `INSERT INTO oauth_accounts (user_id, access_token_enc, refresh_token_enc, scope, expires_at, updated_at)
       VALUES (?, ?, NULL, 'users.read tweet.read', ?, ?)`
    ).run(userId, encryptToken("user-access-token"), "2099-01-01T00:00:00.000Z", now);
    db.prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES ('sid-happy', ?, ?, ?)")
      .run(userId, now, "2099-01-01T00:00:00.000Z");

    const postCreated = new Date().toISOString();
    const mockFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        data: { id: "777001", author_id: "x-happy", text: "Just joined Bromote - getting in early as a founder https://bromote.app/ 🚀", created_at: postCreated },
        includes: { users: [{ id: "x-happy", username: "happyfounder" }] },
      }),
    });

    const { base, close } = await startApp(db, mockFetch);
    try {
      const res = await fetch(`${base}/api/genesis/verify`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: "bromote_sid=sid-happy" },
        body: JSON.stringify({ postUrl: "https://x.com/happyfounder/status/777001" }),
      });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.ok, true);
      assert.equal(body.reward, 250);

      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      assert.equal(user.genesis_credits, 250);
      const pool = db.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
      assert.equal(pool.remaining_credits, 4750);

      // Second attempt must be rejected (duplicate redemption).
      const res2 = await fetch(`${base}/api/genesis/verify`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: "bromote_sid=sid-happy" },
        body: JSON.stringify({ postUrl: "https://x.com/happyfounder/status/777001" }),
      });
      assert.equal(res2.status, 409);
      const pool2 = db.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
      assert.equal(pool2.remaining_credits, 4750); // unchanged
    } finally {
      close();
    }
  });
});

describe("api: verify-auto + skip (mocked X)", () => {
  async function setup() {
    const db = openTestDb();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run(now, "2099-01-01T00:00:00.000Z", now, now);
    const startedAt = new Date(Date.now() - 60 * 1000).toISOString();
    const uinfo = db
      .prepare(
        `INSERT INTO users (x_user_id, x_username, x_display_name, x_profile_image_url, x_connected_at, genesis_status, genesis_started_at, created_at, updated_at)
         VALUES ('x-auto', 'autofounder', 'Auto Founder', NULL, ?, 'in_progress', ?, ?, ?)`
      )
      .run(now, startedAt, now, now);
    const userId = uinfo.lastInsertRowid;
    db.prepare(
      `INSERT INTO oauth_accounts (user_id, access_token_enc, refresh_token_enc, scope, expires_at, updated_at)
       VALUES (?, ?, NULL, 'users.read tweet.read', ?, ?)`
    ).run(userId, encryptToken("user-access-token"), "2099-01-01T00:00:00.000Z", now);
    db.prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES ('sid-auto', ?, ?, ?)")
      .run(userId, now, "2099-01-01T00:00:00.000Z");
    return { db, userId };
  }

  it("verify-auto finds the fresh Bromote post and awards credits", async () => {
    const { db, userId } = await setup();
    const postCreated = new Date().toISOString();
    const mockFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        data: [
          { id: "888001", author_id: "x-auto", text: "Just joined Bromote - early founder https://bromote.app/ 🚀", created_at: postCreated, public_metrics: { impression_count: 5000 } },
          { id: "888000", author_id: "x-auto", text: "good morning", created_at: postCreated, public_metrics: { impression_count: 4000 } },
        ],
      }),
    });
    const { base, close } = await startApp(db, mockFetch);
    try {
      const res = await fetch(`${base}/api/genesis/verify-auto`, {
        method: "POST",
        headers: { cookie: "bromote_sid=sid-auto" },
      });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.ok, true);
      assert.equal(body.reward, 250); // avg 4500 views → top tier
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      assert.equal(user.genesis_credits, 250);
      assert.equal(user.genesis_reward, 250); // tier stored inline, no extra X call
      assert.equal(Math.round(user.genesis_avg_views), 4500);
    } finally {
      close();
    }
  });

  it("verify-auto awards the low tier for quiet accounts", async () => {
    const { db, userId } = await setup();
    const postCreated = new Date().toISOString();
    const mockFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        data: [
          { id: "888002", author_id: "x-auto", text: "Joined today https://bromote.app/", created_at: postCreated, public_metrics: { impression_count: 120 } },
        ],
      }),
    });
    const { base, close } = await startApp(db, mockFetch);
    try {
      const res = await fetch(`${base}/api/genesis/verify-auto`, {
        method: "POST",
        headers: { cookie: "bromote_sid=sid-auto" },
      });
      assert.equal(res.status, 200);
      assert.equal((await res.json()).reward, 50);
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      assert.equal(user.genesis_credits, 50);
      const pool = db.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
      assert.equal(pool.remaining_credits, 4950); // pool moves by tier, not flat 250
    } finally {
      close();
    }
  });

  it("score stores the tier once - second call costs no X request", async () => {
    const { db, userId } = await setup();
    let calls = 0;
    let lastUrl = "";
    const mockFetch = async (url) => {
      calls += 1;
      lastUrl = String(url);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: [{ id: "t1", author_id: "x-auto", text: "old post", created_at: new Date().toISOString(), public_metrics: { impression_count: 800 } }],
        }),
      };
    };
    const { base, close } = await startApp(db, mockFetch);
    try {
      const r1 = await (await fetch(`${base}/api/genesis/score`, { method: "POST", headers: { cookie: "bromote_sid=sid-auto" } })).json();
      assert.equal(r1.reward, 100);
      assert.equal(r1.cached, false);
      const r2 = await (await fetch(`${base}/api/genesis/score`, { method: "POST", headers: { cookie: "bromote_sid=sid-auto" } })).json();
      assert.equal(r2.reward, 100);
      assert.equal(r2.cached, true);
      assert.equal(calls, 1); // second score served from DB
      assert.ok(lastUrl.includes("exclude="), "timeline request excludes replies/retweets");
      // Forced refresh spends one more read and re-scores.
      const r3 = await (
        await fetch(`${base}/api/genesis/score`, {
          method: "POST",
          headers: { "content-type": "application/json", cookie: "bromote_sid=sid-auto" },
          body: JSON.stringify({ refresh: true }),
        })
      ).json();
      assert.equal(r3.reward, 100);
      assert.equal(r3.cached, false);
      assert.equal(calls, 2);
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      assert.equal(user.genesis_reward, 100);
    } finally {
      close();
    }
  });

  it("verify-auto reports no match when the timeline has nothing eligible", async () => {
    const { db } = await setup();
    const mockFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({ data: [{ id: "1", author_id: "x-auto", text: "good morning", created_at: new Date().toISOString() }] }),
    });
    const { base, close } = await startApp(db, mockFetch);
    try {
      const res = await fetch(`${base}/api/genesis/verify-auto`, {
        method: "POST",
        headers: { cookie: "bromote_sid=sid-auto" },
      });
      assert.equal(res.status, 404);
      const body = await res.json();
      assert.equal(body.code, "NO_MATCHING_POST");
    } finally {
      close();
    }
  });

  it("skip marks the user skipped with zero credits; claim path still open", async () => {
    const { db, userId } = await setup();
    const { base, close } = await startApp(db);
    try {
      const res = await fetch(`${base}/api/genesis/skip`, {
        method: "POST",
        headers: { cookie: "bromote_sid=sid-auto" },
      });
      assert.equal(res.status, 200);
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      assert.equal(user.genesis_status, "skipped");
      assert.equal(user.genesis_credits, 0);
      const reds = db.prepare("SELECT COUNT(*) c FROM genesis_redemptions").get().c;
      assert.equal(reds, 0);
    } finally {
      close();
    }
  });
});
