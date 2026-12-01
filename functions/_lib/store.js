import { METRIC_NAMES } from './config.js';
import { eachDay, formatLondonDate, weekStart } from './dates.js';

function metricKey(day, name) {
  return `m:${day}:${name}`;
}

function eventKey(day, name) {
  return `e:${day}:${name}`;
}

async function readCount(kv, key) {
  if (!kv) return 0;
  const raw = await kv.get(key);
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

async function incr(kv, key, by = 1) {
  if (!kv) return;
  const delta = Math.max(1, Math.min(20, Math.floor(Number(by) || 1)));
  const current = await readCount(kv, key);
  await kv.put(key, String(current + delta));
}

/**
 * Map a collect payload event into metric + event counter increments.
 * Aggregates only - never stores props beyond closed enums used for metric routing.
 */
export function incrementsForCollectEvent(event) {
  const name = event?.name;
  const metrics = [];
  const events = [];
  if (!name || typeof name !== 'string') return { metrics, events };

  if (name === 'class_launch') {
    metrics.push('class_launches');
    events.push('class_launch');
    return { metrics, events };
  }

  events.push(name);

  if (name === 'tool_started') {
    metrics.push('plans_created');
    if (event.entry === 'lesson') metrics.push('class_launches');
  } else if (name === 'tool_completed') {
    metrics.push('plans_completed');
  }

  return { metrics, events };
}

export async function recordCollectEvents(kv, events, day = formatLondonDate()) {
  const accepted = [];
  for (const event of events) {
    const { metrics, events: eventNames } = incrementsForCollectEvent(event);
    for (const m of metrics) {
      if (METRIC_NAMES.includes(m)) {
        await incr(kv, metricKey(day, m), 1);
        accepted.push(m);
      }
    }
    for (const e of eventNames) {
      await incr(kv, eventKey(day, e), 1);
      accepted.push(`event:${e}`);
    }
  }
  return accepted;
}

export async function sumMetric(kv, name, from, to) {
  const days = eachDay(from, to);
  let total = 0;
  for (const day of days) {
    total += await readCount(kv, metricKey(day, name));
  }
  return total;
}

export async function summaryMetrics(kv, from, to) {
  const metrics = {};
  for (const name of METRIC_NAMES) {
    metrics[name] = await sumMetric(kv, name, from, to);
  }
  return metrics;
}

export async function timeseries(kv, name, from, to, interval = 'day') {
  const days = eachDay(from, to);
  if (interval === 'week') {
    const buckets = new Map();
    for (const day of days) {
      const start = weekStart(day);
      const value = await readCount(kv, metricKey(day, name));
      buckets.set(start, (buckets.get(start) || 0) + value);
    }
    return [...buckets.entries()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, value]) => ({ date, value }));
  }
  const points = [];
  for (const day of days) {
    points.push({ date: day, value: await readCount(kv, metricKey(day, name)) });
  }
  return points;
}

export async function eventCounts(kv, from, to, limit = 50) {
  const days = eachDay(from, to);
  const known = [
    'page_view',
    'tool_started',
    'tool_step_completed',
    'tool_completed',
    'feature_used',
    'result_exported',
    'class_launch',
  ];
  const totals = new Map();
  for (const name of known) {
    let total = 0;
    for (const day of days) {
      total += await readCount(kv, eventKey(day, name));
    }
    if (total > 0) totals.set(name, total);
  }
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, Math.max(1, Math.min(200, limit)))
    .map(([name, count]) => ({ name, count }));
}

/** In-memory KV stand-in for unit tests. */
export function memoryKv() {
  const map = new Map();
  return {
    async get(key) {
      return map.has(key) ? map.get(key) : null;
    },
    async put(key, value) {
      map.set(key, String(value));
    },
    _map: map,
  };
}
