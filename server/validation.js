/**
 * Pure validation helpers for Genesis verification.
 * No I/O, no DB - fully unit-testable.
 */

/** Extract a tweet/post ID from a user-pasted X URL. Throws with `code`. */
export function parsePostUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) {
    const e = new Error("Paste your X post URL first.");
    e.code = "EMPTY_URL";
    throw e;
  }
  let url;
  try {
    url = new URL(raw);
  } catch {
    const e = new Error("That doesn't look like an X post URL.");
    e.code = "BAD_URL";
    throw e;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host !== "x.com" && host !== "twitter.com") {
    const e = new Error("URL must be an x.com (or twitter.com) post link.");
    e.code = "BAD_HOST";
    throw e;
  }
  // Expected: /<username>/status/<id>  (also /i/web/status/<id>)
  const m = url.pathname.match(/\/status(?:es)?\/(\d{5,25})/);
  if (!m) {
    const e = new Error("We couldn't find a post ID in that URL. It should look like x.com/you/status/123…");
    e.code = "NO_POST_ID";
    throw e;
  }
  return { tweetId: m[1] };
}

/**
 * Deterministic V1 content check: the post must link to the Bromote page.
 * - Accepts any bromote.app URL form: `bromote.app`, `www.bromote.app`,
 *   `https://bromote.app`, `http://www.bromote.app/...`, any casing,
 *   with or without path/query. Subdomains (e.g. `www.`) are fine.
 * - A plain "@tag" / word mention alone is NOT enough.
 * - Lookalikes are rejected: `fakebromote.app`, `bromote.app.evil.com`.
 * X shortens links to t.co in `text`, so callers must also pass the
 * expanded URLs from `entities.urls` (see xapi.js) as `extraUrls`.
 */
function hostnameIsBromote(hostname) {
  const h = String(hostname || "").toLowerCase().replace(/\.+$/, "");
  return h === "bromote.app" || h.endsWith(".bromote.app");
}

function urlStringIsBromoteLink(value) {
  const raw = String(value || "").trim();
  if (!raw) return false;
  // Structured entity fields hold a single URL - parse it directly.
  // Bare domains (no scheme) get https:// for parsing.
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return hostnameIsBromote(new URL(withScheme).hostname);
  } catch {
    return false;
  }
}

