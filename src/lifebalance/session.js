const KEY = 'lifebalance.session.v1';
const AREA_COUNT = 7;

function scoresOf(value) {
  if (!Array.isArray(value) || value.length !== AREA_COUNT) return null;
  if (!value.every((n) => typeof n === 'number' && n >= 0 && n <= 10)) return null;
  return value;
}

export function readSession() {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!parsed || typeof parsed.currentPage !== 'number') return null;
    const currentPage = parsed.currentPage;
    if (currentPage < 1 || currentPage > 5) return null;

    const baseScores = scoresOf(parsed.baseScores);
    const cashScores = scoresOf(parsed.cashScores);
    const timeScores = scoresOf(parsed.timeScores);
    if (currentPage >= 3 && !baseScores) return null;
    if (currentPage >= 4 && !cashScores) return null;
    if (currentPage >= 5 && !timeScores) return null;

    return {
      currentPage,
      baseScores: baseScores || [],
      cashScores: cashScores || [],
      timeScores: timeScores || [],
    };
  } catch {
    return null;
  }
}

export function writeSession(session) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // Private browsing can reject storage. The journey still works in memory.
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Ignore storage failures.
  }
}
