type BucketEntry = {
  timestamps: number[];
};

const buckets = new Map<string, BucketEntry>();
const MAX_BUCKETS = 5000;

/**
 * Simple per-instance sliding-window rate limiter keyed by user/route.
 * Prevents burst abuse without external Redis dependencies.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, entry] of buckets.entries()) {
      const recent = entry.timestamps.filter((ts) => ts > cutoff);
      if (recent.length === 0) {
        buckets.delete(k);
      } else {
        entry.timestamps = recent;
      }
    }
  }

  const entry = buckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, entry);
    return { allowed: false, retryAfterSec };
  }

  entry.timestamps.push(now);
  buckets.set(key, entry);
  return { allowed: true, retryAfterSec: 0 };
}
