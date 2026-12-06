import { bestStreak } from './dates';
import type { useStore } from './store';

type S = ReturnType<typeof useStore.getState>;

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  desc: string;
  /** 0..1 progress toward unlocking. */
  progress: (s: S) => number;
}

const ratio = (n: number, of: number) => Math.min(1, n / of);
const finished = (s: S) => Object.values(s.reading).filter((r) => r.finished).length;
const totalReviews = (s: S) => Object.values(s.reviewsByDay).reduce((a, b) => a + b, 0);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', icon: '📘', title: 'First chapter', desc: 'Finish your first summary', progress: (s) => ratio(finished(s), 1) },
  { id: 'five', icon: '📚', title: 'Bookworm', desc: 'Finish 5 summaries', progress: (s) => ratio(finished(s), 5) },
  { id: 'streak3', icon: '🔥', title: 'On a roll', desc: 'Reach a 3-day streak', progress: (s) => ratio(bestStreak(s.secondsByDay), 3) },
  { id: 'streak7', icon: '⚡', title: 'Week warrior', desc: 'Reach a 7-day streak', progress: (s) => ratio(bestStreak(s.secondsByDay), 7) },
  { id: 'hl10', icon: '🖍️', title: 'Highlighter', desc: 'Save 10 highlights', progress: (s) => ratio(s.highlights.length, 10) },
  { id: 'cards25', icon: '🧠', title: 'Sharp memory', desc: 'Review 25 cards', progress: (s) => ratio(totalReviews(s), 25) },
  { id: 'insights', icon: '✨', title: 'Curious mind', desc: 'View insights on 5 different days', progress: (s) => ratio(Object.keys(s.insightsSeen).length, 5) },
  { id: 'hour', icon: '⏳', title: 'Deep hour', desc: 'Spend 60 minutes learning', progress: (s) => ratio(Object.values(s.secondsByDay).reduce((a, b) => a + b, 0), 3600) },
];
