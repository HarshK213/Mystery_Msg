/**
 * Simple in-memory fixed-window rate limiter for the public (no-auth)
 * feedback submission route. Keyed by client IP. This is per-server-instance
 * state — good enough to blunt obvious abuse; swap for a shared store
 * (e.g. Redis) if running multiple instances.
 */

type Bucket = {
  count: number;
  windowStart: number;
};

const buckets = new Map<string, Bucket>();

// Max N requests per window per IP
const MAX_REQUESTS = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export const getClientIp = (request: Request): string => {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
};

export const isRateLimited = (
  key: string,
  max = MAX_REQUESTS,
  windowMs = WINDOW_MS,
): boolean => {
  const now = Date.now();
  const bucket = buckets.get(key);

  // Opportunistic cleanup so the map doesn't grow forever
  if (buckets.size > 10000) {
    for (const [k, v] of buckets) {
      if (now - v.windowStart > windowMs) buckets.delete(k);
    }
  }

  if (!bucket || now - bucket.windowStart > windowMs) {
    buckets.set(key, { count: 1, windowStart: now });
    return false;
  }

  bucket.count += 1;
  return bucket.count > max;
};
