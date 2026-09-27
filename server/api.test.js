import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openTestDb } from "./db.js";
import { createApp } from "./app.js";

function seedUser(db, xUserId = "x-1") {
  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO users (x_user_id, x_username, x_display_name, x_profile_image_url, x_connected_at, genesis_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'connected', ?, ?)`
    )
    .run(xUserId, "alice", "Alice Founder", "https://img", now, now, now);
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
  const sid = "sid-" + xUserId;
  db.prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").run(
    sid,
    user.id,
    now,
    "2099-01-01T00:00:00.000Z"
  );
  db.prepare(
    `INSERT INTO oauth_accounts (user_id, access_token_enc, refresh_token_enc, scope, expires_at, updated_at)
     VALUES (?, 'enc-access', NULL, 'users.read tweet.read', ?, ?)`
  ).run(user.id, "2099-01-01T00:00:00.000Z", now);
  return { user, sid };
}

async function startApp(db, fetchImpl) {
  const app = createApp({ db, fetchImpl });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  return { base: `http://127.0.0.1:${port}`, close: () => server.close() };
}

describe("api: auth + genesis", () => {
  it("GET /api/auth/me returns safe fields only (no tokens)", async () => {
    const db = openTestDb();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run("2026-01-01T00:00:00.000Z", "2099-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    const { sid } = seedUser(db);
    const { base, close } = await startApp(db);
    try {
      const res = await fetch(`${base}/api/auth/me`, { headers: { cookie: `bromote_sid=${sid}` } });
      const body = await res.json();
      assert.equal(body.authenticated, true);
      assert.equal(body.user.xUsername, "alice");
      const raw = JSON.stringify(body);
      assert.ok(!raw.includes("enc-access"));
      assert.ok(!raw.toLowerCase().includes("secret"));
    } finally {
      close();
    }
  });

  it("POST /api/genesis/start sets genesis_started_at", async () => {
    const db = openTestDb();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run("2026-01-01T00:00:00.000Z", "2099-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    const { sid, user } = seedUser(db, "x-start");
    const { base, close } = await startApp(db);
    try {
      const res = await fetch(`${base}/api/genesis/start`, {
        method: "POST",
        headers: { cookie: `bromote_sid=${sid}` },
      });
      assert.equal(res.status, 200);
      const u = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
      assert.ok(u.genesis_started_at);
    } finally {
      close();
    }
  });

  it("verify rejects bad URL without touching X", async () => {
    const db = openTestDb();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run("2026-01-01T00:00:00.000Z", "2099-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    const { sid } = seedUser(db, "x-bad");
    let xCalled = false;
    const { base, close } = await startApp(db, async () => {
      xCalled = true;
      return { ok: true, json: async () => ({}) };
    });
    try {
      const res = await fetch(`${base}/api/genesis/verify`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: `bromote_sid=${sid}` },
        body: JSON.stringify({ postUrl: "not-a-url" }),
      });
      assert.equal(res.status, 400);
      assert.equal(xCalled, false);
    } finally {
      close();
    }
  });

  it("callback with invalid state redirects with error (never creates user)", async () => {
    const db = openTestDb();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run("2026-01-01T00:00:00.000Z", "2099-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    const { base, close } = await startApp(db);
    try {
      const res = await fetch(`${base}/api/auth/x/callback?code=abc&state=bogus`, { redirect: "manual" });
      assert.equal(res.status, 302);
      const loc = res.headers.get("location");
      assert.ok(loc.includes("error="));
      const count = db.prepare("SELECT COUNT(*) c FROM users").get().c;
      assert.equal(count, 0);
    } finally {
      close();
    }
  });

  it("contact step stores details + consent, rejects missing opt-in", async () => {
    const db = openTestDb();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run("2026-01-01T00:00:00.000Z", "2099-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    const { sid, user } = seedUser(db, "x-contact");
    const { base, close } = await startApp(db);
    const post = (body) =>
      fetch(`${base}/api/profile/contact`, {
        method: "POST",
        headers: { "content-type": "application/json", cookie: `bromote_sid=${sid}` },
        body: JSON.stringify(body),
      });
    try {
      // No consent → rejected, nothing stored.
      const noConsent = await post({ firstName: "Ada", lastName: "L", email: "a@x.com", consent: false });
      assert.equal(noConsent.status, 400);
      // Bad email → rejected.
      const badMail = await post({ firstName: "Ada", lastName: "L", email: "nope", consent: true });
      assert.equal(badMail.status, 400);
      // Valid → stored with consent timestamp.
      const ok = await post({ firstName: "Ada", lastName: "Lovelace", email: "Ada@X.com", consent: true });
      assert.equal(ok.status, 200);
      const u = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
      assert.equal(u.first_name, "Ada");
      assert.equal(u.email, "ada@x.com");
      assert.equal(u.marketing_consent, 1);
      assert.ok(u.marketing_consented_at);
      // GET reflects completion.
      const got = await (await fetch(`${base}/api/profile/contact`, { headers: { cookie: `bromote_sid=${sid}` } })).json();
      assert.equal(got.completed, true);
    } finally {
      close();
    }
  });

  it("contact endpoints require auth", async () => {
    const db = openTestDb();
    db.prepare(
      `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
       VALUES (1, 5000, 5000, 'active', ?, ?, ?, ?)`
    ).run("2026-01-01T00:00:00.000Z", "2099-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    const { base, close } = await startApp(db);
    try {
      assert.equal((await fetch(`${base}/api/profile/contact`)).status, 401);
      assert.equal(
        (await fetch(`${base}/api/profile/contact`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).status,
        401
      );
    } finally {
      close();
    }
  });
});
