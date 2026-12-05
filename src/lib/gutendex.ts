export interface Person {
  name: string;
  birth_year?: number | null;
  death_year?: number | null;
}

export interface Book {
  id: number;
  title: string;
  authors: Person[];
  subjects: string[];
  bookshelves: string[];
  languages: string[];
  formats: Record<string, string>;
  download_count: number;
}

export interface Page {
  count: number;
  next: string | null;
  previous: string | null;
  results: Book[];
}

const API = 'https://gutendex.com/books/';

/** Fetch a URL directly; if the browser blocks it (CORS/network), retry through our proxy. */
export async function fetchWithProxy(url: string, init?: RequestInit): Promise<Response> {
  try {
    const res = await fetch(url, init);
    if (res.ok) return res;
  } catch {
    /* fall through to proxy */
  }
  const res = await fetch(`/api/proxy?url=${encodeURIComponent(url)}`, init);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res;
}

async function getPage(url: string, signal?: AbortSignal): Promise<Page> {
  const res = await fetchWithProxy(url, { signal });
  return res.json();
}

export interface Query {
  search?: string;
  topic?: string;
  ids?: number[];
  languages?: string;
}

export function buildUrl(q: Query): string {
  const params = new URLSearchParams();
  if (q.search) params.set('search', q.search);
  if (q.topic) params.set('topic', q.topic);
  if (q.ids?.length) params.set('ids', q.ids.join(','));
  params.set('languages', q.languages ?? 'en');
  // Only books we can actually read as plain text.
  params.set('mime_type', 'text/plain');
  return `${API}?${params.toString()}`;
}

export function searchBooks(q: Query, signal?: AbortSignal) {
  return getPage(buildUrl(q), signal);
}

export function nextPage(url: string, signal?: AbortSignal) {
  return getPage(url, signal);
}

export async function getBook(id: number, signal?: AbortSignal): Promise<Book> {
  const res = await fetchWithProxy(`${API}${id}/`, { signal });
  return res.json();
}

export function authorName(b: Pick<Book, 'authors'>): string {
  const a = b.authors[0];
  if (!a) return 'Anonymous';
  // Gutenberg stores "Austen, Jane" — flip to "Jane Austen".
  const [last, first] = a.name.split(', ');
  return first ? `${first} ${last}` : last;
}

export function authorCatalogName(b: Pick<Book, 'authors'>): string {
  const a = b.authors[0];
  if (!a) return 'Anonymous';
  const years = a.birth_year || a.death_year ? `, ${a.birth_year ?? '?'}-${a.death_year ?? ''}` : '';
  return `${a.name}${years}`;
}

export function coverUrl(b: Pick<Book, 'formats' | 'id'>): string {
  return b.formats['image/jpeg'] ?? `https://www.gutenberg.org/cache/epub/${b.id}/pg${b.id}.cover.medium.jpg`;
}

export function shortTitle(title: string): string {
  // Gutenberg titles often carry long subtitles after ':' or ';'
  return title.split(/[:;]/)[0].trim();
}

export const STAFF_PICKS = [1342, 11, 84, 1661, 2701, 98, 174, 345, 1952, 46, 64317, 2554];

/** Vibe-first browsing, mapped onto Gutenberg subjects. */
export const VIBES: { id: string; label: string; emoji: string; topic: string }[] = [
  { id: 'cozy-mystery', label: 'cozy mystery', emoji: '🔍', topic: 'detective' },
  { id: 'romance', label: 'yearning & longing', emoji: '💌', topic: 'love stories' },
  { id: 'dark-academia', label: 'dark academia', emoji: '🕯️', topic: 'gothic' },
  { id: 'spooky', label: 'spooky season', emoji: '👻', topic: 'horror' },
  { id: 'scifi', label: 'sci-fi brain', emoji: '🪐', topic: 'science fiction' },
  { id: 'adventure', label: 'side quest', emoji: '🗺️', topic: 'adventure' },
  { id: 'fairy', label: 'fairytale core', emoji: '🧚', topic: 'fairy tales' },
  { id: 'poetry', label: 'poetry for ur feels', emoji: '🌙', topic: 'poetry' },
  { id: 'philosophy', label: 'big thoughts', emoji: '🧠', topic: 'philosophy' },
  { id: 'comfort', label: 'comfort classics', emoji: '🧸', topic: 'children' },
  { id: 'drama', label: 'theatre kid', emoji: '🎭', topic: 'drama' },
  { id: 'history', label: 'history nerd', emoji: '🏛️', topic: 'history' },
];
