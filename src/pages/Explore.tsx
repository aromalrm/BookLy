import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, COLLECTIONS, SUMMARIES, searchSummaries, type CategoryId } from '../content';
import { BookCard } from '../components/BookCard';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { aiEnabled, authorName, searchGutenberg, type GutenbergBook } from '../lib/ai';
import { useAi } from '../lib/store';

export function Explore() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = params.get('cat') as CategoryId | null;
  const collection = COLLECTIONS.find((c) => c.id === params.get('collection'));
  const aiItems = useAi((s) => s.items);
  const aiList = Object.values(aiItems);
  const [ai, setAi] = useState(false);

  useEffect(() => {
    aiEnabled().then(setAi);
  }, []);

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    let pool = [...SUMMARIES, ...aiList];
    if (collection) pool = collection.ids.map((id) => pool.find((s) => s.id === id)!).filter(Boolean);
    if (cat) pool = pool.filter((s) => s.category === cat);
    return searchSummaries(q, pool);
  }, [q, cat, collection, aiList]);

  return (
    <main className="page explore">
      <header className="page-head">
        <h1>{collection ? collection.title : 'Explore'}</h1>
        <p className="muted">{collection ? collection.blurb : `${SUMMARIES.length + aiList.length} summaries of timeless books`}</p>
      </header>

      <div className="search-box">
        <Icon name="search" />
        <input
          type="search"
          value={q}
          onChange={(e) => set({ q: e.target.value || null })}
          placeholder="Search titles, authors or ideas"
          aria-label="Search summaries"
        />
        {q && (
          <button className="icon-btn" onClick={() => set({ q: null })} aria-label="Clear search">
            <Icon name="x" size={16} />
          </button>
        )}
      </div>

      <div className="chips">
        <button className={`chip ${!cat && !collection ? 'on' : ''}`} onClick={() => set({ cat: null, collection: null })}>
          All
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`chip ${cat === c.id ? 'on' : ''}`} onClick={() => set({ cat: cat === c.id ? null : c.id, collection: null })}>
            {c.label}
          </button>
        ))}
      </div>

      {results.length ? (
        <div className="grid-list">
          {results.map((s) => (
            <BookCard key={s.id} s={s} wide />
          ))}
        </div>
      ) : (
        <div className="empty">
          <Mascot mood="sad" size={90} />
          <p>No summaries match “{q}”.</p>
          {ai && <p className="muted">Try searching the full Project Gutenberg catalog below and let AI summarize it.</p>}
        </div>
      )}

      {ai && <AiFinder initial={q} />}
    </main>
  );
}

function AiFinder({ initial }: { initial: string }) {
  const [q, setQ] = useState(initial);
  const [books, setBooks] = useState<GutenbergBook[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const aiItems = useAi((s) => s.items);

  const run = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    setError('');
    try {
      setBooks(await searchGutenberg(q.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ai-finder card">
      <div className="ai-finder-head">
        <span className="ai-icon">
          <Icon name="sparkle" />
        </span>
        <div>
          <h2>Summarize any classic with AI</h2>
          <p className="muted small">Search 70,000+ free books on Project Gutenberg. Claude reads the whole book and writes key ideas in about a minute.</p>
        </div>
      </div>
      <form className="search-box" onSubmit={run}>
        <Icon name="search" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Thinking, Lincoln, Aristotle" aria-label="Search Project Gutenberg" />
        <button className="btn small" disabled={loading}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {books && books.length === 0 && <p className="muted">No books found.</p>}
      {books && books.length > 0 && (
        <ul className="gb-list">
          {books.map((b) => {
            const done = aiItems[`ai-${b.id}`];
            return (
              <li key={b.id}>
                <div>
                  <b>{b.title}</b>
                  <span className="muted small">{authorName(b)}</span>
                </div>
                <Link className={`btn small ${done ? '' : 'primary'}`} to={done ? `/book/ai-${b.id}` : `/ai/${b.id}`}>
                  {done ? 'Open' : 'Summarize'}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
