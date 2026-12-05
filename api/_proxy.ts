/**
 * Shared CORS proxy logic, used by the Vercel edge functions in this folder
 * and by the Vite dev server. Only Gutenberg/Gutendex hosts are allowed.
 */
const ALLOWED = new Set(['gutendex.com', 'www.gutenberg.org', 'gutenberg.org']);

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
};

export function textUrl(id: number) {
  return `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`;
}

export async function proxy(target: string): Promise<Response> {
  let url: URL;
  try {
    url = new URL(target);
  } catch {
    return new Response('Bad url', { status: 400, headers: CORS });
  }
  if (url.protocol !== 'https:' || !ALLOWED.has(url.hostname)) {
    return new Response('Host not allowed', { status: 403, headers: CORS });
  }
  const upstream = await fetch(url, { headers: { 'user-agent': 'BookLy95/1.0' }, redirect: 'follow' });
  const headers = new Headers(CORS);
  headers.set('content-type', upstream.headers.get('content-type') ?? 'text/plain; charset=utf-8');
  // Books never change; catalog pages can be cached for a while.
  headers.set('cache-control', url.hostname === 'gutendex.com' ? 'public, max-age=3600' : 'public, max-age=604800, immutable');
  return new Response(upstream.body, { status: upstream.status, headers });
}

export function handleText(req: Request) {
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) return new Response('Bad id', { status: 400, headers: CORS });
  return proxy(textUrl(id));
}

export function handleProxy(req: Request) {
  return proxy(new URL(req.url).searchParams.get('url') ?? '');
}
