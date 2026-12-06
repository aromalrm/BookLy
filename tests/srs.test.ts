import { describe, expect, it } from 'vitest';
import { RELEARN_MS, intervalLabel, isDue, newCard, nextInterval, review } from '../src/lib/srs';

const DAY = 86_400_000;
const base = () => newCard({ id: 'c', kind: 'idea', summaryId: 's', ideaIndex: 0, front: 'f', back: 'b' }, 0);

describe('srs', () => {
  it('new cards are due immediately', () => {
    expect(isDue(base(), 0)).toBe(true);
  });

  it('good grows 1 → 3 → ~7 days', () => {
    let c = review(base(), 'good', 0);
    expect(c.interval).toBe(1);
    c = review(c, 'good', 0);
    expect(c.interval).toBe(3);
    c = review(c, 'good', 0);
    expect(c.interval).toBeGreaterThanOrEqual(7);
    expect(c.due).toBe(c.interval * DAY);
  });

  it('easy jumps further than good, hard less', () => {
    const c = review(review(base(), 'good', 0), 'good', 0);
    expect(nextInterval(c, 'easy')).toBeGreaterThan(nextInterval(c, 'good'));
    expect(nextInterval(c, 'hard')).toBeLessThan(nextInterval(c, 'good'));
  });

  it('again resets reps, counts a lapse and comes back in 10 minutes', () => {
    const c = review(review(base(), 'good', 0), 'again', 1000);
    expect(c.reps).toBe(0);
    expect(c.lapses).toBe(1);
    expect(c.due).toBe(1000 + RELEARN_MS);
  });

  it('ease never drops below 1.3', () => {
    let c = base();
    for (let i = 0; i < 20; i++) c = review(c, 'again', 0);
    expect(c.ease).toBe(1.3);
  });

  it('labels intervals', () => {
    expect(intervalLabel(0)).toBe('10m');
    expect(intervalLabel(3)).toBe('3d');
    expect(intervalLabel(60)).toBe('2mo');
  });
});
