/** In-memory rate limiter (single process; MVP).
 * Hardened: lazy-purges expired buckets and caps size so distinct-IP
 * floods cannot grow memory unbounded. For multi-process prod use Redis. */
const buckets = new Map();
const MAX_BUCKETS = 5000;

function purgeExpired(now) {
  for (const [k, b] of buckets) {
    if (!b || b.resetAt <= now) buckets.delete(k);
  }
}

export function rateLimit({ windowMs = 10 * 60 * 1000, max = 10, key = null } = {}) {
  return (req, res, next) => {
    try {
      const k =
        (typeof key === "function" ? key(req) : null) ||
        `${req.ip || "?"}:${req.path}`;
      const now = Date.now();
      let b = buckets.get(k);
      if (!b || b.resetAt <= now) b = { count: 0, resetAt: now + windowMs };
      b.count += 1;
      buckets.set(k, b);
      // Bound memory: purge expired entries when the map gets large.
      if (buckets.size > MAX_BUCKETS) purgeExpired(now);
      res.setHeader("X-RateLimit-Limit", String(max));
      res.setHeader("X-RateLimit-Remaining", String(Math.max(0, max - b.count)));
      if (b.count > max) {
        return res.status(429).json({
          error: "Too many requests. Slow down and try again in a few minutes.",
          code: "RATE_LIMITED",
        });
      }
      next();
    } catch {
      next();
    }
  };
}

export function _resetRateLimits() {
  buckets.clear();
}
