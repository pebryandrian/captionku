const WINDOW_MS = 60 * 60 * 1000;

// Catatan: disimpan in-memory. Cukup untuk demo satu instance.
// Di Vercel serverless, Instance mungkin berbeda → ganti ke Upstash Redis untuk produksi.
const buckets = new Map<string, { count: number; resetAt: number }>();

/** Bersihkan entri kedaluwarsa agar Map tidak membengkak. */
function cleanup(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export function checkRateLimit(ip: string, limit: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(ip);

  if (!bucket || bucket.resetAt <= now) {
    const fresh = { count: 1, resetAt: now + WINDOW_MS };
    buckets.set(ip, fresh);
    if (buckets.size % 50 === 0) cleanup(now);
    return { allowed: true, limit, remaining: limit - 1, resetAt: fresh.resetAt };
  }

  if (bucket.count >= limit) {
    return { allowed: false, limit, remaining: 0, resetAt: bucket.resetAt };
  }

  bucket.count += 1;
  return { allowed: true, limit, remaining: limit - bucket.count, resetAt: bucket.resetAt };
}
