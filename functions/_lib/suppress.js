import { MIN_BUCKET } from './config.js';

/** Return n, or null when below the minimum identifiable-bucket size. */
export function suppressCount(n, min = MIN_BUCKET) {
  const value = Number(n) || 0;
  if (value > 0 && value < min) return null;
  return value;
}

/**
 * Apply bucket suppression to a metrics object.
 * Keys with suppressed values are omitted (not stringified as "<5") so summary stays numeric.
 */
export function suppressMetrics(metrics, min = MIN_BUCKET) {
  const out = {};
  for (const [key, value] of Object.entries(metrics || {})) {
    const next = suppressCount(value, min);
    if (next === null) continue;
    out[key] = next;
  }
  return out;
}

/** Drop timeseries points whose value is in (0, min). Zeroes stay (no activity). */
export function suppressPoints(points, min = MIN_BUCKET) {
  return (points || [])
    .map((p) => {
      const suppressed = suppressCount(p.value, min);
      if (suppressed === null) return { date: p.date, value: null, suppressed: true };
      return { date: p.date, value: suppressed };
    })
    .filter((p) => !p.suppressed)
    .map(({ date, value }) => ({ date, value }));
}
