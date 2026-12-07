import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleCover, pickCover } from '../api/_lib/cover';

describe('pickCover', () => {
  it('prefers the edition-rich work that has a cover', () => {
    expect(pickCover([{ cover_i: 1, edition_count: 3 }, { cover_i: 2, edition_count: 90 }, { edition_count: 500 }])).toBe(2);
  });
  it('returns null when nothing has a cover', () => {
    expect(pickCover([{ edition_count: 4 }, { cover_i: -1 }])).toBeNull();
  });
});

describe('/api/cover', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('needs a title', async () => {
    expect((await handleCover(new Request('http://x/api/cover'))).status).toBe(400);
  });

  it('redirects to the Open Library cover, falling back to a looser search', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      calls.push(url);
      const docs = calls.length === 1 ? [] : [{ cover_i: 12345, edition_count: 40 }];
      return new Response(JSON.stringify({ docs }));
    });
    const r = await handleCover(new Request('http://x/api/cover?title=Walden&author=Henry%20David%20Thoreau'));
    expect(r.status).toBe(302);
    expect(r.headers.get('location')).toBe('https://covers.openlibrary.org/b/id/12345-L.jpg');
    expect(calls).toHaveLength(2);
    expect(calls[0]).toContain('author=Henry+David+Thoreau');
  });

  it('404s when no edition has a cover', async () => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ docs: [] })));
    expect((await handleCover(new Request('http://x/api/cover?title=Nope'))).status).toBe(404);
  });
});
