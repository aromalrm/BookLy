import type { Summary } from '../content/types';

export interface GutenbergBook {
  id: number;
  title: string;
  authors: { name: string }[];
  subjects: string[];
  download_count: number;
}

/** Whether the server has an Anthropic key configured. */
export async function aiEnabled(): Promise<boolean> {
  try {
    const r = await fetch('/api/summarize');
    if (!r.ok) return false;
    const j = (await r.json()) as { enabled?: boolean };
    return !!j.enabled;
  } catch {
    return false;
  }
}

export async function searchGutenberg(q: string, signal?: AbortSignal): Promise<GutenbergBook[]> {
  const r = await fetch(`/api/gutenberg?search=${encodeURIComponent(q)}`, { signal });
  if (!r.ok) throw new Error(`Search failed (${r.status})`);
  const j = (await r.json()) as { results: GutenbergBook[] };
  return j.results;
}

export async function summarizeBook(gutenbergId: number, signal?: AbortSignal): Promise<Summary> {
  const r = await fetch(`/api/summarize?id=${gutenbergId}`, { signal });
  const j = await r.json().catch(() => ({ error: `Request failed (${r.status})` }));
  if (!r.ok) throw new Error((j as { error?: string }).error ?? `Request failed (${r.status})`);
  return j as Summary;
}

export const authorName = (b: GutenbergBook) => {
  const n = b.authors[0]?.name ?? 'Unknown author';
  const [last, first] = n.split(', ');
  return first ? `${first} ${last}` : n;
};
