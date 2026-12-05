/**
 * Daily-practice streak. Pure so it can be tested without a database.
 *
 * Days are counted at local midnight for the audience (Kazakhstan, UTC+5/+6),
 * not UTC: someone practising at 03:00 Tuesday local is still 21:00 Monday in
 * UTC, and used to lose the day.
 */
export const TZ_OFFSET_MS = 6 * 60 * 60 * 1000;

export function startOfLocalDay(now: number): number {
  const shifted = new Date(now + TZ_OFFSET_MS);
  shifted.setUTCHours(0, 0, 0, 0);
  return shifted.getTime() - TZ_OFFSET_MS;
}

/**
 * The streak after practising at `now`. `lastUpdate` is the start of the last
 * day that already counted, or undefined for someone who has never practised.
 */
export function nextStreak(
  current: number,
  lastUpdate: number | undefined,
  now: number,
): { currentStreak: number; lastStreakUpdate: number } | null {
  const today = startOfLocalDay(now);
  if (lastUpdate !== undefined && lastUpdate >= today) return null; // already counted today
  const days = lastUpdate === undefined ? null : Math.round((today - lastUpdate) / 86_400_000);
  return {
    currentStreak: days === 1 ? current + 1 : 1,
    lastStreakUpdate: today,
  };
}
