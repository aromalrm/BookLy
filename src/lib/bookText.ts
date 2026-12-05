export interface Chapter {
  title: string;
  paragraphs: string[];
}

export interface ParsedBook {
  chapters: Chapter[];
  /** Cumulative character count at the start of each chapter, plus the total at the end. */
  chapterOffsets: number[];
  totalChars: number;
}

const START_RE = /\*{3}\s*START OF (THE|THIS) PROJECT GUTENBERG E?BOOK[^*]*\*{3}/i;
const END_RE = /\*{3}\s*END OF (THE|THIS) PROJECT GUTENBERG E?BOOK[^*]*\*{3}/i;

/** Remove the Project Gutenberg licence header and footer. */
export function stripGutenberg(raw: string): string {
  let text = raw.replace(/\r\n?/g, '\n').replace(/^﻿/, '');
  const start = text.match(START_RE);
  if (start?.index !== undefined) text = text.slice(start.index + start[0].length);
  const end = text.match(END_RE);
  if (end?.index !== undefined) text = text.slice(0, end.index);
  return text.trim();
}

/** Split on blank lines; join hard-wrapped lines inside a paragraph. */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block.split('\n');
      // Keep line breaks for verse / indented blocks (most lines start with whitespace).
      const indented = lines.filter((l) => /^\s{2,}/.test(l)).length;
      if (lines.length > 1 && indented >= lines.length / 2) {
        return lines.map((l) => l.trim()).join('\n');
      }
      return lines.map((l) => l.trim()).join(' ');
    })
    .map((p) => p.replace(/[ \t]+/g, ' ').replace(/_([^_]+)_/g, '$1').trim())
    .filter((p) => p.length > 0);
}

const NUM = String.raw`(?:[IVXLCDM]+|\d+|[A-Z][a-z]+(?:-[a-z]+)?|[A-Z]{3,}(?:-[A-Z]+)?)`;
const NUMBERED = String.raw`(?:CHAPTER|Chapter|BOOK|Book|PART|Part|ACT|Act|STAVE|Stave|LETTER|Letter|VOLUME|Volume|SECTION|Section|SCENE|Scene)`;
const STANDALONE = String.raw`(?:EPILOGUE|Epilogue|PROLOGUE|Prologue|PREFACE|Preface|INTRODUCTION|Introduction|CONCLUSION|Conclusion)`;
const HEADING_RE = new RegExp(
  String.raw`^(?:${NUMBERED}\s+${NUM}\b\.?(?:[\s.:—-].*)?|${STANDALONE}\.?(?:[\s.:—-].*)?|[IVXLCDM]{1,7}\.?|[IVXLCDM]{1,7}\.\s+[A-Z].*|\d{1,3}\.)$`,
);

export function isHeading(p: string): boolean {
  if (p.length > 70 || p.includes('\n')) return false;
  return HEADING_RE.test(p);
}

