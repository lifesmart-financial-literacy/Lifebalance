/**
 * Cheap best-effort rate limit using Cache API when available.
 * Fail open if Cache is missing (local unit tests).
 */

export async function rateLimit(request, { bucket, limit = 120, windowMs = 60_000 } = {}) {
  if (typeof caches === 'undefined') return { ok: true };

  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('CF-Connecting-IP') ||
    'unknown';
  const slot = Math.floor(Date.now() / windowMs);
  const keyUrl = `https://lifebalance.rate/${bucket}/${ip}/${slot}`;
  const cache = caches.default;
  const existing = await cache.match(keyUrl);
  let count = 0;
  if (existing) {
    count = Number(existing.headers.get('x-rate-count') || '0') || 0;
  }
  count += 1;
  const res = new Response(null, {
    headers: {
      'x-rate-count': String(count),
      'cache-control': `max-age=${Math.ceil(windowMs / 1000)}`,
    },
  });
  try {
    await cache.put(keyUrl, res);
  } catch {
    return { ok: true };
  }
  if (count > limit) return { ok: false, retryAfterSec: Math.ceil(windowMs / 1000) };
  return { ok: true };
}
