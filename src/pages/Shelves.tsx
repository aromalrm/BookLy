import { useEffect, useRef, useState } from 'react';
import { nextPage, searchBooks, VIBES, type Book, type Query } from '../lib/gutendex';
import { go } from '../lib/router';
import { BookGrid, SkeletonGrid } from '../components/BookGrid';

export function Shelves({ q, vibe }: { q?: string; vibe?: string }) {
  const [input, setInput] = useState(q ?? '');
  const [books, setBooks] = useState<Book[]>([]);
  const [count, setCount] = useState(0);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const ctrl = useRef<AbortController | null>(null);
  const v = VIBES.find((x) => x.id === vibe);

  useEffect(() => setInput(q ?? ''), [q]);

  useEffect(() => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    const query: Query = q ? { search: q } : v ? { topic: v.topic } : {};
    setLoading(true);
    setError(null);
    setBooks([]);
    searchBooks(query, c.signal)
      .then((p) => {
        setBooks(p.results);
        setCount(p.count);
        setNext(p.next);
      })
      .catch((e) => !c.signal.aborted && setError(e.message))
      .finally(() => !c.signal.aborted && setLoading(false));
    return () => c.abort();
  }, [q, v, attempt]);

  const more = async () => {
    if (!next) return;
    setLoading(true);
    try {
      const p = await nextPage(next);
      setBooks((b) => [...b, ...p.results]);
      setNext(p.next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const title = q ? `“${q}”` : v ? `${v.emoji} ${v.label}` : 'most loved right now';

  return (
    <main className="page shelves">
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          go({ page: 'shelves', q: input.trim() || undefined });
        }}
      >
        <span aria-hidden>🔍</span>
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="search a title or author… austen, poe, dracula"
          aria-label="Search books"
        />
        <button className="btn primary" type="submit">
          search
        </button>
      </form>

      <div className="chips scroll-x">
        <a className={`chip ${!q && !v ? 'on' : ''}`} href="#/shelves">
          ✨ trending
        </a>
        {VIBES.map((x) => (
          <a key={x.id} className={`chip ${v?.id === x.id ? 'on' : ''}`} href={`#/shelves?vibe=${x.id}`}>
            {x.emoji} {x.label}
          </a>
        ))}
      </div>

      <div className="section-head">
        <h2>{title}</h2>
        {!loading && !error && <span className="muted small">{count.toLocaleString()} books</span>}
      </div>

      {error ? (
        <div className="empty-state">
          <span className="big-emoji">🫖</span>
          <p>the shelves aren’t loading right now. {error}</p>
          <button className="btn" onClick={() => setAttempt((a) => a + 1)}>
            try again
          </button>
        </div>
      ) : books.length === 0 && loading ? (
        <SkeletonGrid />
      ) : books.length === 0 ? (
        <div className="empty-state">
          <span className="big-emoji">🐈</span>
          <p>nothing here… your café pet may have knocked it off the shelf. try another search?</p>
        </div>
      ) : (
        <>
          <BookGrid books={books} />
          {next && (
            <div className="center">
              <button className="btn" onClick={more} disabled={loading}>
                {loading ? 'loading…' : 'show more books'}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
