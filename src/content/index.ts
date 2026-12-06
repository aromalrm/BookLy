import { BOOKS_1 } from './books-1';
import { BOOKS_2 } from './books-2';
import { BOOKS_3 } from './books-3';
import { BOOKS_4 } from './books-4';
import { categoryLabel, type CategoryId, type Summary } from './types';

export * from './types';

export const SUMMARIES: Summary[] = [...BOOKS_1, ...BOOKS_2, ...BOOKS_3, ...BOOKS_4];

const byId = new Map(SUMMARIES.map((s) => [s.id, s]));
export const getSummary = (id: string) => byId.get(id);

export interface Collection {
  id: string;
  title: string;
  blurb: string;
  ids: string[];
}

export const COLLECTIONS: Collection[] = [
  { id: 'stoic-starter', title: 'Stoic starter pack', blurb: 'Three ancient voices on staying steady', ids: ['meditations', 'enchiridion', 'shortness-of-life'] },
  { id: 'time', title: 'Make time for what matters', blurb: 'Reclaim your hours and attention', ids: ['shortness-of-life', 'twenty-four-hours', 'walden', 'tao-te-ching'] },
  { id: 'money-basics', title: 'Money, the classic way', blurb: 'Timeless rules for earning and keeping it', ids: ['art-of-money-getting', 'wealth-of-nations', 'science-of-getting-rich', 'acres-of-diamonds'] },
  { id: 'lead', title: 'Think like a strategist', blurb: 'Power, planning and people', ids: ['art-of-war', 'the-prince', 'the-republic'] },
  { id: 'grit', title: 'Lives of grit', blurb: 'True stories of rising against the odds', ids: ['franklin-autobiography', 'up-from-slavery', 'douglass-narrative'] },
  { id: 'inner-calm', title: 'Inner calm', blurb: 'Slow down and breathe', ids: ['tao-te-ching', 'the-prophet', 'walden', 'as-a-man-thinketh'] },
];

export const byCategory = (c: CategoryId) => SUMMARIES.filter((s) => s.category === c);

/** Simple, forgiving search across titles, authors, hooks and idea titles. */
export function searchSummaries(q: string, pool: Summary[] = SUMMARIES): Summary[] {
  const terms = q.toLowerCase().split(/[\s,]+/).filter((t) => t.length > 1);
  if (!terms.length) return q.trim() ? [] : pool;
  // Loose stemming so "stoic" finds "stoicism" and "habits" finds "habit".
  const stem = (t: string) => (t.length > 4 ? t.replace(/(ism|ists?|ing|ness|es|s)$/, '') : t);
  return pool
    .map((s) => {
      const head = `${s.title} ${s.author}`.toLowerCase();
      const hay = [head, s.hook, s.about, s.category, categoryLabel(s.category), ...s.forWho, ...s.ideas.flatMap((i) => [i.title, i.line])]
        .join(' ')
        .toLowerCase();
      let score = 0;
      let hits = 0;
      for (const t of terms) {
        const k = stem(t);
        if (head.includes(k)) score += 4;
        if (hay.includes(k)) {
          hits++;
          score += 1;
        }
      }
      // Every term matching ranks first; partial matches still show up below.
      return hits ? { s, score: score + (hits === terms.length ? 10 : 0) } : null;
    })
    .filter((x): x is { s: Summary; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s);
}

export interface Insight {
  id: string;
  summaryId: string;
  ideaIndex: number;
  title: string;
  line: string;
  text: string;
}

/** Every key idea doubles as a bite-size insight. */
export function insightFor(s: Summary, i: number): Insight {
  const idea = s.ideas[i];
  return { id: `${s.id}#${i}`, summaryId: s.id, ideaIndex: i, title: idea.title, line: idea.line, text: idea.body[0] };
}

const hash = (str: string) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** A stable daily set of insights, weighted toward the reader's interests. */
export function dailyInsights(dateKey: string, interests: CategoryId[], n = 6, pool: Summary[] = SUMMARIES): Insight[] {
  const preferred = pool.filter((s) => interests.includes(s.category));
  const all = pool.flatMap((s) => s.ideas.map((_, i) => insightFor(s, i)));
  const fav = new Set(preferred.map((s) => s.id));
  const ranked = all
    .map((ins) => ({ ins, k: hash(dateKey + ins.id) / 2 ** 32 - (fav.has(ins.summaryId) ? 0.35 : 0) }))
    .sort((a, b) => a.k - b.k);
  const out: Insight[] = [];
  const seenBooks = new Set<string>();
  for (const { ins } of ranked) {
    if (seenBooks.has(ins.summaryId)) continue;
    seenBooks.add(ins.summaryId);
    out.push(ins);
    if (out.length === n) break;
  }
  return out;
}

export function gutenbergUrl(s: Pick<Summary, 'gutenbergId' | 'title' | 'author'>): string {
  return s.gutenbergId
    ? `https://www.gutenberg.org/ebooks/${s.gutenbergId}`
    : `https://www.gutenberg.org/ebooks/search/?query=${encodeURIComponent(`${s.title} ${s.author}`)}`;
}
