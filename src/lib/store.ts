import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Book } from './gutendex';
import type { DrinkId, FoodId } from './menu';

export type Shelf = 'reading' | 'tbr' | 'finished';
export type ReaderTheme = 'latte' | 'matcha' | 'blush' | 'midnight';
export type ReaderFont = 'book' | 'serif' | 'sans';
export type TimeOfDay = 'morning' | 'day' | 'golden' | 'night';
export type Species = 'cat' | 'corgi' | 'bunny' | 'capybara';
export type PetFit = 'none' | 'bow' | 'beanie' | 'flowers' | 'headphones' | 'yuzu';
export type Channel = 'lofi' | 'rain' | 'cafe' | 'crackle';

export type BookMeta = Pick<Book, 'id' | 'title' | 'authors' | 'subjects' | 'formats' | 'download_count' | 'languages' | 'bookshelves'>;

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
  width: number;
  dailyGoal: number;
  timeOfDay: TimeOfDay | 'auto';
  sfx: boolean;
}

export interface Pet {
  species: Species;
  /** Coat id, scoped to the species (see lib/pets.ts). */
  coat: string;
  name: string;
  fit: PetFit;
  visible: boolean;
}

export interface Order {
  drink: DrinkId;
  food?: FoodId;
  /** 1 = full cup, 0 = empty. A sip is taken on every page turn. */
  level: number;
  orderedAt: number;
}

/** Pages turned per sip: 1 / SIP ≈ pages per drink. */
export const SIP = 0.025;

/** Fits unlocked by collecting loyalty stamps. */
export const FIT_UNLOCKS: Record<PetFit, number> = { none: 0, yuzu: 0, bow: 1, headphones: 3, beanie: 6, flowers: 10 };

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

interface LibraryState {
  name: string;
  books: Record<number, BookMeta>;
  shelves: Record<number, Shelf>;
  progress: Record<number, Progress>;
  highlights: Highlight[];
  pagesByDay: Record<string, number>;
  prefs: Prefs;
  pet: Pet;
  order: Order | null;
  drinksFinished: number;
  volumes: Record<Channel, number>;

  setName: (name: string) => void;
  remember: (b: BookMeta) => void;
  shelve: (b: BookMeta, shelf: Shelf) => void;
  unshelve: (id: number) => void;
  saveProgress: (id: number, p: Omit<Progress, 'updatedAt'>) => void;
  /** Log a page turn; returns true when this page emptied the cup. */
  turnPage: () => boolean;
  addHighlight: (h: Omit<Highlight, 'id' | 'createdAt'>) => Highlight;
  updateHighlight: (id: string, patch: Partial<Highlight>) => void;
  removeHighlight: (id: string) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  setPet: (p: Partial<Pet>) => void;
  placeOrder: (drink: DrinkId, food?: FoodId) => void;
  clearOrder: () => void;
  setVolume: (c: Channel, v: number) => void;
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

/** v1 had a single cat with a `color`; v2 adds species and per-species coats. */
export function migrateState(state: unknown, version: number) {
  const s = (state ?? {}) as { pet?: Record<string, unknown> };
  if (version < 2 && s.pet) {
    const { color, ...rest } = s.pet;
    s.pet = { species: 'cat', coat: (color as string) ?? 'ginger', ...rest };
  }
  return s as unknown as LibraryState;
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      name: '',
      books: {},
      shelves: {},
      progress: {},
      highlights: [],
      pagesByDay: {},
      prefs: {
        theme: 'latte',
        font: 'book',
        fontSize: 19,
        lineHeight: 1.7,
        width: 680,
        dailyGoal: 10,
        timeOfDay: 'auto',
        sfx: true,
      },
      pet: { species: 'cat', coat: 'ginger', name: 'Mochi', fit: 'none', visible: true },
      order: null,
      drinksFinished: 0,
      volumes: { lofi: 0.6, rain: 0.35, cafe: 0.2, crackle: 0.25 },

      setName: (name) => set({ name }),
      remember: (b) => set((s) => ({ books: { ...s.books, [b.id]: slim(b) } })),
      shelve: (b, shelf) =>
        set((s) => ({ books: { ...s.books, [b.id]: slim(b) }, shelves: { ...s.shelves, [b.id]: shelf } })),
      unshelve: (id) =>
        set((s) => {
          const shelves = { ...s.shelves };
          delete shelves[id];
          return { shelves };
        }),

      saveProgress: (id, p) =>
        set((s) => {
          const shelves =
            p.finished && s.shelves[id] !== 'finished' && !s.progress[id]?.finished
              ? { ...s.shelves, [id]: 'finished' as Shelf }
              : s.shelves;
          return { progress: { ...s.progress, [id]: { ...p, updatedAt: Date.now() } }, shelves };
        }),

      turnPage: () => {
        const s = get();
        const k = todayKey();
        const pagesByDay = { ...s.pagesByDay, [k]: (s.pagesByDay[k] ?? 0) + 1 };
        if (!s.order || s.order.level <= 0) {
          set({ pagesByDay });
          return false;
        }
        const level = Math.max(0, s.order.level - SIP);
        const emptied = level === 0;
        set({
          pagesByDay,
          order: { ...s.order, level },
          drinksFinished: s.drinksFinished + (emptied ? 1 : 0),
        });
        return emptied;
      },

      addHighlight: (h) => {
        const full: Highlight = { ...h, id: crypto.randomUUID(), createdAt: Date.now() };
        set((s) => ({ highlights: [...s.highlights, full] }));
        return full;
      },
      updateHighlight: (id, patch) =>
        set((s) => ({ highlights: s.highlights.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),
      removeHighlight: (id) => set((s) => ({ highlights: s.highlights.filter((h) => h.id !== id) })),

      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
      setPet: (p) => set((s) => ({ pet: { ...s.pet, ...p } })),
      placeOrder: (drink, food) => set({ order: { drink, food, level: 1, orderedAt: Date.now() } }),
      clearOrder: () => set({ order: null }),
      setVolume: (c, v) => set((s) => ({ volumes: { ...s.volumes, [c]: v } })),
    }),
    { name: 'bookly-cafe', version: 2, migrate: migrateState },
  ),
);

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

/** One loyalty stamp for every day the reading goal was met. */
export function stampCount(pagesByDay: Record<string, number>, goal: number): number {
  return Object.values(pagesByDay).filter((p) => p >= goal).length;
}

export function currentTimeOfDay(pref: Prefs['timeOfDay'], now = new Date()): TimeOfDay {
  if (pref !== 'auto') return pref;
  const h = now.getHours();
  if (h >= 5 && h < 11) return 'morning';
  if (h >= 11 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'golden';
  return 'night';
}
