import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CategoryId, Summary } from '../content/types';
import { getSummary } from '../content';
import { dayKey } from './dates';
import { newCard, review, type Card, type Grade } from './srs';

export type ReadTime = 'morning' | 'commute' | 'lunch' | 'evening' | 'bedtime';

export interface Profile {
  name: string;
  goals: string[];
  interests: CategoryId[];
  /** Daily reading goal in minutes. */
  dailyMinutes: number;
  readTime: ReadTime;
  onboarded: boolean;
}

export interface ReadingState {
  idea: number;
  finished: boolean;
  startedAt: number;
  updatedAt: number;
  finishedAt?: number;
  rating?: number;
}

export interface Highlight {
  id: string;
  summaryId: string;
  ideaIndex: number;
  text: string;
  createdAt: number;
}

export interface Prefs {
  fontSize: number;
  serif: boolean;
}

interface State {
  profile: Profile;
  reading: Record<string, ReadingState>;
  saved: string[];
  highlights: Highlight[];
  cards: Record<string, Card>;
  secondsByDay: Record<string, number>;
  reviewsByDay: Record<string, number>;
  insightsSeen: Record<string, string[]>;
  liked: string[];
  prefs: Prefs;

  completeOnboarding: (p: Omit<Profile, 'onboarded'>) => void;
  setProfile: (p: Partial<Profile>) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  openSummary: (id: string) => void;
  setIdea: (id: string, idea: number) => void;
  finish: (id: string) => void;
  rate: (id: string, rating: number) => void;
  toggleSave: (id: string) => void;
  addHighlight: (h: Omit<Highlight, 'id' | 'createdAt'>, s: Summary) => void;
  removeHighlight: (id: string) => void;
  addIdeaCard: (s: Summary, ideaIndex: number) => void;
  removeCard: (id: string) => void;
  reviewCard: (id: string, grade: Grade) => void;
  logSeconds: (n: number) => void;
  seeInsight: (id: string) => void;
  toggleLike: (id: string) => void;
  reset: () => void;
}

const initial = {
  profile: { name: '', goals: [], interests: [], dailyMinutes: 10, readTime: 'evening' as ReadTime, onboarded: false },
  reading: {},
  saved: [],
  highlights: [],
  cards: {},
  secondsByDay: {},
  reviewsByDay: {},
  insightsSeen: {},
  liked: [],
  prefs: { fontSize: 19, serif: true },
};

export const ideaCardId = (summaryId: string, i: number) => `idea:${summaryId}#${i}`;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,

      completeOnboarding: (p) => set({ profile: { ...p, onboarded: true } }),
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),

      openSummary: (id) =>
        set((s) =>
          s.reading[id]
            ? { reading: { ...s.reading, [id]: { ...s.reading[id], updatedAt: Date.now() } } }
            : { reading: { ...s.reading, [id]: { idea: 0, finished: false, startedAt: Date.now(), updatedAt: Date.now() } } },
        ),
      setIdea: (id, idea) =>
        set((s) => {
          const cur = s.reading[id] ?? { idea: 0, finished: false, startedAt: Date.now(), updatedAt: Date.now() };
          return { reading: { ...s.reading, [id]: { ...cur, idea, updatedAt: Date.now() } } };
        }),
      finish: (id) =>
        set((s) => {
          const cur = s.reading[id] ?? { idea: 0, finished: false, startedAt: Date.now(), updatedAt: Date.now() };
          if (cur.finished) return {};
          return { reading: { ...s.reading, [id]: { ...cur, finished: true, finishedAt: Date.now(), updatedAt: Date.now() } } };
        }),
      rate: (id, rating) =>
        set((s) => (s.reading[id] ? { reading: { ...s.reading, [id]: { ...s.reading[id], rating } } } : {})),
      toggleSave: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved] })),

      addHighlight: (h, summary) => {
        const full: Highlight = { ...h, id: crypto.randomUUID(), createdAt: Date.now() };
        const card = newCard({
          id: `hl:${full.id}`,
          kind: 'highlight',
          summaryId: h.summaryId,
          ideaIndex: h.ideaIndex,
          front: `${summary.title}: “${summary.ideas[h.ideaIndex]?.title ?? ''}”. What did you highlight here?`,
          back: h.text,
        });
        set((s) => ({ highlights: [full, ...s.highlights], cards: { ...s.cards, [card.id]: card } }));
      },
      removeHighlight: (id) =>
        set((s) => {
          const cards = { ...s.cards };
          delete cards[`hl:${id}`];
          return { highlights: s.highlights.filter((h) => h.id !== id), cards };
        }),

      addIdeaCard: (summary, i) => {
        const id = ideaCardId(summary.id, i);
        if (get().cards[id]) return;
        const idea = summary.ideas[i];
        const card = newCard({
          id,
          kind: 'idea',
          summaryId: summary.id,
          ideaIndex: i,
          front: `${summary.title}: what’s the idea behind “${idea.title}”?`,
          back: idea.line,
        });
        set((s) => ({ cards: { ...s.cards, [id]: card } }));
      },
      removeCard: (id) =>
        set((s) => {
          const cards = { ...s.cards };
          delete cards[id];
          return { cards };
        }),
      reviewCard: (id, grade) =>
        set((s) => {
          const c = s.cards[id];
          if (!c) return {};
          const k = dayKey();
          return {
            cards: { ...s.cards, [id]: review(c, grade) },
            reviewsByDay: { ...s.reviewsByDay, [k]: (s.reviewsByDay[k] ?? 0) + 1 },
          };
        }),

      logSeconds: (n) =>
        set((s) => {
          const k = dayKey();
          return { secondsByDay: { ...s.secondsByDay, [k]: (s.secondsByDay[k] ?? 0) + n } };
        }),
      seeInsight: (id) =>
        set((s) => {
          const k = dayKey();
          const seen = s.insightsSeen[k] ?? [];
          return seen.includes(id) ? {} : { insightsSeen: { ...s.insightsSeen, [k]: [...seen, id] } };
        }),
      toggleLike: (id) => set((s) => ({ liked: s.liked.includes(id) ? s.liked.filter((x) => x !== id) : [...s.liked, id] })),
      reset: () => set({ ...initial }),
    }),
    { name: 'bookly', version: 1 },
  ),
);

/* ───────── AI summaries, kept separately ───────── */

interface AiState {
  items: Record<string, Summary>;
  add: (s: Summary) => void;
  remove: (id: string) => void;
}

export const useAi = create<AiState>()(
  persist(
    (set) => ({
      items: {},
      add: (s) => set((st) => ({ items: { ...st.items, [s.id]: s } })),
      remove: (id) =>
        set((st) => {
          const items = { ...st.items };
          delete items[id];
          return { items };
        }),
    }),
    { name: 'bookly-ai', version: 1 },
  ),
);

/** Look up a written or AI summary by id. */
export const findSummary = (id: string): Summary | undefined => getSummary(id) ?? useAi.getState().items[id];

export function useSummary(id: string | undefined): Summary | undefined {
  const ai = useAi((s) => (id ? s.items[id] : undefined));
  return id ? (getSummary(id) ?? ai) : undefined;
}
