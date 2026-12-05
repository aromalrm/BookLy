import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book } from './gutendex';

export type Shelf = 'reading' | 'want' | 'returned';
export type ReaderTheme = 'paper' | 'sepia' | 'crt' | 'amber';
export type ReaderFont = 'serif' | 'typewriter' | 'pixel';

export type BookMeta = Pick<Book, 'id' | 'title' | 'authors' | 'subjects' | 'formats' | 'download_count' | 'languages' | 'bookshelves'>;

export interface Loan {
  borrowedAt: number;
  dueAt: number;
  renewals: number;
}

export interface Progress {
  chapter: number;
  para: number;
  percent: number;
  updatedAt: number;
  finished?: boolean;
}

export interface Highlight {
  id: string;
  bookId: number;
  chapter: number;
  startPara: number;
  startOff: number;
  endPara: number;
  endOff: number;
  text: string;
  note?: string;
  createdAt: number;
}

export interface Prefs {
  theme: ReaderTheme;
  font: ReaderFont;
  fontSize: number;
  lineHeight: number;
  margin: number;
  scanlines: boolean;
  sounds: boolean;
  dailyGoal: number;
}

export interface Member {
  number: string;
  name: string;
  since: number;
}

export const LOAN_DAYS = 21;
export const RENEW_DAYS = 14;
const DAY = 86_400_000;

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const newMemberNumber = () =>
  `${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(100000 + Math.random() * 900000)}`;

interface LibraryState {
  member: Member;
  books: Record<number, BookMeta>;
  shelves: Record<number, Shelf>;
  loans: Record<number, Loan>;
  progress: Record<number, Progress>;
  highlights: Highlight[];
  pagesByDay: Record<string, number>;
  prefs: Prefs;

  remember: (b: BookMeta) => void;
  borrow: (b: BookMeta) => void;
  renew: (id: number) => void;
  returnBook: (id: number) => void;
  wantToRead: (b: BookMeta) => void;
  removeFromShelf: (id: number) => void;
  saveProgress: (id: number, p: Omit<Progress, 'updatedAt'>) => void;
  logPage: () => void;
  addHighlight: (h: Omit<Highlight, 'id' | 'createdAt'>) => Highlight;
  updateHighlight: (id: string, patch: Partial<Highlight>) => void;
  removeHighlight: (id: string) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  setMemberName: (name: string) => void;
}

const slim = (b: BookMeta): BookMeta => ({
  id: b.id,
  title: b.title,
  authors: b.authors,
  subjects: b.subjects.slice(0, 6),
  bookshelves: (b.bookshelves ?? []).slice(0, 4),
  languages: b.languages,
  download_count: b.download_count,
  formats: Object.fromEntries(
    Object.entries(b.formats).filter(([k]) => k === 'image/jpeg' || k.startsWith('text/plain')),
  ),
});

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      member: { number: newMemberNumber(), name: '', since: Date.now() },
      books: {},
      shelves: {},
      loans: {},
      progress: {},
      highlights: [],
      pagesByDay: {},
      prefs: {
        theme: 'paper',
        font: 'serif',
        fontSize: 18,
        lineHeight: 1.6,
        margin: 48,
        scanlines: false,
        sounds: false,
        dailyGoal: 20,
      },

      remember: (b) => set((s) => ({ books: { ...s.books, [b.id]: slim(b) } })),

      borrow: (b) =>
        set((s) => {
          const now = Date.now();
          const existing = s.loans[b.id];
          return {
            books: { ...s.books, [b.id]: slim(b) },
            shelves: { ...s.shelves, [b.id]: 'reading' },
            loans: existing
              ? s.loans
              : { ...s.loans, [b.id]: { borrowedAt: now, dueAt: now + LOAN_DAYS * DAY, renewals: 0 } },
          };
        }),

      renew: (id) =>
        set((s) => {
          const l = s.loans[id];
          if (!l) return {};
          const base = Math.max(l.dueAt, Date.now());
          return { loans: { ...s.loans, [id]: { ...l, dueAt: base + RENEW_DAYS * DAY, renewals: l.renewals + 1 } } };
        }),

      returnBook: (id) =>
        set((s) => {
          const loans = { ...s.loans };
          delete loans[id];
          return { loans, shelves: { ...s.shelves, [id]: 'returned' } };
        }),

      wantToRead: (b) =>
        set((s) => ({
          books: { ...s.books, [b.id]: slim(b) },
          shelves: s.shelves[b.id] === 'reading' ? s.shelves : { ...s.shelves, [b.id]: 'want' },
        })),

      removeFromShelf: (id) =>
        set((s) => {
          const shelves = { ...s.shelves };
          const loans = { ...s.loans };
          delete shelves[id];
          delete loans[id];
          return { shelves, loans };
        }),

      saveProgress: (id, p) =>
        set((s) => ({ progress: { ...s.progress, [id]: { ...p, updatedAt: Date.now() } } })),

      logPage: () =>
        set((s) => {
          const k = todayKey();
          return { pagesByDay: { ...s.pagesByDay, [k]: (s.pagesByDay[k] ?? 0) + 1 } };
        }),

      addHighlight: (h) => {
        const full: Highlight = { ...h, id: crypto.randomUUID(), createdAt: Date.now() };
        set((s) => ({ highlights: [...s.highlights, full] }));
        return full;
      },
      updateHighlight: (id, patch) =>
        set((s) => ({ highlights: s.highlights.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),
      removeHighlight: (id) => set((s) => ({ highlights: s.highlights.filter((h) => h.id !== id) })),

      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
      setMemberName: (name) => set({ member: { ...get().member, name } }),
    }),
    { name: 'bookly95', version: 1 },
  ),
);

export function isOverdue(l: Loan, now = Date.now()) {
  return now > l.dueAt;
}

export function daysLeft(l: Loan, now = Date.now()) {
  return Math.ceil((l.dueAt - now) / DAY);
}

/** Consecutive days (ending today or yesterday) with at least one page read. */
export function streak(pagesByDay: Record<string, number>, now = new Date()): number {
  let n = 0;
  const d = new Date(now);
  if (!pagesByDay[todayKey(d)]) d.setDate(d.getDate() - 1);
  while (pagesByDay[todayKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
