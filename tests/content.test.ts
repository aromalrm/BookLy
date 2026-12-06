import { describe, expect, it } from 'vitest';
import { CATEGORIES, COLLECTIONS, SUMMARIES, dailyInsights, getSummary, minutesFor, searchSummaries } from '../src/content';

describe('summaries', () => {
  it('has unique ids', () => {
    expect(new Set(SUMMARIES.map((s) => s.id)).size).toBe(SUMMARIES.length);
  });

  it.each(SUMMARIES.map((s) => [s.id, s] as const))('%s is complete', (_id, s) => {
    expect(s.title && s.author && s.hook && s.about).toBeTruthy();
    expect(CATEGORIES.map((c) => c.id)).toContain(s.category);
    expect(s.forWho.length).toBeGreaterThanOrEqual(2);
    expect(s.ideas.length).toBeGreaterThanOrEqual(4);
    for (const idea of s.ideas) {
      expect(idea.title).toBeTruthy();
      expect(idea.line).toBeTruthy();
      expect(idea.body.length).toBeGreaterThan(0);
    }
    expect(s.takeaways.length).toBeGreaterThanOrEqual(3);
    expect(s.source).toBe('bookly');
    expect(minutesFor(s)).toBeGreaterThan(0);
  });

  it('collections point at real summaries', () => {
    for (const c of COLLECTIONS) for (const id of c.ids) expect(getSummary(id), `${c.id} → ${id}`).toBeTruthy();
  });
});

describe('search', () => {
  it('finds by title and author', () => {
    expect(searchSummaries('walden')[0].id).toBe('walden');
    expect(searchSummaries('thoreau')[0].id).toBe('walden');
  });
  it('matches topics in the description, loosely', () => {
    expect(searchSummaries('stoic calm').length).toBeGreaterThan(0);
    expect(searchSummaries('habits').length).toBeGreaterThan(0);
  });
  it('returns nothing for nonsense', () => {
    expect(searchSummaries('zzqx')).toEqual([]);
  });
});

describe('daily insights', () => {
  it('are stable for a day and change between days', () => {
    const a = dailyInsights('2026-06-10', ['philosophy']);
    expect(dailyInsights('2026-06-10', ['philosophy'])).toEqual(a);
    expect(dailyInsights('2026-06-11', ['philosophy']).map((x) => x.id)).not.toEqual(a.map((x) => x.id));
  });
  it('take one idea per book', () => {
    const a = dailyInsights('2026-06-10', []);
    expect(a).toHaveLength(6);
    expect(new Set(a.map((x) => x.summaryId)).size).toBe(6);
  });
});
