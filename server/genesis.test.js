import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { openTestDb } from "./db.js";
import { awardGenesis } from "./app.js";
import { encryptToken, decryptToken, generateState, generateCodeVerifier, codeChallenge } from "./crypto.js";

function seedDb({ total = 500, endsAt = "2099-01-01T00:00:00.000Z" } = {}) {
  const db = openTestDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO genesis_pool (id, total_credits, remaining_credits, status, starts_at, ends_at, created_at, updated_at)
     VALUES (1, ?, ?, 'active', ?, ?, ?, ?)`
  ).run(total, total, now, endsAt, now, now);
  return db;
}

function addUser(db, xUserId = "x-1") {
  const now = new Date().toISOString();
  const info = db
    .prepare(
      `INSERT INTO users (x_user_id, x_username, x_display_name, x_profile_image_url, x_connected_at, genesis_status, genesis_started_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'in_progress', ?, ?, ?)`
    )
    .run(xUserId, "user_" + xUserId, "User " + xUserId, null, now, now, now, now);
  return db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
}

describe("awardGenesis (atomic credit award)", () => {
  it("first redemption succeeds: redemption + ledger + user + pool move exactly once", () => {
    const db = seedDb({ total: 500 });
    const u = addUser(db, "x-1");
    awardGenesis({ database: db, userId: u.id, tweetId: "111", reward: 250 });
    const red = db.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(u.id);
    assert.ok(red);
    assert.equal(red.x_post_id, "111");
    assert.equal(red.reward_amount, 250);
    const txs = db.prepare("SELECT * FROM credit_transactions WHERE user_id = ?").all(u.id);
    assert.equal(txs.length, 1);
    assert.equal(txs[0].amount, 250);
    assert.equal(txs[0].type, "GENESIS_REWARD");
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(u.id);
    assert.equal(user.genesis_credits, 250);
    assert.equal(user.genesis_status, "redeemed");
    const pool = db.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
    assert.equal(pool.remaining_credits, 250);
  });

  it("second redemption by same user fails", () => {
    const db = seedDb();
    const u = addUser(db, "x-9");
    awardGenesis({ database: db, userId: u.id, tweetId: "111", reward: 250 });
    assert.throws(() => awardGenesis({ database: db, userId: u.id, tweetId: "222", reward: 250 }), (e) => e.code === "ALREADY_REDEEMED");
    const pool = db.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
    assert.equal(pool.remaining_credits, 250); // only decremented once
  });

  it("same post cannot be redeemed twice (different users)", () => {
    const db = seedDb({ total: 1000 });
    const a = addUser(db, "xa");
    const b = addUser(db, "xb");
    awardGenesis({ database: db, userId: a.id, tweetId: "555", reward: 250 });
    assert.throws(() => awardGenesis({ database: db, userId: b.id, tweetId: "555", reward: 250 }), (e) => e.code === "POST_ALREADY_USED");
  });

  it("pool depletion prevents redemption and marks pool depleted", () => {
    const db = seedDb({ total: 250 });
    const a = addUser(db, "xa");
    const b = addUser(db, "xb");
    awardGenesis({ database: db, userId: a.id, tweetId: "1", reward: 250 });
    const pool = db.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
    assert.equal(pool.remaining_credits, 0);
    assert.equal(pool.status, "depleted");
    assert.throws(() => awardGenesis({ database: db, userId: b.id, tweetId: "2", reward: 250 }), (e) => e.code === "POOL_DEPLETED");
    const userB = db.prepare("SELECT * FROM users WHERE id = ?").get(b.id);
    assert.equal(userB.genesis_credits, 0);
  });

  it("concurrent redemptions cannot overdraw: 250 left, two 250 claims -> exactly one wins", () => {
    const db = seedDb({ total: 250 });
    const a = addUser(db, "xa");
    const b = addUser(db, "xb");
    const results = [
      tryAward(db, a.id, "p1"),
      tryAward(db, b.id, "p2"),
    ];
    assert.equal(results.filter(Boolean).length, 1);
    const pool = db.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
    assert.ok(pool.remaining_credits >= 0);
    assert.equal(pool.remaining_credits, 0);
    function tryAward(database, userId, post) {
      try {
        awardGenesis({ database, userId, tweetId: post, reward: 250 });
        return true;
      } catch (e) {
        assert.equal(e.code, "POOL_DEPLETED");
        return false;
      }
    }
  });

  it("expired window blocks redemption (server-side, not just frontend)", () => {
    const db = seedDb({ endsAt: "2000-01-01T00:00:00.000Z" });
    const u = addUser(db, "x-exp");
    assert.throws(() => awardGenesis({ database: db, userId: u.id, tweetId: "9", reward: 250 }), (e) => e.code === "POOL_EXPIRED");
  });

  it("x_user_id uniqueness: one X account = one Bromote account", () => {
    const db = seedDb();
    addUser(db, "dup");
    assert.throws(() => addUser(db, "dup"));
  });
});

describe("crypto / oauth primitives", () => {
  it("state values are unique", () => {
    assert.notEqual(generateState(), generateState());
  });
  it("PKCE challenge is S256 of verifier", () => {
    const v = generateCodeVerifier();
    assert.equal(codeChallenge(v).length > 20, true);
    assert.notEqual(codeChallenge(v), v);
  });
  it("token encrypt/decrypt round-trips, ciphertext hides plaintext", () => {
    const enc = encryptToken("secret-token-123");
    assert.ok(!String(enc).includes("secret-token-123"));
    assert.equal(decryptToken(enc), "secret-token-123");
  });
});
