import express from "express";
import { config, sha256short } from "./config.js";
import { getDb } from "./db.js";
import {
  decryptToken,
  encryptToken,
  generateSessionId,
  generateState,
  generateCodeVerifier,
  nowIso,
} from "./crypto.js";
import {
  buildAuthorizeUrl,
  exchangeCode,
  fetchTweet,
  fetchUserRecentTweets,
  fetchXUser,
  refreshAccessToken,
  genesisPostText,
  composeUrl,
} from "./xapi.js";
import { parsePostUrl, validatePostContent, isPostFresh, findGenesisPost, avgImpressions, rewardForAvgViews, validateContact, poolIsOpen } from "./validation.js";
import { rateLimit } from "./rateLimit.js";

const log = (...args) => console.log(new Date().toISOString(), ...args);

export function createApp({ db = null, fetchImpl = fetch } = {}) {
  const database = db || getDb();
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "64kb" }));
  app.set("trust proxy", 1);

  // ---------- security headers (defense-in-depth; Nginx duplicates in prod) ----------
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; base-uri 'self'; frame-ancestors 'none'; " +
        "script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
        "font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; " +
        "connect-src 'self'; form-action 'self'"
    );
    if (config.isProd) {
      res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
    }
    next();
  });

  // ---------- cookies (no dependency) ----------
  function parseCookies(req) {
    const out = {};
    const header = req.headers.cookie;
    if (!header) return out;
    for (const part of String(header).split(";")) {
      const i = part.indexOf("=");
      if (i < 0) continue;
      const k = part.slice(0, i).trim();
      const v = part.slice(i + 1).trim();
      if (k) out[k] = decodeURIComponent(v);
    }
    return out;
  }

  function setSessionCookie(res, sid) {
    const maxAge = config.sessionDays * 24 * 3600;
    const parts = [
      `${config.cookieName}=${encodeURIComponent(sid)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      `Max-Age=${maxAge}`,
    ];
    if (config.isProd) parts.push("Secure");
    res.setHeader("Set-Cookie", parts.join("; "));
  }

  function clearSessionCookie(res) {
    const parts = [`${config.cookieName}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
    if (config.isProd) parts.push("Secure");
    res.setHeader("Set-Cookie", parts.join("; "));
  }

  async function getSession(req) {
    const cookies = parseCookies(req);
    const sid = cookies[config.cookieName];
    if (!sid) return null;
    const row = await database.prepare("SELECT * FROM sessions WHERE id = ?").get(sid);
    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      await database.prepare("DELETE FROM sessions WHERE id = ?").run(sid);
      return null;
    }
    const user = await database.prepare("SELECT * FROM users WHERE id = ?").get(row.user_id);
    if (!user) return null;
    return { sid, user };
  }

  async function requireAuth(req, res, next) {
    const s = await getSession(req);
    if (!s) return res.status(401).json({ authenticated: false, error: "Not signed in." });
    req.session = s;
    next();
  }

  function safeUser(u) {
    return {
      xUsername: u.x_username,
      displayName: u.x_display_name,
      profileImageUrl: u.x_profile_image_url,
      connectedAt: u.x_connected_at,
      genesisStatus: u.genesis_status,
      genesisStartedAt: u.genesis_started_at,
      genesisCredits: u.genesis_credits,
    };
  }

  async function getPool() {
    return await database.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
  }

  /**
   * Server-decided per-user Genesis reward: stored tier from scoring,
   * else the flat fallback. The frontend never chooses amounts.
   */
  function effectiveReward(user) {
    const stored = user && Number(user.genesis_reward);
    if (Number.isFinite(stored) && stored > 0) return stored;
    return config.genesisReward;
  }

  /** Score + store a user's reach tier from one timeline read. No extra calls. */
  async function storeTier(userId, tweets) {
    log(
      "Tier inputs (per-tweet views from X)",
      (tweets || []).map((t) => ({
        id: t.id,
        views: t.publicMetrics && t.publicMetrics.impression_count,
      }))
    );
    const avg = avgImpressions(tweets);
    const reward = rewardForAvgViews(avg, config.genesisTiers) ?? config.genesisReward;
    await database
      .prepare("UPDATE users SET genesis_reward = ?, genesis_avg_views = ?, updated_at = ? WHERE id = ?")
      .run(reward, avg, nowIso(), userId);
    return { avg, reward };
  }

  function publicPool(pool) {
    if (!pool) return null;
    return {
      total: pool.total_credits,
      remaining: pool.remaining_credits,
      status: pool.status,
      endsAt: pool.ends_at,
    };
  }

  /** Shared atomic award + response for manual and auto verify. */
  async function awardAndRespond(res, database, userId, tweetId, reward = null) {
    const amount = reward != null ? reward : config.genesisReward;
    try {
      await awardGenesis({ database, userId, tweetId, reward: amount });
      log("Genesis credits awarded", { reward: amount, post: sha256short(String(tweetId)) });
      const redemption = await database.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(userId);
      return res.json({
        ok: true,
        reward: amount,
        redemption,
        pool: publicPool(await getPool()),
        message: "Genesis reward verified. Credits added.",
      });
    } catch (e) {
      if (e.code === "ALREADY_REDEEMED")
        return res.status(409).json({ error: "Genesis reward already redeemed on this account.", code: e.code });
      if (e.code === "POST_ALREADY_USED")
        return res.status(409).json({ error: "This post has already been used for a Genesis reward.", code: e.code });
      if (e.code === "POOL_DEPLETED")
        return res.status(410).json({ error: "The Genesis Pool has just been depleted.", code: e.code });
      log("Genesis redemption rejected", { reason: "tx-failed", message: e.message });
      return res.status(500).json({ error: "Verification failed. Try again.", code: "TX_FAILED" });
    }
  }

  function frontendBase(req) {
    // In production the backend serves the built frontend (same origin).
    // In dev the Vite server runs on FRONTEND_URL, so bounce there instead -
    // otherwise the user would land on the API origin with no UI.
    void req;
    return config.isProd ? "" : config.frontendUrl.replace(/\/$/, "");
  }

  // ---------- OAuth: public permission transparency ----------
  // No auth, no rate-limit: lets visitors see exactly what connecting
  // requests BEFORE they leave for X. Copy here is the source of truth.
  const SCOPE_EXPLANATIONS = {
    'users.read': 'Read your X profile (ID, username, display name, avatar)',
    'tweet.read': 'Read your posts to verify the Genesis post you submit',
    'offline.access': 'Keep you signed in (refresh token, so no re-login)',
  };
  app.get('/api/auth/x/permissions', (req, res) => {
    void req;
    const scopes = String(config.xScopes || '').split(/\s+/).map((x) => x.trim()).filter(Boolean);
    return res.json({
      scopes,
      readOnly: true,
      details: scopes.map((scope) => ({
        scope,
        description: SCOPE_EXPLANATIONS[scope] || 'Requested by the X app',
      })),
      weAccess: [
        'Your X user ID, username, display name and avatar',
        'Your public posts - only to verify the Genesis post you submit',
      ],
      weNeverDo: [
        'Never post, repost, like, follow or DM as you (no tweet.write scope)',
        'Never read your DMs or email address',
        'Never sell tokens or profile data',
      ],
      revocable: 'Disconnect anytime in one click. You can also revoke access in X Settings -> Connected apps.',
    });
  });

  // ---------- OAuth: start ----------
  app.get(
    "/api/auth/x/start",
    rateLimit({ max: 30, windowMs: 10 * 60 * 1000 }),
    async (req, res) => {
      if (!config.xClientId) {
        return res.status(500).json({
          error: "X sign-in is not configured yet. Set X_CLIENT_ID (see README).",
          code: "OAUTH_NOT_CONFIGURED",
        });
      }
      const state = generateState();
      const codeVerifier = generateCodeVerifier();
      const now = new Date();
      const expires = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
      await database
        .prepare("INSERT INTO oauth_pending (state, code_verifier, created_at, expires_at) VALUES (?, ?, ?, ?)")
        .run(state, codeVerifier, now.toISOString(), expires);
      // prune expired
      await database.prepare("DELETE FROM oauth_pending WHERE expires_at < ?").run(now.toISOString());
      const url = buildAuthorizeUrl({ state, codeVerifier });
      log("OAuth started", { state: sha256short(state) });
      return res.json({ url });
    }
  );

  // ---------- OAuth: callback ----------
  // Rate-limited per IP: prevents state-enumeration + user-creation churn.
  app.get(
    "/api/auth/x/callback",
    rateLimit({
      max: 30,
      windowMs: 10 * 60 * 1000,
      key: (req) => `callback:${req.ip || "?"}`,
    }),
    async (req, res) => {
    const { code, state, error } = req.query;
    const base = frontendBase(req);
    const fail = (msg) => res.redirect(`${base}/?error=${encodeURIComponent(msg)}`);
    try {
      if (error) {
        log("OAuth callback: user denied/cancelled", { error: String(error) });
        return res.redirect(`${base}/?error=${encodeURIComponent("X connection cancelled.")}`);
      }
      if (!code || !state) {
        log("OAuth callback: missing code/state");
        return fail("X connection failed. Please try again.");
      }
      const pending = await database
        .prepare("SELECT * FROM oauth_pending WHERE state = ?")
        .get(String(state));
      if (!pending) {
        log("OAuth callback: invalid state", { state: sha256short(String(state)) });
        return fail("X connection expired or invalid. Please try again.");
      }
      // single-use + expiry
      await database.prepare("DELETE FROM oauth_pending WHERE state = ?").run(String(state));
      if (new Date(pending.expires_at).getTime() < Date.now()) {
        log("OAuth callback: expired state");
        return fail("X connection expired. Please try again.");
      }
      log("OAuth callback received", { state: sha256short(String(state)) });

      let tokens;
      try {
        tokens = await exchangeCode({ code: String(code), codeVerifier: pending.code_verifier, fetchImpl });
      } catch (e) {
        log("OAuth token exchange failed", { status: e.status, detail: e.detail || undefined });
        return fail("X authorization expired. Please try again.");
      }
      if (!tokens.access_token) {
        log("OAuth token exchange: no access token");
        return fail("X connection failed. Please try again.");
      }

      let xu;
      try {
        xu = await fetchXUser({ accessToken: tokens.access_token, fetchImpl });
      } catch (e) {
        log("OAuth user fetch failed", { status: e.status });
        return fail("Could not read your X account. Please try again.");
      }

      const now = nowIso();
      let user = await database.prepare("SELECT * FROM users WHERE x_user_id = ?").get(xu.id);
      if (!user) {
        const info = await database
          .prepare(
            `INSERT INTO users (x_user_id, x_username, x_display_name, x_profile_image_url, x_connected_at, genesis_status, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, 'connected', ?, ?) RETURNING id`
          )
          .run(xu.id, xu.username, xu.displayName, xu.profileImageUrl, now, now, now);
        user = await database.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
        log("X account connected", { x_user: sha256short(xu.id), username: xu.username });
      } else {
        await database
          .prepare(
            `UPDATE users SET x_username = ?, x_display_name = ?, x_profile_image_url = ?, x_connected_at = ?, updated_at = ? WHERE id = ?`
          )
          .run(xu.username, xu.displayName, xu.profileImageUrl, now, now, user.id);
        user = await database.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
        log("X account reconnected", { x_user: sha256short(xu.id), username: xu.username });
      }

      const expiresAt = tokens.expires_in
        ? new Date(Date.now() + Number(tokens.expires_in) * 1000).toISOString()
        : null;
      await database
        .prepare(
          `INSERT INTO oauth_accounts (user_id, access_token_enc, refresh_token_enc, scope, expires_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET access_token_enc = excluded.access_token_enc,
             refresh_token_enc = excluded.refresh_token_enc, scope = excluded.scope,
             expires_at = excluded.expires_at, updated_at = excluded.updated_at`
        )
        .run(
          user.id,
          encryptToken(tokens.access_token),
          tokens.refresh_token ? encryptToken(tokens.refresh_token) : null,
          tokens.scope || config.xScopes,
          expiresAt,
          now
        );

      const sid = generateSessionId();
      const sessExp = new Date(Date.now() + config.sessionDays * 24 * 3600 * 1000).toISOString();
      await database
        .prepare("INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
        .run(sid, user.id, now, sessExp);
      // Hygiene: drop expired sessions + cap live sessions per user (max 10 newest).
      try {
        await database.prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
        const rows = await database
          .prepare("SELECT id FROM sessions WHERE user_id = ? ORDER BY created_at DESC")
          .all(user.id);
        if (Array.isArray(rows) && rows.length > 10) {
          for (const r of rows.slice(10)) {
            await database.prepare("DELETE FROM sessions WHERE id = ?").run(r.id);
          }
        }
      } catch {
        // hygiene must never break login
      }
      setSessionCookie(res, sid);
      return res.redirect(`${base}/onboarding/account?connected=1`);
    } catch (e) {
      log("OAuth callback: unexpected error", { message: e.message });
      return fail("X connection failed. Please try again.");
    }
    }
  );

  // ---------- me ----------
  app.get("/api/auth/me", async (req, res) => {
    const s = await getSession(req);
    if (!s) return res.json({ authenticated: false, user: null });
    const redemption = await database
      .prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?")
      .get(s.user.id);
    return res.json({
      authenticated: true,
      user: {
        ...safeUser(s.user),
        redeemed: !!redemption,
        redemption: redemption
          ? { postId: redemption.x_post_id, reward: redemption.reward_amount, verifiedAt: redemption.verified_at }
          : null,
      },
      pool: publicPool(await getPool()),
    });
  });

  // ---------- disconnect (logout; history preserved) ----------
  app.post(
    "/api/auth/x/disconnect",
    rateLimit({
      max: 30,
      windowMs: 10 * 60 * 1000,
      key: (req) => `disconnect:${req.ip || "?"}`,
    }),
    async (req, res) => {
      const s = await getSession(req);
      if (s) await database.prepare("DELETE FROM sessions WHERE id = ?").run(s.sid);
      clearSessionCookie(res);
      log("X account disconnected (session ended; records preserved)");
      return res.json({ ok: true });
    }
  );

  // ---------- genesis status ----------
  app.get("/api/genesis/status", async (req, res) => {
    const pool = await getPool();
    const s = await getSession(req);
    const postText = genesisPostText(s ? s.user.id : null);
    const sessionUser = s
      ? await database.prepare("SELECT * FROM users WHERE id = ?").get(s.user.id)
      : null;
    return res.json({
      pool: publicPool(pool),
      reward: sessionUser ? effectiveReward(sessionUser) : config.genesisReward,
      avgViews: sessionUser && sessionUser.genesis_avg_views != null ? sessionUser.genesis_avg_views : null,
      scored: sessionUser ? sessionUser.genesis_reward != null : false,
      bromoteUsername: config.bromoteUsername,
      postTemplate: postText,
      composeUrl: composeUrl(postText),
      user: s ? { ...safeUser(s.user) } : null,
      redemption: s
        ? await database.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(s.user.id) || null
        : null,
    });
  });

  // ---------- genesis start ----------
  app.post(
    "/api/genesis/start",
    rateLimit({
      max: 20,
      windowMs: 10 * 60 * 1000,
      key: (req) => `start:${req.ip || "?"}`,
    }),
    requireAuth,
    async (req, res) => {
    const user = await database.prepare("SELECT * FROM users WHERE id = ?").get(req.session.user.id);
    const now = nowIso();
    if (!user.genesis_started_at) {
      await database
        .prepare("UPDATE users SET genesis_started_at = ?, genesis_status = 'in_progress', updated_at = ? WHERE id = ?")
        .run(now, now, user.id);
      log("Genesis redemption started", { x_user: sha256short(user.x_user_id) });
    }
    const fresh = await database.prepare("SELECT * FROM users WHERE id = ?").get(user.id);
    const postText = genesisPostText(req.session.user.id);
    return res.json({
      ok: true,
      reward: config.genesisReward,
      postTemplate: postText,
      composeUrl: composeUrl(postText),
      genesisStartedAt: fresh.genesis_started_at,
    });
  });

  async function getUserAccessToken(userId) {
    const acct = await database.prepare("SELECT * FROM oauth_accounts WHERE user_id = ?").get(userId);
    if (!acct) {
      const e = new Error("X account not linked.");
      e.code = "NO_TOKEN";
      throw e;
    }
    if (acct.expires_at && new Date(acct.expires_at).getTime() > Date.now() + 60 * 1000) {
      return decryptToken(acct.access_token_enc);
    }
    // Try refresh when expired and a refresh token exists (offline.access).
    if (acct.refresh_token_enc) {
      try {
        const data = await refreshAccessToken({ refreshToken: decryptToken(acct.refresh_token_enc), fetchImpl });
        const expiresAt = data.expires_in
          ? new Date(Date.now() + Number(data.expires_in) * 1000).toISOString()
          : acct.expires_at;
        await database
          .prepare(
            "UPDATE oauth_accounts SET access_token_enc = ?, refresh_token_enc = COALESCE(?, refresh_token_enc), expires_at = ?, updated_at = ? WHERE user_id = ?"
          )
          .run(
            encryptToken(data.access_token),
            data.refresh_token ? encryptToken(data.refresh_token) : null,
            expiresAt,
            nowIso(),
            userId
          );
        return data.access_token;
      } catch {
        log("Token refresh failed", {});
        // fall through to stale token attempt
      }
    }
    return decryptToken(acct.access_token_enc);
  }

  // ---------- genesis verify (atomic award) ----------
  // Keyed by IP only (never cookie): rotating cookies must not reset the bucket.
  app.post(
    "/api/genesis/verify",
    rateLimit({
      max: 10,
      windowMs: 10 * 60 * 1000,
      key: (req) => `verify:${req.ip || "?"}`,
    }),
    requireAuth,
    async (req, res) => {
      const userId = req.session.user.id;
      const user = await database.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      let tweetId;
      try {
        ({ tweetId } = parsePostUrl(req.body && req.body.postUrl));
      } catch (e) {
        log("Genesis post verification attempted", { result: "bad-url" });
        return res.status(400).json({ error: e.message, code: e.code || "BAD_URL" });
      }

      // Already redeemed? (fast path; transaction re-checks)
      const existing = await database.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(userId);
      if (existing) {
        return res.status(409).json({
          error: "Genesis reward already redeemed on this account.",
          code: "ALREADY_REDEEMED",
          redemption: existing,
        });
      }
      const postUsed = await database.prepare("SELECT * FROM genesis_redemptions WHERE x_post_id = ?").get(tweetId);
      if (postUsed) {
        return res.status(409).json({ error: "This post has already been used for a Genesis reward.", code: "POST_ALREADY_USED" });
      }

      const pool = await getPool();
      const reward = effectiveReward(user);
      const gate = poolIsOpen(pool, reward);
      if (!gate.open) {
        return res.status(410).json({ error: gate.reason, code: gate.code || "POOL_CLOSED" });
      }
      if (!user.genesis_started_at) {
        return res.status(400).json({
          error: "Start the Genesis step first, then post and verify.",
          code: "NOT_STARTED",
        });
      }

      // Fetch the post from X with the user's own token.
      let accessToken;
      try {
        accessToken = await getUserAccessToken(userId);
      } catch {
        return res.status(401).json({ error: "X connection expired. Reconnect and try again.", code: "NO_TOKEN" });
      }
      let tweet;
      try {
        tweet = await fetchTweet({ tweetId, accessToken, fetchImpl });
      } catch (e) {
        log("Genesis redemption rejected", { reason: e.code, status: e.status || null, detail: e.detail || null });
        if (e.code === "POST_NOT_FOUND" || e.status === 404) {
          return res.status(404).json({ error: e.message, code: "POST_NOT_FOUND" });
        }
        if (e.status === 401 || e.status === 403) {
          // Token valid for /users/me but refused for tweet lookup: almost always
          // a scope/plan issue on the X app (e.g. tweet.read not enabled for the
          // project, or the app isn't attached to a project with API access).
          return res.status(502).json({
            error:
              "X refused to share that post (status " + e.status + "). Check the X app has tweet.read access and try again." +
              (e.detail ? " X says: " + e.detail : ""),
            code: "X_TWEET_FORBIDDEN",
          });
        }
        if (e.status === 429) {
          return res.status(502).json({ error: "X rate limit hit. Wait a few minutes and try again.", code: "X_RATE_LIMITED" });
        }
        return res.status(502).json({ error: e.message, code: e.code || "X_TWEET_FAILED" });
      }

      if (tweet.authorId !== user.x_user_id) {
        log("Genesis redemption rejected", { reason: "wrong-author" });
        return res.status(403).json({
          error: "That post was not written by your connected X account.",
          code: "WRONG_AUTHOR",
        });
      }
      if (!isPostFresh(tweet.createdAt, user.genesis_started_at)) {
        log("Genesis redemption rejected", { reason: "stale-post" });
        return res.status(403).json({
          error: "That post is older than your Genesis start. Publish a new post with your bromote.app link.",
          code: "STALE_POST",
        });
      }
      const content = validatePostContent(tweet.text, config.bromoteUsername, tweet.urls || tweet.entities?.urls);
      if (!content.ok) {
        log("Genesis redemption rejected", { reason: "content" });
        return res.status(403).json({
          error: content.reasons.join(" "),
          code: "CONTENT_MISMATCH",
        });
      }

      // ---- Atomic award ----
      return await awardAndRespond(res, database, userId, tweetId, reward);
    }
  );

  // ---------- genesis skip (continue without posting, no credits) ----------
  app.post(
    "/api/genesis/skip",
    rateLimit({
      max: 20,
      windowMs: 10 * 60 * 1000,
      key: (req) => `skip:${req.ip || "?"}`,
    }),
    requireAuth,
    async (req, res) => {
      const userId = req.session.user.id;
      const existing = await database.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(userId);
      if (existing) {
        return res.status(409).json({ error: "Genesis reward already redeemed on this account.", code: "ALREADY_REDEEMED" });
      }
      const now = nowIso();
      await database.prepare("UPDATE users SET genesis_status = 'skipped', updated_at = ? WHERE id = ?").run(now, userId);
      log("Genesis skipped (no credits claimed)");
      return res.json({ ok: true, skipped: true });
    }
  );

  // ---------- genesis verify-auto (find the post in recent timeline) ----------
  app.post(
    "/api/genesis/verify-auto",
    rateLimit({
      max: 10,
      windowMs: 10 * 60 * 1000,
      key: (req) => `verify-auto:${req.ip || "?"}`,
    }),
    requireAuth,
    async (req, res) => {
      const userId = req.session.user.id;
      const user = await database.prepare("SELECT * FROM users WHERE id = ?").get(userId);

      const existing = await database.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(userId);
      if (existing) {
        return res.status(409).json({
          error: "Genesis reward already redeemed on this account.",
          code: "ALREADY_REDEEMED",
          redemption: existing,
        });
      }
      // Pre-gate on openness only (tier unknown until scored) so we never
      // waste a paid X call on a dead pool. Exact tier re-checked below.
      const pre = poolIsOpen(await getPool(), 1);
      if (!pre.open) {
        return res.status(410).json({ error: pre.reason, code: pre.code || "POOL_CLOSED" });
      }
      if (!user.genesis_started_at) {
        return res.status(400).json({
          error: "Start the Genesis step first, then post and verify.",
          code: "NOT_STARTED",
        });
      }

      let accessToken;
      try {
        accessToken = await getUserAccessToken(userId);
      } catch {
        return res.status(401).json({ error: "X connection expired. Reconnect and try again.", code: "NO_TOKEN" });
      }
      let tweets;
      try {
        tweets = await fetchUserRecentTweets({
          xUserId: user.x_user_id,
          accessToken,
          sinceIso: user.genesis_started_at,
          fetchImpl,
        });
      } catch (e) {
        log("Genesis auto-verify rejected", { reason: e.code, status: e.status || null, detail: e.detail || null });
        if (e.status === 402) {
          return res.status(502).json({
            error: "X API credits are depleted. Top up credits in the X Developer Console, then retry.",
            code: "X_CREDITS_DEPLETED",
          });
        }
        if (e.status === 401 || e.status === 403) {
          return res.status(502).json({
            error:
              "X refused to share your recent posts (status " + e.status + "). Check the X app has tweet.read access and try again." +
              (e.detail ? " X says: " + e.detail : ""),
            code: "X_TIMELINE_FORBIDDEN",
          });
        }
        if (e.status === 429) {
          return res.status(502).json({ error: "X rate limit hit. Wait a few minutes and try again.", code: "X_RATE_LIMITED" });
        }
        return res.status(502).json({ error: e.message, code: e.code || "X_TIMELINE_FAILED" });
      }

      const { tweet } = findGenesisPost(tweets, {
        genesisStartedAtIso: user.genesis_started_at,
        bromoteUsername: config.bromoteUsername,
      });
      if (!tweet) {
        log("Genesis auto-verify: no matching post yet");
        return res.status(404).json({
          error: "No matching post found yet. New posts can take a minute to appear on X - wait a bit and try again, or paste the link below.",
          code: "NO_MATCHING_POST",
        });
      }
      if (tweet.authorId !== user.x_user_id) {
        log("Genesis redemption rejected", { reason: "wrong-author" });
        return res.status(403).json({
          error: "That post was not written by your connected X account.",
          code: "WRONG_AUTHOR",
        });
      }

      // Score inline from this same response when missing - zero extra X calls.
      let reward = effectiveReward(user);
      if (user.genesis_reward == null) {
        const scored = await storeTier(userId, tweets);
        reward = scored.reward;
        log("Genesis tier assigned at verify", { reward, avg: Math.round(scored.avg) });
      }
      const gate = poolIsOpen(await getPool(), reward);
      if (!gate.open) {
        return res.status(410).json({ error: gate.reason, code: gate.code || "POOL_CLOSED" });
      }

      // ---- Atomic award ----
      return await awardAndRespond(res, database, userId, tweet.id, reward);
    }
  );

  // ---------- genesis score (one timeline read, cached afterwards) ----------
  app.post(
    "/api/genesis/score",
    rateLimit({
      max: 10,
      windowMs: 10 * 60 * 1000,
      key: (req) => `score:${req.ip || "?"}`,
    }),
    requireAuth,
    async (req, res) => {
      const userId = req.session.user.id;
      const user = await database.prepare("SELECT * FROM users WHERE id = ?").get(userId);

      const existing = await database.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(userId);
      if (existing) {
        return res.status(409).json({ error: "Genesis reward already redeemed on this account.", code: "ALREADY_REDEEMED" });
      }
      // Already scored? Return the stored tier - no X call, no cost.
      // Pass { "refresh": true } to spend one more read and re-score.
      const refresh = req.body && req.body.refresh === true;
      if (user.genesis_reward != null && !refresh) {
        return res.json({ ok: true, reward: user.genesis_reward, avgViews: user.genesis_avg_views, cached: true });
      }
      // Pool dead? Don't waste a paid X call.
      const pre = poolIsOpen(await getPool(), 1);
      if (!pre.open) {
        return res.status(410).json({ error: pre.reason, code: pre.code || "POOL_CLOSED" });
      }

      let accessToken;
      try {
        accessToken = await getUserAccessToken(userId);
      } catch {
        return res.status(401).json({ error: "X connection expired. Reconnect and try again.", code: "NO_TOKEN" });
      }
      let tweets;
      try {
        tweets = await fetchUserRecentTweets({ xUserId: user.x_user_id, accessToken, sinceIso: null, fetchImpl });
      } catch (e) {
        log("Genesis scoring rejected", { reason: e.code, status: e.status || null, detail: e.detail || null });
        if (e.status === 402) {
          return res.status(502).json({
            error: "X API credits are depleted. Top up credits in the X Developer Console, then retry.",
            code: "X_CREDITS_DEPLETED",
          });
        }
        if (e.status === 401 || e.status === 403) {
          return res.status(502).json({
            error:
              "X refused to share your recent posts (status " + e.status + "). Check the X app has tweet.read access and try again." +
              (e.detail ? " X says: " + e.detail : ""),
            code: "X_TIMELINE_FORBIDDEN",
          });
        }
        if (e.status === 429) {
          return res.status(502).json({ error: "X rate limit hit. Wait a few minutes and try again.", code: "X_RATE_LIMITED" });
        }
        return res.status(502).json({ error: e.message, code: e.code || "X_TIMELINE_FAILED" });
      }

      const { avg, reward } = await storeTier(userId, tweets);
      log("Genesis tier assigned", { reward, avg: Math.round(avg) });
      return res.json({ ok: true, reward, avgViews: avg, cached: false });
    }
  );

  app.get("/api/genesis/redemption", requireAuth, async (req, res) => {
    const r = await database.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(req.session.user.id);
    const txs = await database
      .prepare("SELECT * FROM credit_transactions WHERE user_id = ? ORDER BY id ASC")
      .all(req.session.user.id);
    return res.json({ redemption: r || null, transactions: txs });
  });

  app.get("/api/health", async (req, res) => {
    // Liveness + cheap dependency check. Never exposes secrets or traces.
    try {
      await database.prepare("SELECT 1 AS ok").get();
      return res.json({ ok: true, database: "ok", time: new Date().toISOString() });
    } catch {
      return res.status(503).json({ ok: false, database: "unavailable" });
    }
  });

  // ---------- contact (final step: name + email + marketing opt-in) ----------
  app.get("/api/profile/contact", requireAuth, async (req, res) => {
    const user = await database.prepare("SELECT * FROM users WHERE id = ?").get(req.session.user.id);
    return res.json({
      firstName: user.first_name || "",
      lastName: user.last_name || "",
      email: user.email || "",
      consent: user.marketing_consent === 1,
      completed: user.marketing_consent === 1 && !!user.email,
    });
  });

  app.post(
    "/api/profile/contact",
    rateLimit({
      max: 10,
      windowMs: 10 * 60 * 1000,
      key: (req) => `contact:${req.ip || "?"}`,
    }),
    requireAuth,
    async (req, res) => {
      const check = validateContact(req.body || {});
      if (!check.ok) {
        return res.status(400).json({ error: check.error, code: check.code });
      }
      const now = nowIso();
      await database
        .prepare(
          `UPDATE users SET first_name = ?, last_name = ?, email = ?, marketing_consent = 1, marketing_consented_at = ?, updated_at = ? WHERE id = ?`
        )
        .run(check.clean.first, check.clean.last, check.clean.mail, now, now, req.session.user.id);
      log("Contact details saved (marketing opt-in)");
      return res.json({ ok: true });
    }
  );

  // JSON body errors (e.g. 413 PayloadTooLarge): never leak HTML/stack.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err && (err.status === 413 || err.type === "entity.too.large")) {
      return res.status(413).json({ error: "Payload too large.", code: "PAYLOAD_TOO_LARGE" });
    }
    next(err);
  });

  return app;
}

