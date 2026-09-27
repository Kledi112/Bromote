import { config } from "./config.js";
import { codeChallenge } from "./crypto.js";

/** Build the X OAuth 2.0 authorize URL (PKCE S256 + state). */
export function buildAuthorizeUrl({ state, codeVerifier }) {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.xClientId,
    redirect_uri: config.xRedirectUri,
    scope: config.xScopes,
    state,
    code_challenge: codeChallenge(codeVerifier),
    code_challenge_method: "S256",
  });
  return `${config.xAuthorizeUrl}?${params.toString()}`;
}

/** Server-side code exchange. Never called from the browser. */
export async function exchangeCode({ code, codeVerifier, fetchImpl = fetch }) {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: config.xRedirectUri,
    code_verifier: codeVerifier,
    client_id: config.xClientId,
  });
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };
  if (config.xClientSecret) {
    const basic = Buffer.from(`${config.xClientId}:${config.xClientSecret}`).toString("base64");
    headers.Authorization = `Basic ${basic}`;
  }
  const res = await fetchImpl(config.xTokenUrl, { method: "POST", headers, body: body.toString() });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error("Token exchange failed.");
    err.code = "TOKEN_EXCHANGE_FAILED";
    err.detail = data && (data.error_description || data.error);
    err.status = res.status;
    throw err;
  }
  return data; // { access_token, refresh_token?, expires_in, scope, token_type }
}

export async function refreshAccessToken({ refreshToken, fetchImpl = fetch }) {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: config.xClientId,
  });
  const headers = { "Content-Type": "application/x-www-form-urlencoded" };
  if (config.xClientSecret) {
    const basic = Buffer.from(`${config.xClientId}:${config.xClientSecret}`).toString("base64");
    headers.Authorization = `Basic ${basic}`;
  }
  const res = await fetchImpl(config.xTokenUrl, { method: "POST", headers, body: body.toString() });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error("Token refresh failed.");
    err.code = "TOKEN_REFRESH_FAILED";
    err.status = res.status;
    throw err;
  }
  return data;
}

/** Fetch the authenticated X user. */
export async function fetchXUser({ accessToken, fetchImpl = fetch }) {
  const url = `${config.xUserInfoUrl}?user.fields=id,name,username,profile_image_url`;
  const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error("Failed to fetch X user.");
    err.code = "X_USER_FAILED";
    err.status = res.status;
    throw err;
  }
  const u = data.data || data;
  if (!u || !u.id || !u.username) {
    const err = new Error("Unexpected X user response.");
    err.code = "X_USER_MALFORMED";
    throw err;
  }
  return {
    id: String(u.id),
    username: String(u.username),
    displayName: String(u.name || u.username),
    profileImageUrl: u.profile_image_url || null,
  };
}

/** Fetch a single tweet by ID using the user's token (tweet.read). */
export async function fetchTweet({ tweetId, accessToken, fetchImpl = fetch }) {
  const base = "https://api.x.com/2/tweets";
  // `entities` is required: X shortens links to t.co in `text`, so the
  // bromote.app link is only visible via entities.urls[].expanded_url.
  const url =
    `${base}/${encodeURIComponent(tweetId)}` +
    `?tweet.fields=author_id,created_at,text,entities&expansions=author_id&user.fields=id,username`;
  const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 404) {
    const err = new Error("We couldn't find that post. Check the URL and try again.");
    err.code = "POST_NOT_FOUND";
    err.status = 404;
    throw err;
  }
  if (!res.ok) {
    // X v2 failures carry { errors / title / detail } - safe to keep (no tokens).
    const firstErr = Array.isArray(data.errors) && data.errors[0] ? data.errors[0] : null;
    const detail =
      (firstErr && (firstErr.detail || firstErr.message)) || data.detail || data.title || null;
    const err = new Error("X is not reachable right now. Try again in a moment.");
    err.code = "X_TWEET_FAILED";
    err.status = res.status;
    err.detail = detail ? String(detail).slice(0, 200) : null;
    throw err;
  }
  const t = data.data;
  if (!t || !t.id || !t.author_id) {
    const err = new Error("We couldn't find that post. Check the URL and try again.");
    err.code = "POST_NOT_FOUND";
    err.status = 404;
    throw err;
  }
  let authorUsername = null;
  const inc = Array.isArray(data.includes?.users) ? data.includes.users : [];
  if (inc.length > 0 && inc[0].username) authorUsername = inc[0].username;
  const urls = Array.isArray(t.entities?.urls) ? t.entities.urls : [];
  return {
    id: String(t.id),
    authorId: String(t.author_id),
    authorUsername,
    text: String(t.text || ""),
    createdAt: t.created_at || null,
    urls,
    entities: t.entities || null,
  };
}

/** Fetch the user's recent tweets (reverse-chronological) for auto-verify. */
export async function fetchUserRecentTweets({ xUserId, accessToken, sinceIso = null, fetchImpl = fetch }) {
  const params = new URLSearchParams({
    max_results: "10",
    // public_metrics + entities ride on the same owned-read - no extra call.
    // entities is required: X shortens links to t.co in `text`.
    "tweet.fields": "author_id,created_at,text,public_metrics,entities",
    // Replies and retweets get a fraction of the reach and would drag the
    // average far below the account's real per-post views. The Genesis post
    // itself is always an original post, so verification is unaffected.
    exclude: "retweets,replies",
  });
  if (sinceIso) {
    const since = new Date(sinceIso).getTime();
    if (Number.isFinite(since)) {
      params.set("start_time", new Date(since - 5 * 60 * 1000).toISOString());
    }
  }
  const url = `https://api.x.com/2/users/${encodeURIComponent(xUserId)}/tweets?${params.toString()}`;
  const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const firstErr = Array.isArray(data.errors) && data.errors[0] ? data.errors[0] : null;
    const detail =
      (firstErr && (firstErr.detail || firstErr.message)) || data.detail || data.title || null;
    const err = new Error("X is not reachable right now. Try again in a moment.");
    err.code = "X_TIMELINE_FAILED";
    err.status = res.status;
    err.detail = detail ? String(detail).slice(0, 200) : null;
    throw err;
  }
  const list = Array.isArray(data.data) ? data.data : [];
  return list.map((t) => ({
    id: String(t.id),
    authorId: String(t.author_id || xUserId),
    text: String(t.text || ""),
    createdAt: t.created_at || null,
    publicMetrics: t.public_metrics || null,
    urls: Array.isArray(t.entities?.urls) ? t.entities.urls : [],
    entities: t.entities || null,
  }));
}

/**
 * Suggested Genesis post text (user may edit freely before publishing).
 * With a seed (e.g. user id) the pick is stable per account but varies
 * across accounts; without one it is random per request. Server-decided —
 * the frontend only displays what it is given.
 */
export function genesisPostText(seed = null) {
  const list =
    Array.isArray(config.genesisTemplates) && config.genesisTemplates.length
      ? config.genesisTemplates
      : [config.genesisTemplate];
  const render = (i) => list[i % list.length].replaceAll("{handle}", config.bromoteUsername);
  if (seed == null) return render(Math.floor(Math.random() * list.length));
  let h = 0;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return render(h);
}

/** X compose URL (manual publish - Bromote never posts silently). */
export function composeUrl(text) {
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
}
