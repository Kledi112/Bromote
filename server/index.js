import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { config, validateConfig } from "./config.js";
import { createApp } from "./app.js";

const warnings = validateConfig();
for (const w of warnings) console.warn("[bromote] WARN:", w);

const app = createApp();

// Serve the Vite build in production (single-origin deploy).
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, "../dist");
if (config.isProd && fs.existsSync(dist)) {
  const express = await import("express").then((m) => m.default);
  app.use(express.static(dist));
  // SPA fallback for client routes (but never shadow /api).
  app.get(/^\/(?!api\/).*/, (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(dist, "index.html"));
  });
}

app.listen(config.port, () => {
  console.log(`[bromote] server listening on :${config.port} (${config.nodeEnv})`);
  console.log(`[bromote] callback: ${config.xRedirectUri}`);
});
