import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { config, validateConfig } from "./config.js";
import { createApp } from "./app.js";
import { getDbAsync, closeDb } from "./db.js";

const warnings = validateConfig();
for (const w of warnings) console.warn("[bromote] WARN:", w);

const database = await getDbAsync();
const app = createApp({ db: database });

// Serve the Vite build in production (single-origin deploy).
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, "../dist");
if (config.isProd && fs.existsSync(dist)) {
  const express = await import("express").then((m) => m.default);
  app.use(express.static(dist, { maxAge: "1h", index: false }));
  // SPA fallback for client routes (but never shadow /api).
  app.get(/^\/(?!api\/).*/, (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(dist, "index.html"));
  });
}

// Production-safe errors: log server-side, never leak stack traces.
if (config.isProd) {
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(new Date().toISOString(), "[bromote] unhandled error", err.message);
    res.status(500).json({ error: "Something went wrong" });
  });
}

// In production Node listens on localhost only - Nginx is the public server.
const server = app.listen(config.port, config.host, () => {
  console.log(`[bromote] server listening on ${config.host}:${config.port} (${config.nodeEnv})`);
  console.log(`[bromote] callback: ${config.xRedirectUri}`);
});

async function shutdown(signal) {
  console.log(`[bromote] ${signal} - closing server and database pool…`);
  server.close(async () => {
    try {
      await closeDb();
    } catch (e) {
      console.error("[bromote] error closing database:", e.message);
    }
    process.exit(0);
  });
  // Force exit if graceful shutdown hangs.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// A single bad query must never take down the whole service: log loudly
// (journald picks this up for alerting) and keep serving. The failed
// request itself still gets a 500 via Express error handling.
process.on("unhandledRejection", (err) => {
  console.error(
    new Date().toISOString(),
    "[bromote] UNHANDLED REJECTION (process kept alive):",
    err && err.message ? err.message : err
  );
});
process.on("uncaughtException", (err) => {
  console.error(
    new Date().toISOString(),
    "[bromote] UNCAUGHT EXCEPTION - exiting for systemd restart:",
    err && err.message ? err.message : err
  );
  process.exit(1);
});
