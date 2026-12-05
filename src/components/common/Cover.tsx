import { useState } from 'react';
import { authorName, coverUrl, shortTitle } from '../../lib/gutendex';
import type { BookMeta } from '../../lib/store';

const CLOTHS = ['#6d1f1f', '#1f3a6d', '#1f5a3a', '#4a2a5a', '#5a4a1f', '#2a2a2a', '#7a3d14', '#24555a'];

/** Real Gutenberg cover when there is one; otherwise a generated cloth binding. */
export function Cover({ book, real = true }: { book: BookMeta; real?: boolean }) {
  const [failed, setFailed] = useState(false);
  const hasImage = real && !failed && !!book.formats['image/jpeg'];
  return (
    <div className="cover">
      {hasImage ? (
        <img src={coverUrl(book)} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <ClothCover title={shortTitle(book.title)} author={authorName(book)} seed={book.id} />
      )}
    </div>
  );
}

export function ClothCover({ title, author, seed }: { title: string; author: string; seed: number }) {
  const cloth = CLOTHS[seed % CLOTHS.length];
  return (
    <div className="cloth" style={{ ['--cloth' as string]: cloth }}>
      <div className="t">{title}</div>
      <div className="a">{author}</div>
    </div>
  );
}
