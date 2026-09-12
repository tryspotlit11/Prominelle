/* ── Rate limit ──────────────────────────────────────────────────────────
   In-memory fixed window, keyed by IP. Enough for the public /tools
   routes, which are unauthenticated endpoints that make our server fetch
   a URL a stranger chose.

   Deliberately not durable: on serverless this resets per instance, which
   softens the limit but never removes it. Move to Upstash/Redis when
   tool traffic justifies it.
   ───────────────────────────────────────────────────────────────────── */

interface Window {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Window>();

/** Opportunistic sweep so the map cannot grow without bound. */
function sweep(now: number) {
  if (buckets.size < 5000) return;
  for (const [key, w] of buckets) {
    if (w.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const w = { count: 1, resetAt: now + windowMs };
    buckets.set(key, w);
    return { ok: true, remaining: limit - 1, resetAt: w.resetAt };
  }

  existing.count += 1;
  const remaining = Math.max(0, limit - existing.count);

  return {
    ok: existing.count <= limit,
    remaining,
    resetAt: existing.resetAt,
  };
}

/** Best-effort client IP from proxy headers. */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
