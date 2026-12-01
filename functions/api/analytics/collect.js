import { COLLECT_EVENT_NAMES } from '../../_lib/config.js';
import { rateLimit } from '../../_lib/rate-limit.js';
import { errorJson, json } from '../../_lib/response.js';
import { recordCollectEvents } from '../../_lib/store.js';

/**
 * First-party aggregate ingest (no auth key — browser-callable).
 * Accepts only closed catalogue event names / class_launch. Stores counters in KV only.
 * Does not accept free text, identifiers, scores, or emails.
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  const limited = await rateLimit(request, { bucket: 'analytics-collect', limit: 60 });
  if (!limited.ok) return errorJson(request, 429, 'rate_limited');

  if (!env.ANALYTICS) {
    // Binding not configured yet — accept and no-op so the SPA never breaks.
    return json(request, { ok: true, recorded: 0, disabled: true });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return errorJson(request, 400, 'invalid_json');
  }

  const events = Array.isArray(body?.events) ? body.events.slice(0, 20) : [];
  const clean = [];
  for (const event of events) {
    if (!event || typeof event !== 'object') continue;
    const name = event.name;
    if (!COLLECT_EVENT_NAMES.includes(name)) continue;
    const row = { name };
    if (name === 'tool_started' && typeof event.entry === 'string') {
      if (['direct', 'home', 'lesson', 'link'].includes(event.entry)) row.entry = event.entry;
    }
    clean.push(row);
  }

  const accepted = await recordCollectEvents(env.ANALYTICS, clean);
  return json(request, { ok: true, recorded: accepted.length });
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
}
