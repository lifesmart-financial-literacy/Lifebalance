/**
 * Analytics API auth: local ANALYTICS_API_KEY (comma-separated for rotation)
 * plus optional central introspect (LIFESMART_KEYS_INTROSPECT_URL + LIFESMART_KEYS_APP_TOKEN).
 */

const INTROSPECT_CACHE_TTL_MS = 5 * 60 * 1000;
const introspectCache = new Map();

/** Constant-time string compare (Web Crypto). Length mismatch always fails. */
export function timingSafeEqualString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const enc = new TextEncoder();
  const left = enc.encode(a);
  const right = enc.encode(b);
  if (left.byteLength !== right.byteLength) {
    // Still touch a buffer so length leaks are less useful as an oracle.
    const dummy = left.byteLength ? left : right;
    if (dummy.byteLength && typeof crypto !== 'undefined' && crypto.subtle?.timingSafeEqual) {
      crypto.subtle.timingSafeEqual(dummy, dummy);
    }
    return false;
  }
  if (typeof crypto !== 'undefined' && crypto.subtle?.timingSafeEqual) {
    return crypto.subtle.timingSafeEqual(left, right);
  }
  // Node < timingSafeEqual on subtle (older): fall back carefully.
  let out = 0;
  for (let i = 0; i < left.length; i += 1) out |= left[i] ^ right[i];
  return out === 0;
}

export function parseApiKeys(raw) {
  if (raw == null) return [];
  const text = String(raw).trim();
  if (!text) return [];
  return text
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
}

export function extractPresentedKey(request) {
  const header = request.headers.get('authorization') || request.headers.get('Authorization');
  if (header) {
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (match) return match[1].trim();
  }
  const xKey = request.headers.get('x-api-key') || request.headers.get('X-API-Key');
  if (xKey) return xKey.trim();
  return null;
}

function matchesLocalKey(presented, configuredKeys) {
  for (const key of configuredKeys) {
    if (timingSafeEqualString(presented, key)) return true;
  }
  return false;
}

async function introspectKey(presented, env) {
  const url = (env.LIFESMART_KEYS_INTROSPECT_URL || '').trim();
  const appToken = (env.LIFESMART_KEYS_APP_TOKEN || '').trim();
  if (!url || !appToken) return false;

  const cacheKey = presented;
  const cached = introspectCache.get(cacheKey);
  const now = Date.now();
  if (cached && cached.expiresAt > now) return cached.active;

  let active = false;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${appToken}`,
      },
      body: JSON.stringify({
        token: presented,
        app: 'lifebalance',
        scope: 'analytics:read',
      }),
    });
    if (res.ok) {
      const body = await res.json();
      active =
        body &&
        body.active === true &&
        (!body.app || body.app === 'lifebalance') &&
        (!body.scopes ||
          (Array.isArray(body.scopes) && body.scopes.includes('analytics:read')));
    }
  } catch {
    // Fail closed on network/parse errors.
    active = false;
  }

  introspectCache.set(cacheKey, { active, expiresAt: now + INTROSPECT_CACHE_TTL_MS });
  return active;
}

/**
 * @returns {{ ok: true } | { ok: false, status: number, error: string }}
 */
export async function authorizeAnalyticsRequest(request, env, options = {}) {
  const { allowIntrospect = true } = options;
  const configuredKeys = parseApiKeys(env.ANALYTICS_API_KEY);
  const presented = extractPresentedKey(request);

  if (configuredKeys.length === 0 && !(env.LIFESMART_KEYS_INTROSPECT_URL && env.LIFESMART_KEYS_APP_TOKEN)) {
    return { ok: false, status: 503, error: 'analytics_api_disabled' };
  }

  if (!presented) {
    return { ok: false, status: 401, error: 'unauthorized' };
  }

  if (configuredKeys.length > 0 && matchesLocalKey(presented, configuredKeys)) {
    return { ok: true };
  }

  if (allowIntrospect && (await introspectKey(presented, env))) {
    return { ok: true };
  }

  // If only introspect is configured and local keys are empty, missing local is OK
  // as long as introspect was tried. Still 401 on failure.
  if (configuredKeys.length === 0) {
    // Introspect was the only path and it failed (or was skipped).
    return { ok: false, status: 401, error: 'unauthorized' };
  }

  return { ok: false, status: 401, error: 'unauthorized' };
}

/** Clear introspect cache (tests). */
export function clearIntrospectCache() {
  introspectCache.clear();
}
