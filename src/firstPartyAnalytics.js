/**
 * First-party aggregate analytics for Life Balance.
 * Fire-and-forget POSTs to the Pages Function collect endpoint. No PII.
 * Safe when the Function or KV binding is missing (server no-ops / network ignored).
 */

const COLLECT_URL = '/api/analytics/collect';

function postEvents(events) {
  if (typeof fetch !== 'function' || !events?.length) return;
  const body = JSON.stringify({ events });
  try {
    const ok = fetch(COLLECT_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'same-origin',
    });
    if (ok && typeof ok.catch === 'function') ok.catch(() => {});
  } catch {
    /* ignore */
  }
}

/** Record closed catalogue / class_launch events server-side (aggregates only). */
export function recordFirstPartyEvents(events) {
  postEvents(events);
}

export function isClassLaunchContext(win = typeof window !== 'undefined' ? window : undefined) {
  if (!win) return false;
  try {
    if (win.self !== win.top) return true;
  } catch {
    return true;
  }
  try {
    const from = new URLSearchParams(win.location.search).get('from');
    if (from === 'lesson') return true;
  } catch {
    /* ignore */
  }
  try {
    const ref = win.document?.referrer || '';
    if (/lifesmart\.live/i.test(ref)) return true;
  } catch {
    /* ignore */
  }
  return false;
}

export function resolveToolEntry(win = typeof window !== 'undefined' ? window : undefined) {
  if (isClassLaunchContext(win)) return 'lesson';
  try {
    const from = new URLSearchParams(win.location.search).get('from');
    if (from === 'home' || from === 'lesson' || from === 'link') return from;
  } catch {
    /* ignore */
  }
  return 'direct';
}

let classLaunchSent = false;

/** Once per page load: count a LifeSmart.live / lesson launch. */
export function maybeRecordClassLaunch(win = typeof window !== 'undefined' ? window : undefined) {
  if (classLaunchSent) return false;
  if (!isClassLaunchContext(win)) return false;
  classLaunchSent = true;
  recordFirstPartyEvents([{ name: 'class_launch' }]);
  return true;
}

/** Test helper. */
export function resetFirstPartyAnalyticsForTests() {
  classLaunchSent = false;
}
