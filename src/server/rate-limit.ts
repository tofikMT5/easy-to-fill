/* In-memory sliding-window rate limiter (per process). */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit({
  key,
  limit,
  windowMs,
}: {
  key: string;
  limit: number;
  windowMs: number;
}): { ok: boolean; retryAfterMs: number } {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }
  existing.count += 1;
  if (existing.count > limit) {
    return { ok: false, retryAfterMs: existing.resetAt - now };
  }
  return { ok: true, retryAfterMs: 0 };
}

/* periodic cleanup so the map doesn't grow unbounded */
let lastCleanup = Date.now();
export function sweepRateLimits() {
  const now = Date.now();
  if (now - lastCleanup < 60_000) return;
  lastCleanup = now;
  for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
}