/**
 * Transactional Genesis award. Exported for tests.
 * Guarantees: one reward per user, one reward per post, pool never negative.
 *
 * SQLite (dev/test): single atomic better-sqlite3 transaction - the pool
 * decrement is guarded by `remaining_credits >= reward`, so concurrent
 * redemptions cannot overdraw.
 *
 * PostgreSQL (production): async transaction with SELECT … FOR UPDATE on the
 * pool row plus UNIQUE constraints on (user_id) and (x_post_id). Any failure
 * rolls back; the pool can never go negative (CHECK constraint).
 */
export function awardGenesis(args) {
  if (args && args.database && args.database.isPostgres) {
    return awardGenesisPg(args);
  }
  return awardGenesisSqlite(args);
}

// SQLITE-SYNC-BEGIN (do not add await inside - sync tests rely on it)
function awardGenesisSqlite({ database, userId, tweetId, reward }) {
  const full = database.transaction(() => {
    const pool = database.prepare("SELECT * FROM genesis_pool WHERE id = 1").get();
    if (!pool) {
      const e = new Error("pool-missing");
      e.code = "POOL_MISSING";
      throw e;
    }
    if (pool.ends_at && Date.now() > new Date(pool.ends_at).getTime()) {
      const e = new Error("expired");
      e.code = "POOL_EXPIRED";
      throw e;
    }
    if (database.prepare("SELECT 1 FROM genesis_redemptions WHERE user_id = ?").get(userId)) {
      const e = new Error("already");
      e.code = "ALREADY_REDEEMED";
      throw e;
    }
    if (database.prepare("SELECT 1 FROM genesis_redemptions WHERE x_post_id = ?").get(String(tweetId))) {
      const e = new Error("post-used");
      e.code = "POST_ALREADY_USED";
      throw e;
    }
    const upd = database
      .prepare("UPDATE genesis_pool SET remaining_credits = remaining_credits - ? , updated_at = ? WHERE id = 1 AND remaining_credits >= ?")
      .run(reward, nowIso(), reward);
    if (upd.changes === 0) {
      const e = new Error("depleted");
      e.code = "POOL_DEPLETED";
      throw e;
    }
    const now = nowIso();
    const ins = database
      .prepare(
        `INSERT INTO genesis_redemptions (user_id, x_post_id, reward_amount, status, created_at, verified_at)
         VALUES (?, ?, ?, 'verified', ?, ?)`
      )
      .run(userId, String(tweetId), reward, now, now);
    database
      .prepare(
        `INSERT INTO credit_transactions (user_id, amount, type, reference_id, created_at)
         VALUES (?, ?, 'GENESIS_REWARD', ?, ?)`
      )
      .run(userId, reward, String(ins.lastInsertRowid), now);
    database
      .prepare(
        `UPDATE users SET genesis_credits = genesis_credits + ?, genesis_status = 'redeemed', updated_at = ? WHERE id = ?`
      )
      .run(reward, now, userId);
    const left = database.prepare("SELECT remaining_credits FROM genesis_pool WHERE id = 1").get();
    if (Number(left.remaining_credits) <= 0) {
      database.prepare("UPDATE genesis_pool SET status = 'depleted', remaining_credits = 0, updated_at = ? WHERE id = 1").run(now);
    }
  });

  // Single atomic transaction - full() runs exactly once.
  full();
  return { ok: true };
}
// SQLITE-SYNC-END

