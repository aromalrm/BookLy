export type CategoryId = 'growth' | 'productivity' | 'philosophy' | 'money' | 'leadership' | 'mindfulness' | 'biography';

export interface KeyIdea {
  title: string;
  /** Paragraphs. */
  body: string[];
  /** A punchy one-line takeaway (BookLy's own words, not a quote). */
  line: string;
}

export interface Summary {
  id: string;
  title: string;
  author: string;
  year: string;
  category: CategoryId;
  /** One-line hook shown on cards. */
  hook: string;
  /** Two or three sentences on what the book is about. */
  about: string;
  forWho: string[];
  ideas: KeyIdea[];
  takeaways: string[];
  /** A short, well-known line from the original text. */
  quote?: string;
  gutenbergId?: number;
  /** 'ai' summaries are generated on demand with Claude. */
  source: 'bookly' | 'ai';
  /** Set when an AI summary was written from part of a long book. */
  excerpt?: boolean;
}

export interface Category {
  id: CategoryId;
  label: string;
  blurb: string;
}

export const CATEGORIES: Category[] = [
  { id: 'growth', label: 'Self-growth', blurb: 'Habits, character and becoming who you want to be' },
  { id: 'productivity', label: 'Productivity', blurb: 'Time, focus and getting the right things done' },
  { id: 'philosophy', label: 'Philosophy', blurb: 'Big questions, practical wisdom' },
  { id: 'money', label: 'Money', blurb: 'Wealth, work and enterprise' },
  { id: 'leadership', label: 'Leadership', blurb: 'Strategy, power and leading people' },
  { id: 'mindfulness', label: 'Mindfulness', blurb: 'Calm, simplicity and attention' },
  { id: 'biography', label: 'Biography', blurb: 'Lives worth learning from' },
];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

/** Reading speed used for time estimates. */
export const WPM = 220;

export function wordCount(s: Summary): number {
  const text = [s.about, ...s.ideas.flatMap((i) => [i.title, ...i.body, i.line]), ...s.takeaways].join(' ');
  return text.split(/\s+/).filter(Boolean).length;
}

export const minutesFor = (s: Summary) => Math.max(1, Math.round(wordCount(s) / WPM));
