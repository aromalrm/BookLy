import { useState } from 'react';
import { authorName, coverUrl, shortTitle } from '../lib/gutendex';
import type { BookMeta } from '../lib/store';

const PALETTES = [
  ['#F7D9C4', '#E8826B'],
  ['#DCEBC8', '#5E7F51'],
  ['#F9D7E0', '#C4587A'],
  ['#D6E6F4', '#4F79A8'],
  ['#F6E7B0', '#B98A1E'],
  ['#E6DAF2', '#7A5AA6'],
  ['#F3E2C9', '#7A5236'],
  ['#CFE8E2', '#2F7A6B'],
];
const SHAPES = ['circle', 'arch', 'star', 'wave'] as const;

/** Real cover when Gutenberg has one; otherwise a pastel risograph-style cover. */
export function Cover({ book, real = true }: { book: BookMeta; real?: boolean }) {
  const [failed, setFailed] = useState(false);
  const hasImage = real && !failed && !!book.formats['image/jpeg'];
  return (
    <div className="cover">
      {hasImage ? (
        <img src={coverUrl(book)} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <MadeCover title={shortTitle(book.title)} author={authorName(book)} seed={book.id} />
      )}
    </div>
  );
}

export function MadeCover({ title, author, seed }: { title: string; author: string; seed: number }) {
  const [bg, fg] = PALETTES[seed % PALETTES.length];
  const shape = SHAPES[Math.floor(seed / 7) % SHAPES.length];
  return (
    <div className="made-cover" style={{ background: bg, color: fg }}>
      <svg className="shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {shape === 'circle' && <circle cx="66" cy="78" r="24" fill={fg} opacity=".9" />}
        {shape === 'arch' && <path d="M46 100 V78 a24 24 0 0 1 48 0 V100 Z" fill={fg} opacity=".9" />}
        {shape === 'star' && (
          <path d="M70 56 l6 15 l16 1 l-12 10 l4 16 l-14 -9 l-14 9 l4 -16 l-12 -10 l16 -1 Z" fill={fg} opacity=".9" />
        )}
        {shape === 'wave' && <path d="M0 82 q25 -14 50 0 t50 0 V100 H0 Z" fill={fg} opacity=".9" />}
      </svg>
      <div className="mc-title">{title}</div>
      <div className="mc-author">{author}</div>
    </div>
  );
}