/** A short line right after a heading, e.g. "Down the Rabbit-Hole", reads as the chapter's name. */
function isSubtitle(p: string): boolean {
  return p.length <= 60 && !p.includes('\n') && !/[!?,;:]["'”’]?$/.test(p) && wordCount(p) <= 10;
}

const MIN_BODY_CHARS = 400;
const FALLBACK_CHUNK = 30_000;

export function splitChapters(paragraphs: string[]): Chapter[] {
  let headingIdx = paragraphs.map((p, i) => (isHeading(p) ? i : -1)).filter((i) => i >= 0);

  // Demote "headings" with almost no body: those are tables of contents.
  const bodyLen = (k: number, list: number[]) => {
    const from = list[k] + 1;
    const to = k + 1 < list.length ? list[k + 1] : paragraphs.length;
    let n = 0;
    for (let i = from; i < to; i++) n += paragraphs[i].length;
    return n;
  };
  let changed = true;
  while (changed) {
    changed = false;
    const keep = headingIdx.filter((_, k) => bodyLen(k, headingIdx) >= MIN_BODY_CHARS);
    if (keep.length !== headingIdx.length) {
      headingIdx = keep;
      changed = true;
    }
  }

  if (headingIdx.length < 2) return chunk(paragraphs);

  const chapters: Chapter[] = [];
  if (headingIdx[0] > 0) {
    chapters.push({ title: 'Front Matter', paragraphs: paragraphs.slice(0, headingIdx[0]) });
  }
  headingIdx.forEach((h, k) => {
    const end = k + 1 < headingIdx.length ? headingIdx[k + 1] : paragraphs.length;
    let title = paragraphs[h].replace(/\.$/, '');
    let bodyStart = h + 1;
    const next = paragraphs[bodyStart];
    if (next && bodyStart < end - 1 && isSubtitle(next) && !isHeading(next)) {
      title = `${title}: ${next.replace(/\.$/, '')}`;
      bodyStart++;
    }
    chapters.push({ title, paragraphs: paragraphs.slice(bodyStart, end) });
  });
  // Tiny front matter (just the title page) is still worth keeping, but drop it if empty.
  return chapters.filter((c) => c.paragraphs.length > 0);
}

function chunk(paragraphs: string[]): Chapter[] {
  const chapters: Chapter[] = [];
  let cur: string[] = [];
  let len = 0;
  for (const p of paragraphs) {
    cur.push(p);
    len += p.length;
    if (len >= FALLBACK_CHUNK) {
      chapters.push({ title: `Part ${chapters.length + 1}`, paragraphs: cur });
      cur = [];
      len = 0;
    }
  }
  if (cur.length) chapters.push({ title: `Part ${chapters.length + 1}`, paragraphs: cur });
  if (chapters.length === 1) chapters[0].title = 'Full Text';
  return chapters;
}

export function parseBook(raw: string): ParsedBook {
  const chapters = splitChapters(toParagraphs(stripGutenberg(raw)));
  const chapterOffsets = [0];
  for (const c of chapters) {
    const n = c.paragraphs.reduce((s, p) => s + p.length, 0);
    chapterOffsets.push(chapterOffsets[chapterOffsets.length - 1] + n);
  }
  return { chapters, chapterOffsets, totalChars: chapterOffsets[chapterOffsets.length - 1] };
}

/** Fraction (0-1) of the book read when positioned at the start of paragraph `para` of chapter `chapter`. */
export function percentAt(book: ParsedBook, chapter: number, para: number): number {
  if (!book.totalChars) return 0;
  const c = book.chapters[chapter];
  if (!c) return 1;
  let chars = book.chapterOffsets[chapter];
  for (let i = 0; i < Math.min(para, c.paragraphs.length); i++) chars += c.paragraphs[i].length;
  return chars / book.totalChars;
}

export const WORDS_PER_MINUTE = 250;

export function wordCount(s: string): number {
  const m = s.match(/\S+/g);
  return m ? m.length : 0;
}

/** Estimated minutes to finish the chapter starting from paragraph `para`. */
export function minutesLeftInChapter(book: ParsedBook, chapter: number, para: number): number {
  const c = book.chapters[chapter];
  if (!c) return 0;
  let words = 0;
  for (let i = para; i < c.paragraphs.length; i++) words += wordCount(c.paragraphs[i]);
  return Math.ceil(words / WORDS_PER_MINUTE);
}

const textUrl = (id: number) => `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`;

/** Download a book's plain text, trying direct fetch first, then our CORS proxy. */
export async function downloadText(id: number, formats?: Record<string, string>): Promise<string> {
  const candidates = [`/api/text?id=${id}`];
  const plain = formats && Object.entries(formats).find(([k]) => k.startsWith('text/plain'))?.[1];
  // Direct first is cheap when the browser allows it.
  const direct = [plain, textUrl(id)].filter(Boolean) as string[];
  for (const url of direct) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.text();
    } catch {
      /* blocked by CORS — try the proxy */
    }
  }
  for (const url of candidates) {
    const res = await fetch(url);
    if (res.ok) return await res.text();
  }
  throw new Error('Could not download this book. Check your connection and try again.');
}
