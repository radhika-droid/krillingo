import type { UserStreak } from '../types/domain';

/**
 * Computes YYYY-MM-DD in the user's configured IANA timezone.
 * Falls back safely to UTC if an invalid timezone string is encountered.
 */
export function getLocalDateString(timezone: string, referenceDate: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone || 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(referenceDate);
    const y = parts.find((p) => p.type === 'year')?.value ?? '1970';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    return referenceDate.toISOString().slice(0, 10);
  }
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function applyStreakActivity(
  streak: UserStreak,
  timezone: string,
  now: Date = new Date()
): { updated: UserStreak; incremented: boolean } {
  const today = getLocalDateString(timezone, now);
  const yesterday = addDaysToDateStr(today, -1);
  const twoDaysAgo = addDaysToDateStr(today, -2);

  let nextStreak = streak.currentStreak;
  let freezes = streak.streakFreezes;
  let incremented = false;

  if (!streak.lastActivityDate) {
    nextStreak = 1;
    incremented = true;
  } else if (streak.lastActivityDate === today) {
    incremented = false;
  } else if (streak.lastActivityDate === yesterday) {
    nextStreak = streak.currentStreak + 1;
    incremented = true;
  } else if (streak.lastActivityDate === twoDaysAgo && freezes > 0) {
    freezes -= 1;
    nextStreak = streak.currentStreak + 1;
    incremented = true;
  } else {
    nextStreak = 1;
    incremented = true;
  }

  const activeDates = streak.activeDates.includes(today)
    ? streak.activeDates
    : [...streak.activeDates.slice(-29), today];

  return {
    incremented,
    updated: {
      ...streak,
      currentStreak: nextStreak,
      longestStreak: Math.max(streak.longestStreak, nextStreak),
      lastActivityDate: today,
      streakFreezes: freezes,
      activeDates,
    },
  };
}
