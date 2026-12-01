import { authorizeAnalyticsRequest } from '../../../_lib/auth.js';
import { APP_ID, APP_VERSION, METRIC_DEFS, METRIC_NAMES } from '../../../_lib/config.js';
import { handleCorsPreflight } from '../../../_lib/cors.js';
import { parseRange } from '../../../_lib/dates.js';
import { rateLimit } from '../../../_lib/rate-limit.js';
import { errorJson, json } from '../../../_lib/response.js';
import { eventCounts, summaryMetrics, timeseries } from '../../../_lib/store.js';
import { suppressMetrics, suppressPoints } from '../../../_lib/suppress.js';

function routeParts(context) {
  const raw = context.params?.route;
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
}

export async function onRequestOptions(context) {
  return handleCorsPreflight(context.request);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const parts = routeParts(context);
  const head = parts[0] || '';

  if (head === 'health' && parts.length === 1) {
    return json(request, {
      app: APP_ID,
      version: APP_VERSION,
      ok: true,
      time: new Date().toISOString(),
    });
  }

  const auth = await authorizeAnalyticsRequest(request, env);
  if (!auth.ok) return errorJson(request, auth.status, auth.error);

  const limited = await rateLimit(request, { bucket: 'analytics-read', limit: 120 });
  if (!limited.ok) {
    return errorJson(request, 429, 'rate_limited');
  }

  const url = new URL(request.url);
  const kv = env.ANALYTICS;

  if (head === 'metrics' && parts.length === 1) {
    return json(request, {
      app: APP_ID,
      version: APP_VERSION,
      metrics: METRIC_DEFS.map((m) => ({ name: m.name, description: m.description })),
    });
  }

  if (head === 'summary' && parts.length === 1) {
    const range = parseRange(url.searchParams);
    if (range.error) return errorJson(request, 400, range.error);
    const metricsRaw = kv ? await summaryMetrics(kv, range.from, range.to) : Object.fromEntries(METRIC_NAMES.map((n) => [n, 0]));
    return json(request, {
      app: APP_ID,
      version: APP_VERSION,
      range: { from: range.from, to: range.to },
      generatedAt: new Date().toISOString(),
      metrics: suppressMetrics(metricsRaw),
      sources: kv ? ['kv:ANALYTICS'] : ['unavailable'],
    });
  }

  if (head === 'timeseries' && parts.length === 1) {
    const metric = url.searchParams.get('metric') || '';
    if (!METRIC_NAMES.includes(metric)) return errorJson(request, 400, 'unknown_metric');
    const interval = url.searchParams.get('interval') || 'day';
    if (interval !== 'day' && interval !== 'week') return errorJson(request, 400, 'invalid_interval');
    const range = parseRange(url.searchParams);
    if (range.error) return errorJson(request, 400, range.error);
    const pointsRaw = kv
      ? await timeseries(kv, metric, range.from, range.to, interval)
      : [];
    return json(request, {
      app: APP_ID,
      metric,
      interval,
      points: suppressPoints(pointsRaw),
    });
  }

  if (head === 'events' && parts.length === 1) {
    const range = parseRange(url.searchParams);
    if (range.error) return errorJson(request, 400, range.error);
    const limit = Number(url.searchParams.get('limit') || '50');
    const rows = kv ? await eventCounts(kv, range.from, range.to, limit) : [];
    const events = rows
      .map((row) => {
        if (row.count > 0 && row.count < 5) return null;
        return row;
      })
      .filter(Boolean);
    return json(request, {
      app: APP_ID,
      version: APP_VERSION,
      range: { from: range.from, to: range.to },
      events,
    });
  }

  return errorJson(request, 404, 'not_found');
}
