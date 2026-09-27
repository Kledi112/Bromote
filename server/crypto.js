import crypto from "node:crypto";
import { config } from "./config.js";

export function randomHex(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}

/** PKCE: random verifier (43–128 chars, base64url). */
export function generateCodeVerifier() {
  return crypto.randomBytes(64).toString("base64url");
}

/** PKCE S256 challenge. */
export function codeChallenge(verifier) {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

export function generateState() {
  return crypto.randomBytes(32).toString("hex");
}

export function generateSessionId() {
  return crypto.randomBytes(32).toString("hex");
}

// ---- Token encryption (AES-256-GCM, key derived from SESSION_SECRET) ----

function encKey() {
  // Derive a stable 32-byte key from the session secret.
  // Token encryption never leaves the server.
  const secret = config.sessionSecret || "bromote-dev-only-insecure-key-please-set";
  return crypto.createHash("sha256").update(secret + ":bromote-tokens-v1").digest();
}

export function encryptToken(plaintext) {
  if (plaintext == null) return null;
  const key = encKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(String(plaintext), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64")}.${tag.toString("base64")}.${enc.toString("base64")}`;
}

export function decryptToken(payload) {
  if (payload == null) return null;
  const key = encKey();
  const [ivB64, tagB64, dataB64] = String(payload).split(".");
  if (!ivB64 || !tagB64 || !dataB64) throw new Error("bad-token-payload");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const out = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]);
  return out.toString("utf8");
}

export function nowIso() {
  return new Date().toISOString();
}
