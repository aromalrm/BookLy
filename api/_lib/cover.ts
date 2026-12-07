import { fail } from './http.ts';

const OL = 'https://openlibrary.org/search.json';

interface OlDoc {
  title?: string;
  cover_i?: number;
  edition_count?: number;
}

async function search(params: Record<string, string>): Promise<OlDoc[]> {
  const url = `${OL}?${new URLSearchParams({ ...params, fields: 'title,cover_i,edition_count', limit: '8' })}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'BookLy/1.0 (book covers)' } });
  if (!r.ok) throw new Error(`Open Library error ${r.status}`);
  return ((await r.json()) as { docs?: OlDoc[] }).docs ?? [];
}

/** Of the top search results, the edition-rich work with a cover is almost always the well-known one. */
export function pickCover(docs: OlDoc[]): number | null {
  const withCover = docs.filter((d) => d.cover_i && d.cover_i > 0);
  if (!withCover.length) return null;
  return withCover.reduce((a, b) => ((b.edition_count ?? 0) > (a.edition_count ?? 0) ? b : a)).cover_i!;
}

/**
 * GET /api/cover?title=…&author=…  → 302 to the book's cover on Open Library, or 404.
 * Cached at the CDN, so each book is looked up once.
 */
export async function handleCover(req: Request): Promise<Response> {
  const p = new URL(req.url).searchParams;
  const title = p.get('title')?.trim().slice(0, 160);
  const author = p.get('author')?.trim().slice(0, 120) ?? '';
  const size = p.get('size') === 'M' ? 'M' : 'L';
  if (!title) return fail(400, 'Missing title');

  const tries: Record<string, string>[] = [
    ...(author ? [{ title, author }, { q: `${title} ${author}` }] : []),
    { title },
  ];
  let cover: number | null = null;
  try {
    for (const t of tries) {
      cover = pickCover(await search(t));
      if (cover) break;
    }
  } catch {
    return fail(502, 'Cover lookup failed');
  }
  if (!cover) return new Response('No cover', { status: 404, headers: { 'cache-control': 'public, max-age=3600, s-maxage=86400' } });
  return new Response(null, {
    status: 302,
    headers: {
      location: `https://covers.openlibrary.org/b/id/${cover}-${size}.jpg`,
      'cache-control': 'public, max-age=86400, s-maxage=31536000, immutable',
    },
  });
}
