import { useCallback, useEffect, useRef, useState } from 'react';
import { nextPage, searchBooks, STAFF_PICKS, TOPICS, type Book, type Query } from '../../lib/gutendex';
import { CatalogCard } from './CatalogCard';
import { sfx } from '../../lib/sound';

type Mode = { kind: 'picks' } | { kind: 'popular' } | { kind: 'search'; q: string } | { kind: 'topic'; label: string; topic: string };

function modeQuery(m: Mode): Query {
  switch (m.kind) {
    case 'picks':
      return { ids: STAFF_PICKS };
    case 'popular':
      return {};
    case 'search':
      return { search: m.q };
    case 'topic':
      return { topic: m.topic };
  }
}

function modeLabel(m: Mode) {
  switch (m.kind) {
    case 'picks':
      return "Librarian's Picks";
    case 'popular':
      return 'Most Borrowed';
    case 'search':
      return `Results for "${m.q}"`;
    case 'topic':
      return `Drawer: ${m.label}`;
  }
}

export function SearchWindow({ initial }: { initial: { search?: string; topic?: string } }) {
  const [input, setInput] = useState(initial.search ?? '');
  const [mode, setMode] = useState<Mode>(initial.search ? { kind: 'search', q: initial.search } : { kind: 'picks' });
  const [books, setBooks] = useState<Book[]>([]);
  const [count, setCount] = useState(0);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const run = useCallback(async (m: Mode) => {
    ctrl.current?.abort();
    const c = new AbortController();
    ctrl.current = c;
    setLoading(true);
    setError(null);
    setBooks([]);
    try {
      const page = await searchBooks(modeQuery(m), c.signal);
      if (c.signal.aborted) return;
      // Keep the librarian's picks in the hand-picked order.
      const results =
        m.kind === 'picks'
          ? [...page.results].sort((a, b) => STAFF_PICKS.indexOf(a.id) - STAFF_PICKS.indexOf(b.id))
          : page.results;
      setBooks(results);
      setCount(page.count);
      setNext(page.next);
      scrollRef.current?.scrollTo(0, 0);
    } catch (e) {
      if (!c.signal.aborted) {
        sfx.error();
        setError((e as Error).message || 'The card catalog is not responding.');
      }
    } finally {
      if (!c.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    run(mode);
  }, [mode, run]);

  useEffect(() => () => ctrl.current?.abort(), []);

  const loadMore = async () => {
    if (!next) return;
    setLoading(true);
    try {
      const page = await nextPage(next);
      setBooks((b) => [...b, ...page.results]);
      setNext(page.next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    sfx.click();
    setMode(q ? { kind: 'search', q } : { kind: 'popular' });
  };

  return (
    <>
      <div className="window-body">
        <form className="toolbar" onSubmit={submit}>
          <label htmlFor="q">
            <u>N</u>amed:
          </label>
          <input
            id="q"
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Title or author, e.g. Austen"
            style={{ flex: 1, minWidth: 140 }}
            autoFocus
          />
          <button className="btn default" type="submit">
            Find Now
          </button>
          <div className="sep" />
          <button
            type="button"
            className={`btn small ${mode.kind === 'picks' ? 'active' : ''}`}
            onClick={() => setMode({ kind: 'picks' })}
          >
            ★ Picks
          </button>
          <button
            type="button"
            className={`btn small ${mode.kind === 'popular' ? 'active' : ''}`}
            onClick={() => setMode({ kind: 'popular' })}
          >
            Most Borrowed
          </button>
        </form>

        <div className="scroll sunken" ref={scrollRef} style={{ background: '#e9e3cf' }}>
          <div className="drawers" aria-label="Browse by subject">
            {TOPICS.map((t) => (
              <button
                key={t.topic}
                className={`drawer ${mode.kind === 'topic' && mode.topic === t.topic ? 'on' : ''}`}
                onClick={() => {
                  sfx.click();
                  setInput('');
                  setMode({ kind: 'topic', label: t.label, topic: t.topic });
                }}
              >
                <div className="label">
                  <span>{t.label}</span>
                </div>
                <div className="pull" />
              </button>
            ))}
          </div>

          {error ? (
            <div className="empty">
              <p>
                <b>Card catalog error.</b> {error}
              </p>
              <button className="btn" onClick={() => run(mode)}>
                Retry
              </button>
            </div>
          ) : books.length === 0 && loading ? (
            <div className="hourglass">
              <span className="spinner" /> Flipping through the cards…
            </div>
          ) : books.length === 0 ? (
            <div className="empty">No cards in this drawer. Try another title or author.</div>
          ) : (
            <>
              <div className="cards">
                {books.map((b) => (
                  <CatalogCard key={b.id} book={b} />
                ))}
              </div>
              {next && (
                <div style={{ textAlign: 'center', paddingBottom: 14 }}>
                  <button className="btn" onClick={loadMore} disabled={loading}>
                    {loading ? 'Loading…' : 'Next drawer of cards ▸'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <div className="statusbar">
        <div className="grow">{loading ? 'Searching…' : modeLabel(mode)}</div>
        <div>{count.toLocaleString()} card(s) found</div>
        <div>Project Gutenberg</div>
      </div>
    </>
  );
}
