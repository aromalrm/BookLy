import { Link, useSearchParams } from 'react-router-dom';
import type { Summary } from '../content';
import { BookCard } from '../components/BookCard';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { findSummary, useStore } from '../lib/store';

const TABS = [
  { id: 'saved', label: 'Saved' },
  { id: 'progress', label: 'In progress' },
  { id: 'finished', label: 'Finished' },
  { id: 'highlights', label: 'Highlights' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export function Library() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'saved') as Tab;
  const { saved, reading, highlights, removeHighlight } = useStore();

  const list = (ids: string[]) => ids.map((id) => findSummary(id)).filter((s): s is Summary => !!s);
  const byRecent = (pred: (r: (typeof reading)[string]) => boolean) =>
    Object.entries(reading)
      .filter(([, r]) => pred(r))
      .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
      .map(([id]) => id);

  const books = tab === 'saved' ? list(saved) : tab === 'progress' ? list(byRecent((r) => !r.finished)) : tab === 'finished' ? list(byRecent((r) => r.finished)) : [];

  return (
    <main className="page library">
      <header className="page-head">
        <h1>Your library</h1>
      </header>
      <div className="chips" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`chip ${tab === t.id ? 'on' : ''}`} onClick={() => setParams({ tab: t.id }, { replace: true })}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'highlights' ? (
        highlights.length ? (
          <ul className="highlights">
            {highlights.map((h) => {
              const s = findSummary(h.summaryId);
              return (
                <li key={h.id} className="card">
                  <blockquote>“{h.text}”</blockquote>
                  <div className="hl-meta">
                    <Link to={`/read/${h.summaryId}?idea=${h.ideaIndex}`} className="muted small">
                      {s?.title} · {s?.ideas[h.ideaIndex]?.title}
                    </Link>
                    <button className="icon-btn" onClick={() => removeHighlight(h.id)} aria-label="Delete highlight">
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty text="Select any text while reading to save a highlight. Highlights also become review cards." />
        )
      ) : books.length ? (
        <div className="grid-list">
          {books.map((s) => (
            <BookCard key={s.id} s={s} wide />
          ))}
        </div>
      ) : (
        <Empty
          text={
            tab === 'saved'
              ? 'Tap the bookmark on any summary to save it for later.'
              : tab === 'progress'
                ? 'Nothing in progress. Start a summary and it will show up here.'
                : 'Finished summaries will collect here.'
          }
        />
      )}
    </main>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="empty">
      <Mascot mood="sleep" size={90} />
      <p className="muted">{text}</p>
      <Link className="btn" to="/explore">
        Explore summaries
      </Link>
    </div>
  );
}
