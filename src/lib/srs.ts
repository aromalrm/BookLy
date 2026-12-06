/** A small SM-2 style scheduler for review cards. */
export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface Card {
  id: string;
  kind: 'idea' | 'highlight';
  summaryId: string;
  ideaIndex: number;
  front: string;
  back: string;
  createdAt: number;
  /** Epoch ms when the card is next due. */
  due: number;
  /** Current interval in days. */
  interval: number;
  ease: number;
  reps: number;
  lapses: number;
  lastReviewed?: number;
}

const DAY = 86_400_000;
const MIN_EASE = 1.3;
/** A forgotten card comes back in the same session. */
export const RELEARN_MS = 10 * 60_000;

export function newCard(c: Omit<Card, 'due' | 'interval' | 'ease' | 'reps' | 'lapses' | 'createdAt'>, now = Date.now()): Card {
  return { ...c, createdAt: now, due: now, interval: 0, ease: 2.5, reps: 0, lapses: 0 };
}

/** The interval in days a grade would give (0 = relearn soon). */
export function nextInterval(card: Card, grade: Grade): number {
  const { reps, interval, ease } = card;
  switch (grade) {
    case 'again':
      return 0;
    case 'hard':
      return reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
    case 'good':
      return reps === 0 ? 1 : reps === 1 ? 3 : Math.max(interval + 1, Math.round(interval * ease));
    case 'easy':
      return reps === 0 ? 4 : Math.max(interval + 2, Math.round(interval * ease * 1.3));
  }
}

export function review(card: Card, grade: Grade, now = Date.now()): Card {
  const interval = nextInterval(card, grade);
  const easeDelta = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }[grade];
  return {
    ...card,
    interval,
    ease: Math.max(MIN_EASE, +(card.ease + easeDelta).toFixed(2)),
    reps: grade === 'again' ? 0 : card.reps + 1,
    lapses: card.lapses + (grade === 'again' ? 1 : 0),
    due: grade === 'again' ? now + RELEARN_MS : now + interval * DAY,
    lastReviewed: now,
  };
}

export const isDue = (c: Card, now = Date.now()) => c.due <= now;

export function intervalLabel(days: number): string {
  if (days === 0) return '10m';
  if (days < 30) return `${days}d`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return `${(days / 365).toFixed(1)}y`;
}
