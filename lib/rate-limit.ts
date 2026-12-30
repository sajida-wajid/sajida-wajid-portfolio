/**
 * Small in-memory fixed-window rate limiter (server-side only).
 *
 * Note: on serverless hosting each function instance has its own memory,
 * so this is a fast first line of defence, not an exact global counter.
 * The contact form ALSO enforces durable limits in the database
 * (3 per email/hour, 30 total/hour), which is the authoritative layer.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5_000;

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      // Drop expired buckets so memory stays bounded under attack.
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
      if (buckets.size >= MAX_BUCKETS) buckets.clear();
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Check a bucket without counting this attempt (e.g. before a login). */
export function rateLimitPeek(
  key: string,
  limit: number,
): { allowed: boolean; retryAfterSeconds: number } {
  const bucket = buckets.get(key);
  const now = Date.now();
  if (!bucket || bucket.resetAt <= now || bucket.count < limit) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

/** Count one failed attempt (e.g. a wrong admin password). */
export function rateLimitHit(key: string, windowMs: number): void {
  rateLimit(key, Number.MAX_SAFE_INTEGER, windowMs);
}

/** Best-effort client IP behind Vercel/other proxies. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return (request.headers.get("x-real-ip") ?? "unknown").slice(0, 64);
}
