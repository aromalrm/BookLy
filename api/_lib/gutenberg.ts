import { fail, json } from './http.ts';

const GUTENDEX = 'https://gutendex.com/books';

export interface GutendexBook {
  id: number;
  title: string;
  authors: { name: string; birth_year: number | null; death_year: number | null }[];
  subjects: string[];
  languages: string[];
  formats: Record<string, string>;
  download_count: number;
}

async function get(url: string, timeoutMs = 20000): Promise<Response> {
  const host = new URL(url).hostname;
  if (host !== 'gutendex.com' && host !== 'www.gutenberg.org') throw new Error('Host not allowed');
  return fetch(url, { signal: AbortSignal.timeout(timeoutMs), headers: { 'user-agent': 'BookLy/1.0 (book summaries)' } });
}

export async function bookMeta(id: number): Promise<GutendexBook> {
  const r = await get(`${GUTENDEX}/${id}`);
  if (!r.ok) throw new Error(r.status === 404 ? 'Book not found on Project Gutenberg' : `Gutendex error ${r.status}`);
  return (await r.json()) as GutendexBook;
}

/** Download a book's plain text and strip the Project Gutenberg header and licence. */
export async function bookText(book: GutendexBook): Promise<string> {
  const listed = Object.entries(book.formats).find(([k, v]) => k.startsWith('text/plain') && !v.endsWith('.zip'))?.[1];
  const candidates = [`https://www.gutenberg.org/cache/epub/${book.id}/pg${book.id}.txt`, listed].filter(Boolean) as string[];
  let lastErr = 'No plain-text edition available';
  for (const url of candidates) {
    try {
      const r = await get(url.replace(/^http:/, 'https:'), 30000);
      if (r.ok) return stripBoilerplate(await r.text());
      lastErr = `Gutenberg error ${r.status}`;
    } catch (e) {
      lastErr = String(e);
    }
  }
  throw new Error(lastErr);
}

export function stripBoilerplate(text: string): string {
  const t = text.replace(/\r\n/g, '\n');
  const start = t.search(/\*\*\*\s*START OF (THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\n/i);
  const from = start >= 0 ? t.indexOf('\n', start) + 1 : 0;
  const endMatch = t.slice(from).search(/\*\*\*\s*END OF (THE|THIS) PROJECT GUTENBERG EBOOK/i);
  const body = endMatch >= 0 ? t.slice(from, from + endMatch) : t.slice(from);
  return body.trim();
}

/** GET /api/gutenberg?search=… → Gutendex search (English books only). */
export async function handleGutenberg(req: Request): Promise<Response> {
  const q = new URL(req.url).searchParams.get('search')?.trim();
  if (!q) return fail(400, 'Missing search query');
  if (q.length > 120) return fail(400, 'Search query too long');
  try {
    const r = await get(`${GUTENDEX}/?languages=en&search=${encodeURIComponent(q)}`);
    if (!r.ok) return fail(502, `Gutendex error ${r.status}`);
    const data = (await r.json()) as { count: number; results: GutendexBook[] };
    const results = data.results.slice(0, 24).map(({ id, title, authors, subjects, download_count }) => ({ id, title, authors, subjects: subjects.slice(0, 4), download_count }));
    return json({ count: data.count, results }, 200, { 'cache-control': 'public, s-maxage=86400, stale-while-revalidate=604800' });
  } catch (e) {
    return fail(502, `Couldn't reach Gutendex: ${String(e)}`);
  }
}