function textHasBromoteLink(text) {
  const s = String(text || "");
  if (!s) return false;
  // Split into tokens and validate each hostname properly, so lookalikes
  // like `fakebromote.app` don't match on a substring.
  const parts = s.split(/[\s"'<>()\[\]{}|\\^`]+/);
  for (let raw of parts) {
    if (!/bromote\.app/i.test(raw)) continue;
    raw = raw.replace(/^[(\[{*'“‘]+/, "").replace(/[.,!?;:)\]}*'”’]+$/, "");
    if (!raw) continue;
    if (urlStringIsBromoteLink(raw)) return true;
  }
  return false;
}

export function hasBromoteLink(text, extraUrls = []) {
  if (textHasBromoteLink(text)) return true;
  const checkEntry = (u) => {
    if (!u) return false;
    if (typeof u === "string") {
      // Entity string fields are single URLs; free-text strings get scanned.
      return urlStringIsBromoteLink(u) || textHasBromoteLink(u);
    }
    if (typeof u === "object") {
      return (
        urlStringIsBromoteLink(u.expanded_url) ||
        urlStringIsBromoteLink(u.unwound_url) ||
        textHasBromoteLink(u.display_url) ||
        // u.url is the t.co short link - never a bromote link itself.
        false
      );
    }
    return false;
  };
  const list = Array.isArray(extraUrls) ? extraUrls : [extraUrls];
  return list.some(checkEntry);
}

export function validatePostContent(text, bromoteUsername = "Bromote", extraUrls = []) {
  void bromoteUsername;
  const t = String(text || "");
  const reasons = [];
  if (!hasBromoteLink(t, extraUrls)) {
    reasons.push("Post must include a link to bromote.app (e.g. https://bromote.app/).");
  }
  if (t.trim().length < 10) {
    reasons.push("Post text looks empty - publish the post first, then verify.");
  }
  return { ok: reasons.length === 0, reasons };
}

/**
 * Post must be created after the user started Genesis (minus clock tolerance).
 */
export function isPostFresh(postCreatedAtIso, genesisStartedAtIso, toleranceMs = 5 * 60 * 1000) {
  if (!genesisStartedAtIso) return false;
  const post = new Date(postCreatedAtIso).getTime();
  const start = new Date(genesisStartedAtIso).getTime();
  if (!Number.isFinite(post) || !Number.isFinite(start)) return false;
  return post >= start - toleranceMs;
}

/**
 * Average impressions across tweets that report public_metrics.
 * Returns 0 for new/quiet accounts - they land in the lowest tier.
 */
export function avgImpressions(tweets) {
  const nums = (tweets || [])
    .map((t) => t && t.publicMetrics && Number(t.publicMetrics.impression_count))
    .filter((n) => Number.isFinite(n) && n >= 0);
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/**
 * Tiered Genesis reward by average views. Pure + deterministic.
 * tiers: [{ max, reward }] sorted ascending; first tier with avg <= max wins.
 */
export function rewardForAvgViews(avg, tiers) {
  const a = Number(avg);
  const safe = Number.isFinite(a) && a >= 0 ? a : 0;
  for (const t of tiers || []) {
    if (safe <= t.max) return t.reward;
  }
  return null;
}

/**
 * Pick the newest tweet satisfying the Genesis rules (for auto-verify).
 * Same deterministic checks as the manual flow: fresh + links bromote.app.
 * Returns { tweet } or { tweet: null }.
 */
function tweetUrls(t) {
  if (!t) return [];
  if (Array.isArray(t.urls)) return t.urls;
  if (t.entities && Array.isArray(t.entities.urls)) return t.entities.urls;
  return [];
}

export function findGenesisPost(tweets, { genesisStartedAtIso, bromoteUsername = "Bromote" } = {}) {
  const list = [...(tweets || [])]
    .filter((t) => t && t.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  for (const t of list) {
    if (!validatePostContent(t.text, bromoteUsername, tweetUrls(t)).ok) continue;
    if (!isPostFresh(t.createdAt, genesisStartedAtIso)) continue;
    return { tweet: t };
  }
  return { tweet: null };
}

/**
 * Validate the contact form (final onboarding step). Pure + testable.
 * Marketing consent must be an explicit opt-in - never assumed.
 * Returns { ok, error?, code?, clean? }.
 */
export function validateContact({ firstName, lastName, email, consent }) {
  const first = String(firstName || "").trim();
  const last = String(lastName || "").trim();
  const mail = String(email || "").trim().toLowerCase();
  if (!first || first.length > 80) {
    return { ok: false, error: "Please enter your first name.", code: "BAD_FIRST_NAME" };
  }
  if (!last || last.length > 80) {
    return { ok: false, error: "Please enter your last name.", code: "BAD_LAST_NAME" };
  }
  // Stored values are rendered/mailed later: block markup to prevent stored XSS
  // (React escapes today, but exports/emails might not).
  if (/[<>]/.test(first)) {
    return { ok: false, error: "First name cannot contain < or >.", code: "BAD_FIRST_NAME" };
  }
  if (/[<>]/.test(last)) {
    return { ok: false, error: "Last name cannot contain < or >.", code: "BAD_LAST_NAME" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) || mail.length > 254) {
    return { ok: false, error: "Please enter a valid email address.", code: "BAD_EMAIL" };
  }
  if (consent !== true) {
    return { ok: false, error: "Please accept receiving emails to continue.", code: "CONSENT_REQUIRED" };
  }
  return { ok: true, clean: { first, last, mail } };
}

/** Pool open? (status active, remaining > 0, window not expired). */
export function poolIsOpen(pool, reward, now = new Date()) {
  if (!pool) return { open: false, reason: "Genesis Pool is not initialized." };
  if (pool.status === "depleted" || Number(pool.remaining_credits) <= 0)
    return { open: false, reason: "The Genesis Pool has just been depleted.", code: "POOL_DEPLETED" };
  if (pool.status === "closed")
    return { open: false, reason: "The Genesis redemption window has closed.", code: "POOL_CLOSED" };
  if (pool.ends_at) {
    const ends = new Date(pool.ends_at).getTime();
    if (Number.isFinite(ends) && now.getTime() > ends)
      return { open: false, reason: "The Genesis redemption window has ended.", code: "POOL_EXPIRED" };
  }
  if (Number(pool.remaining_credits) < Number(reward))
    return { open: false, reason: "The Genesis Pool has just been depleted.", code: "POOL_DEPLETED" };
  return { open: true };
}
