import { useEffect, useState } from 'react';

export type Route =
  | { page: 'cafe' }
  | { page: 'shelves'; q?: string; vibe?: string }
  | { page: 'corner'; tab?: string }
  | { page: 'read'; id: number };

export function parseHash(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const params = new URLSearchParams(query);
  const [first, second] = path.split('/');
  switch (first) {
    case 'shelves':
      return { page: 'shelves', q: params.get('q') ?? undefined, vibe: params.get('vibe') ?? undefined };
    case 'corner':
      return { page: 'corner', tab: params.get('tab') ?? undefined };
    case 'read':
      if (Number(second) > 0) return { page: 'read', id: Number(second) };
      return { page: 'cafe' };
    default:
      return { page: 'cafe' };
  }
}

export function href(r: Route): string {
  switch (r.page) {
    case 'cafe':
      return '#/';
    case 'shelves': {
      const p = new URLSearchParams();
      if (r.q) p.set('q', r.q);
      if (r.vibe) p.set('vibe', r.vibe);
      const s = p.toString();
      return `#/shelves${s ? `?${s}` : ''}`;
    }
    case 'corner':
      return `#/corner${r.tab ? `?tab=${r.tab}` : ''}`;
    case 'read':
      return `#/read/${r.id}`;
  }
}

export const go = (r: Route) => {
  location.hash = href(r);
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseHash(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