/** PostgreSQL variant: same guarantees, async with row-level locking. */
async function awardGenesisPg({ database, userId, tweetId, reward }) {
  return database.withTransaction(async (tx) => {
    const pool = await tx.prepare("SELECT * FROM genesis_pool WHERE id = 1 FOR UPDATE").get();
    if (!pool) {
      const e = new Error("pool-missing");
      e.code = "POOL_MISSING";
      throw e;
    }
    if (pool.ends_at && Date.now() > new Date(pool.ends_at).getTime()) {
      const e = new Error("expired");
      e.code = "POOL_EXPIRED";
      throw e;
    }
    if (pool.status === "closed") {
      const e = new Error("closed");
      e.code = "POOL_CLOSED";
      throw e;
    }
    if (await tx.prepare("SELECT 1 FROM genesis_redemptions WHERE user_id = ?").get(userId)) {
      const e = new Error("already");
      e.code = "ALREADY_REDEEMED";
      throw e;
    }
    if (await tx.prepare("SELECT 1 FROM genesis_redemptions WHERE x_post_id = ?").get(String(tweetId))) {
      const e = new Error("post-used");
      e.code = "POST_ALREADY_USED";
      throw e;
    }
    const upd = await tx
      .prepare("UPDATE genesis_pool SET remaining_credits = remaining_credits - ? , updated_at = ? WHERE id = 1 AND remaining_credits >= ?")
      .run(reward, nowIso(), reward);
    if (upd.changes === 0) {
      const e = new Error("depleted");
      e.code = "POOL_DEPLETED";
      throw e;
    }
    const now = nowIso();
    let redemptionId;
    try {
      const ins = await tx
        .prepare(
          `INSERT INTO genesis_redemptions (user_id, x_post_id, reward_amount, status, created_at, verified_at)
           VALUES (?, ?, ?, 'verified', ?, ?) RETURNING id`
        )
        .run(userId, String(tweetId), reward, now, now);
      redemptionId = ins.lastInsertRowid;
    } catch (e) {
      // UNIQUE violations under race → map to the same public codes.
      if (String(e && e.code) === "23505" || /duplicate|unique/i.test(String(e && e.message))) {
        const dup = await tx.prepare("SELECT * FROM genesis_redemptions WHERE user_id = ?").get(userId);
        const err = new Error(dup ? "already" : "post-used");
        err.code = dup ? "ALREADY_REDEEMED" : "POST_ALREADY_USED";
        throw err;
      }
      throw e;
    }
    await tx
      .prepare(
        `INSERT INTO credit_transactions (user_id, amount, type, reference_id, created_at)
         VALUES (?, ?, 'GENESIS_REWARD', ?, ?)`
      )
      .run(userId, reward, String(redemptionId), now);
    await tx
      .prepare(
        `UPDATE users SET genesis_credits = genesis_credits + ?, genesis_status = 'redeemed', updated_at = ? WHERE id = ?`
      )
      .run(reward, now, userId);
    const left = await tx.prepare("SELECT remaining_credits FROM genesis_pool WHERE id = 1").get();
    if (Number(left.remaining_credits) <= 0) {
      await tx.prepare("UPDATE genesis_pool SET status = 'depleted', remaining_credits = 0, updated_at = ? WHERE id = 1").run(now);
    }
  });
  return { ok: true };
}
