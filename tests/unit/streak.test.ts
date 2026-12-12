import { describe, expect, it } from 'vitest';
import type { UserStreak } from '../../src/types/domain';
import { applyStreakActivity, getLocalDateString } from '../../src/utils/streak';

describe('streak calculations', () => {
  const base: UserStreak = {
    userId: 'u1',
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: null,
    streakFreezes: 1,
    activeDates: [],
  };

  it('starts a streak at 1 on first activity', () => {
    const now = new Date('2026-12-12T10:00:00Z');
    const { updated, incremented } = applyStreakActivity(base, 'UTC', now);
    expect(incremented).toBe(true);
    expect(updated.currentStreak).toBe(1);
    expect(updated.lastActivityDate).toBe('2026-12-12');
  });

  it('does not double-increment on the same local calendar day', () => {
    const now = new Date('2026-12-12T22:00:00Z');
    const existing: UserStreak = {
      ...base,
      currentStreak: 4,
      longestStreak: 4,
      lastActivityDate: '2026-12-12',
      activeDates: ['2026-12-12'],
    };
    const { updated, incremented } = applyStreakActivity(existing, 'UTC', now);
    expect(incremented).toBe(false);
    expect(updated.currentStreak).toBe(4);
  });

  it('consumes a streak freeze across a 1-day missed gap', () => {
    const now = new Date('2026-12-14T10:00:00Z');
    const existing: UserStreak = {
      ...base,
      currentStreak: 5,
      longestStreak: 5,
      lastActivityDate: '2026-12-12',
      streakFreezes: 1,
    };
    const { updated, incremented } = applyStreakActivity(existing, 'UTC', now);
    expect(incremented).toBe(true);
    expect(updated.currentStreak).toBe(6);
    expect(updated.streakFreezes).toBe(0);
  });

  it('computes calendar date accurately across timezones', () => {
    const utcMidnight = new Date('2026-12-12T20:00:00Z');
    expect(getLocalDateString('Asia/Kolkata', utcMidnight)).toBe('2026-12-13');
    expect(getLocalDateString('America/New_York', utcMidnight)).toBe('2026-12-12');
  });
});
