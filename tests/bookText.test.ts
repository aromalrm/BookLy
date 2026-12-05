import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  isHeading,
  minutesLeftInChapter,
  parseBook,
  percentAt,
  splitChapters,
  stripGutenberg,
  toParagraphs,
} from '../src/lib/bookText';
import { segmentParagraph } from '../src/components/reader/selection';
import { currentTimeOfDay, stampCount, streak } from '../src/lib/store';

const raw = readFileSync(new URL('./fixtures/pg1342.txt', import.meta.url), 'utf8');

describe('stripGutenberg', () => {
  it('removes the licence header and footer', () => {
    const t = stripGutenberg(raw);
    expect(t.startsWith('PRIDE AND PREJUDICE')).toBe(true);
    expect(t).not.toMatch(/START OF THE PROJECT/);
    expect(t).not.toMatch(/Licence text/);
  });
  it('leaves text without markers alone', () => {
    expect(stripGutenberg('  Hello\r\nworld ')).toBe('Hello\nworld');
  });
});

describe('toParagraphs', () => {
  it('joins hard-wrapped lines', () => {
    expect(toParagraphs('one\ntwo\n\nthree')).toEqual(['one two', 'three']);
  });
  it('keeps line breaks for indented verse', () => {
    expect(toParagraphs('  Roses are red,\n  violets are blue')).toEqual(['Roses are red,\nviolets are blue']);
  });
  it('drops _italic_ underscores', () => {
    expect(toParagraphs('a _very_ fine day')).toEqual(['a very fine day']);
  });
});

describe('isHeading', () => {
  it.each(['CHAPTER I.', 'Chapter 12', 'CHAPTER IV. The Pool of Tears', 'BOOK ONE', 'STAVE III.', 'XIV.', 'PREFACE'])(
    'accepts %s',
    (h) => expect(isHeading(h)).toBe(true),
  );
  it.each(['I went home.', 'Part of the reason was simple.', 'Book reviews are rare', 'A'.repeat(80)])(
    'rejects %s',
    (h) => expect(isHeading(h)).toBe(false),
  );
});

describe('splitChapters / parseBook', () => {
  const book = parseBook(raw);
  it('ignores the table of contents and finds the real chapters', () => {
    expect(book.chapters.map((c) => c.title)).toEqual(['Front Matter', 'CHAPTER I', 'CHAPTER II', 'CHAPTER III']);
  });
  it('starts chapter one with its first sentence', () => {
    expect(book.chapters[1].paragraphs[0]).toMatch(/^It is a truth universally acknowledged/);
  });
  it('tracks cumulative offsets', () => {
    expect(book.chapterOffsets).toHaveLength(book.chapters.length + 1);
    expect(book.chapterOffsets.at(-1)).toBe(book.totalChars);
  });
  it('uses a short line after a heading as the chapter name', () => {
    const ps = ['CHAPTER I.', 'Down the Rabbit-Hole', 'x'.repeat(500), 'CHAPTER II.', 'y'.repeat(500)];
    expect(splitChapters(ps).map((c) => c.title)).toEqual(['CHAPTER I: Down the Rabbit-Hole', 'CHAPTER II']);
  });
  it('falls back to fixed-size parts when there are no headings', () => {
    const ps = Array.from({ length: 100 }, () => 'z'.repeat(1000));
    const ch = splitChapters(ps);
    expect(ch.length).toBeGreaterThan(2);
    expect(ch[0].title).toBe('Part 1');
  });
});

describe('progress math', () => {
  const book = parseBook(raw);
  it('is 0 at the start and grows monotonically', () => {
    expect(percentAt(book, 0, 0)).toBe(0);
    const a = percentAt(book, 1, 0);
    const b = percentAt(book, 1, 5);
    const c = percentAt(book, 3, 0);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
    expect(c).toBeLessThan(1);
  });
  it('estimates minutes left in chapter', () => {
    const full = minutesLeftInChapter(book, 1, 0);
    expect(full).toBeGreaterThan(0);
    expect(minutesLeftInChapter(book, 1, book.chapters[1].paragraphs.length)).toBe(0);
  });
});

describe('segmentParagraph', () => {
  const base = { bookId: 1, chapter: 0, text: '', createdAt: 0 };
  it('splits a paragraph around highlights, including ones spanning paragraphs', () => {
    const hs = [
      { ...base, id: 'a', startPara: 0, startOff: 4, endPara: 0, endOff: 9 },
      { ...base, id: 'b', startPara: 0, startOff: 12, endPara: 2, endOff: 3 },
    ];
    const segs = segmentParagraph('The quick brown fox', 0, hs);
    expect(segs.map((s) => [s.text, s.hl?.id])).toEqual([
      ['The ', undefined],
      ['quick', 'a'],
      [' br', undefined],
      ['own fox', 'b'],
    ]);
    expect(segmentParagraph('middle', 1, hs).map((s) => s.hl?.id)).toEqual(['b']);
  });
});

describe('streak', () => {
  it('counts consecutive days ending today or yesterday', () => {
    const now = new Date(2026, 11, 5);
    expect(streak({ '2026-12-05': 3, '2026-12-04': 1, '2026-12-02': 9 }, now)).toBe(2);
    expect(streak({ '2026-12-04': 1, '2026-12-03': 1 }, now)).toBe(2);
    expect(streak({ '2026-12-01': 1 }, now)).toBe(0);
  });
});

describe('loyalty stamps & time of day', () => {
  it('awards one stamp per day the goal was hit', () => {
    expect(stampCount({ a: 10, b: 9, c: 25 }, 10)).toBe(2);
  });
  it('maps the clock to a sky', () => {
    expect(currentTimeOfDay('auto', new Date(2026, 0, 1, 8))).toBe('morning');
    expect(currentTimeOfDay('auto', new Date(2026, 0, 1, 18))).toBe('golden');
    expect(currentTimeOfDay('auto', new Date(2026, 0, 1, 23))).toBe('night');
    expect(currentTimeOfDay('day', new Date(2026, 0, 1, 23))).toBe('day');
  });
});
