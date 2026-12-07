import { useEffect, useState } from 'react';
import { clothFor, coverUrl } from '../lib/covers';

/** Remember lookups that found nothing, so we don't ask again this session. */
const missing = new Set<string>();

/**
 * A book: the real cover from Open Library when there is one, drawn with a spine and page edges.
 * Until it loads (or if none exists) it shows a cloth-bound classic with the title stamped on.
 */
export function Cover({
  id,
  title,
  author,
  size = 'md',
  ai = false,
  flat = false,
}: {
  id: string;
  title: string;
  author: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  ai?: boolean;
  flat?: boolean;
}) {
  const src = coverUrl(title, author);
  const [state, setState] = useState<'loading' | 'ok' | 'none'>(missing.has(src) ? 'none' : 'loading');
  useEffect(() => setState(missing.has(src) ? 'none' : 'loading'), [src]);
  const cloth = clothFor(id);

  return (
    <div className={`book book-${size} ${flat ? 'flat' : ''} ${state === 'ok' ? 'has-img' : ''}`}>
      <div className="book-face" style={{ background: cloth.bg, color: cloth.ink }}>
        <div className="cloth" aria-hidden={state === 'ok'}>
          <span className="cloth-rule" />
          <span className="cloth-title">{title}</span>
          <span className="cloth-orn">✦</span>
          {author && <span className="cloth-author">{author}</span>}
          <span className="cloth-rule" />
        </div>
        {state !== 'none' && (
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onLoad={(e) => {
              // Open Library serves a 1×1 placeholder for some ids.
              if (e.currentTarget.naturalWidth < 20) {
                missing.add(src);
                setState('none');
              } else setState('ok');
            }}
            onError={() => {
              missing.add(src);
              setState('none');
            }}
          />
        )}
        <span className="book-spine" aria-hidden />
      </div>
      {ai && <span className="book-badge">AI</span>}
    </div>
  );
}
