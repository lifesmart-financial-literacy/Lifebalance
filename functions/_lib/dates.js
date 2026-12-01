const TZ = 'Europe/London';

/** Format a Date as YYYY-MM-DD in Europe/London. */
export function formatLondonDate(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function isValidYmd(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Default range: last 28 calendar days inclusive ending today (London). */
export function defaultRange(now = new Date()) {
  const to = formatLondonDate(now);
  const start = new Date(now.getTime() - 27 * 24 * 60 * 60 * 1000);
  const from = formatLondonDate(start);
  return { from, to };
}

export function parseRange(searchParams, now = new Date()) {
  const fallback = defaultRange(now);
  let from = searchParams.get('from') || fallback.from;
  let to = searchParams.get('to') || fallback.to;
  if (!isValidYmd(from) || !isValidYmd(to)) {
    return { error: 'invalid_range' };
  }
  if (from > to) {
    return { error: 'invalid_range' };
  }
  return { from, to };
}

/** Inclusive list of YYYY-MM-DD from→to. */
export function eachDay(from, to) {
  const out = [];
  let [y, m, d] = from.split('-').map(Number);
  const end = to;
  for (;;) {
    const ymd = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    out.push(ymd);
    if (ymd === end) break;
    const next = new Date(Date.UTC(y, m - 1, d + 1));
    y = next.getUTCFullYear();
    m = next.getUTCMonth() + 1;
    d = next.getUTCDate();
    if (out.length > 400) break;
  }
  return out;
}

/** Monday (ISO) week start YYYY-MM-DD for a London calendar day string. */
export function weekStart(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay(); // 0 Sun .. 6 Sat
  const offset = day === 0 ? -6 : 1 - day;
  const monday = new Date(Date.UTC(y, m - 1, d + offset));
  return `${monday.getUTCFullYear()}-${String(monday.getUTCMonth() + 1).padStart(2, '0')}-${String(
    monday.getUTCDate(),
  ).padStart(2, '0')}`;
}
