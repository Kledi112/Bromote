import "dotenv/config";
import crypto from "node:crypto";

/** Central server configuration. All secrets stay server-side. */
function num(name, fallback) {
  const raw = process.env[name];
  if (raw == null || raw === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function str(name, fallback = "") {
  const raw = process.env[name];
  return raw == null || raw === "" ? fallback : raw;
}

/** Default Genesis end: Oct 3, 23:59:59 UTC of the current year. */
function defaultEndsAt() {
  const year = new Date().getUTCFullYear();
  return `${year}-10-03T23:59:59.000Z`;
}

/**
 * Reward tiers by average views, e.g. "500:50,1000:100,2000:200,*:250".
 * Each entry is maxAvgViews:credits; "*" is the catch-all top tier.
 * Server-decided; frontend only displays what the server returns.
 */
function parseTiers(raw) {
  const fallback = [
    { max: 500, reward: 50 },
    { max: 1000, reward: 100 },
    { max: 2000, reward: 200 },
    { max: Infinity, reward: 250 },
  ];
  try {
    const tiers = String(raw || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((part) => {
        const [maxRaw, rewardRaw] = part.split(":").map((x) => (x || "").trim());
        const max = maxRaw === "*" ? Infinity : Number(maxRaw);
        const reward = Number(rewardRaw);
        if (!(max === Infinity || (Number.isFinite(max) && max >= 0))) throw new Error("bad tier");
        if (!Number.isFinite(reward) || reward <= 0) throw new Error("bad tier");
        return { max, reward };
      })
      .sort((a, b) => a.max - b.max);
    if (!tiers.length || !tiers.some((t) => t.max === Infinity)) throw new Error("need catch-all");
    return tiers;
  } catch {
    return fallback;
  }
}

export const config = {
  port: num("PORT", 3000),
  host: str("HOST", str("NODE_ENV", "development") === "production" ? "127.0.0.1" : "0.0.0.0"),
  nodeEnv: str("NODE_ENV", "development"),
  isProd: str("NODE_ENV", "development") === "production",

  sessionSecret: str("SESSION_SECRET", ""),
  // Production: postgresql://... (Neon). Dev/test: ./data/bromote.db or :memory:.
  databaseUrl: str("DATABASE_URL", str("SQLITE_PATH", "./data/bromote.db")),
  get databasePath() {
    return this.databaseUrl;
  },
  isPostgres: /^postgres(ql)?:\/\//i.test(str("DATABASE_URL", "")),
  dbPoolMax: num("DATABASE_POOL_MAX", 10),

  xClientId: str("X_CLIENT_ID", ""),
  xClientSecret: str("X_CLIENT_SECRET", ""),
  xRedirectUri: str(
    "X_REDIRECT_URI",
    `http://localhost:${num("PORT", 3000)}/api/auth/x/callback`
  ),
  xScopes: str("X_SCOPES", "users.read tweet.read offline.access"),
  xAuthorizeUrl: str("X_AUTHORIZE_URL", "https://x.com/i/oauth2/authorize"),
  xTokenUrl: str("X_TOKEN_URL", "https://api.x.com/2/oauth2/token"),
  xUserInfoUrl: str("X_USERINFO_URL", "https://api.x.com/2/users/me"),

  bromoteUsername: str("BROMOTE_X_USERNAME", "Bromote").replace(/^@/, ""),
  genesisReward: num("GENESIS_REWARD_CREDITS", 250),
  genesisTiers: parseTiers(str("GENESIS_REWARD_TIERS", "500:50,1000:100,2000:200,*:250")),
  genesisTotal: num("GENESIS_POOL_TOTAL", 5000),
  genesisEndsAt: str("GENESIS_ENDS_AT", defaultEndsAt()),
  genesisTemplate: str(
    "GENESIS_POST_TEMPLATE",
    "Just joined @{handle} — the founder-to-founder distribution layer on X. Building something? I'm getting in early. 🚀"
  ),

  frontendUrl: str("FRONTEND_URL", "http://localhost:5173"),
  appUrl: str("APP_URL", str("NODE_ENV", "development") === "production" ? "https://bromote.app" : "http://localhost:5173"),
  cookieName: "bromote_sid",
  sessionDays: num("SESSION_DAYS", 30),
};

export function validateConfig() {
  const warnings = [];
  if (!config.sessionSecret || config.sessionSecret.length < 32) {
    warnings.push(
      "SESSION_SECRET is missing or shorter than 32 chars. Set a long random value."
    );
  }
  if (!config.xClientId) warnings.push("X_CLIENT_ID is not set — OAuth will not work until configured.");
  return warnings;
}

/** SHA-256 hex, used for opaque logging (never log tokens). */
export function sha256short(v) {
  return crypto.createHash("sha256").update(String(v)).digest("hex").slice(0, 12);
}
