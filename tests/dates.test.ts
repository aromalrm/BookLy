import { describe, expect, it } from 'vitest';
import { addDays, bestStreak, dayKey, streak } from '../src/lib/dates';

const now = new Date(2026, 5, 10, 12);
const days = (...offsets: number[]) => Object.fromEntries(offsets.map((o) => [dayKey(addDays(now, o)), 120]));

describe('streaks', () => {
  it('counts consecutive days ending today', () => {
    expect(streak(days(0, -1, -2), now)).toBe(3);
  });
  it('still counts from yesterday when today is not done yet', () => {
    expect(streak(days(-1, -2), now)).toBe(2);
  });
  it('breaks on a gap', () => {
    expect(streak(days(0, -2, -3), now)).toBe(1);
    expect(streak(days(-2, -3), now)).toBe(0);
  });
  it('ignores days under a minute', () => {
    expect(streak({ ...days(-1), [dayKey(now)]: 30 }, now)).toBe(1);
  });
  it('finds the best run, across month ends', () => {
    const d = new Date(2026, 0, 30);
    const s = Object.fromEntries([0, 1, 2, 3, 6, 7].map((o) => [dayKey(addDays(d, o)), 90]));
    expect(bestStreak(s)).toBe(4);
  });
});
