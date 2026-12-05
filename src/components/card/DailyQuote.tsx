import { useMemo, useState } from 'react';
import { authorName, shortTitle } from '../../lib/gutendex';
import { todayKey, useLibrary } from '../../lib/store';
import { useWindows } from '../../lib/windows';
import { Icon } from '../common/Icon';

const CLASSICS = [
  { text: 'A room without books is like a body without a soul.', by: 'attributed to Cicero' },
  { text: 'Books are the quietest and most constant of friends.', by: 'Charles W. Eliot' },
  { text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.', by: 'Jane Austen, Pride and Prejudice' },
  { text: 'Curiouser and curiouser!', by: "Lewis Carroll, Alice's Adventures in Wonderland" },
  { text: 'There is no friend as loyal as a book.', by: 'attributed to Ernest Hemingway' },
  { text: 'Call me Ishmael.', by: 'Herman Melville, Moby-Dick' },
  { text: 'I have always imagined that Paradise will be a kind of library.', by: 'Jorge Luis Borges' },
];

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Readwise-style resurfacing of your own highlights, dressed up as a "Tip of the Day". */
export function DailyQuote({ winId }: { winId: string }) {
  const highlights = useLibrary((s) => s.highlights);
  const books = useLibrary((s) => s.books);
  const close = useWindows((s) => s.close);
  const pool = useMemo(
    () => [
      ...highlights.map((h) => ({
        text: h.text,
        by: books[h.bookId] ? `${authorName(books[h.bookId])}, ${shortTitle(books[h.bookId].title)}` : '',
        note: h.note,
        mine: true,
      })),
      ...(highlights.length < 3 ? CLASSICS.map((c) => ({ ...c, note: undefined, mine: false })) : []),
    ],
    [highlights, books],
  );
  const [i, setI] = useState(() => hash(todayKey()) % pool.length);
  const q = pool[i % pool.length];

  return (
    <div className="window-body pad">
      <div className="tip">
        <div className="bulb">
          <Icon name="bulb" size={48} />
        </div>
        <div className="paper">
          <h3>Did you know…</h3>
          <blockquote>“{q.text.length > 500 ? q.text.slice(0, 500) + '…' : q.text}”</blockquote>
          <cite>
            — {q.by}
            {q.mine && ' (from your highlights)'}
          </cite>
          {q.note && <p style={{ fontStyle: 'italic', marginBottom: 0 }}>Your note: {q.note}</p>}
        </div>
      </div>
      <div className="dialog-actions">
        <button className="btn" onClick={() => setI((n) => n + 1)}>
          Next Quote
        </button>
        <button className="btn default" onClick={() => close(winId)}>
          Close
        </button>
      </div>
    </div>
  );
}
