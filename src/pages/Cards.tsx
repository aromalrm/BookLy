import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Mascot, Speech } from '../components/Mascot';
import { intervalLabel, isDue, nextInterval, type Grade } from '../lib/srs';
import { findSummary, useStore } from '../lib/store';
import { dayKey } from '../lib/dates';

const GRADES: { g: Grade; label: string; key: string }[] = [
  { g: 'again', label: 'Again', key: '1' },
  { g: 'hard', label: 'Hard', key: '2' },
  { g: 'good', label: 'Good', key: '3' },
  { g: 'easy', label: 'Easy', key: '4' },
];

export function Cards() {
  const { cards, reviewCard, removeCard, reviewsByDay } = useStore();
  const all = Object.values(cards);
  const [session, setSession] = useState<string[] | null>(null);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [tab, setTab] = useState<'due' | 'all'>('due');

  const due = useMemo(() => all.filter((c) => isDue(c)).sort((a, b) => a.due - b.due), [all]);
  const learned = all.filter((c) => c.interval >= 21).length;

  const start = () => {
    setSession(due.map((c) => c.id));
    setPos(0);
    setFlipped(false);
  };

  // ───────── review session ─────────
  if (session) {
    const card = cards[session[pos]];
    if (!card) {
      return (
        <main className="page cards">
          <div className="session-done card glow">
            <Mascot mood="cheer" size={130} className="bob" />
            <h1>Session complete!</h1>
            <p className="muted">
              You reviewed {session.length} card{session.length === 1 ? '' : 's'}. {reviewsByDay[dayKey()] ?? 0} reviews today.
            </p>
            <button className="btn primary" onClick={() => setSession(null)}>
              Done
            </button>
          </div>
        </main>
      );
    }
    const s = findSummary(card.summaryId);
    const grade = (g: Grade) => {
      reviewCard(card.id, g);
      // Cards you forgot come back at the end of this session.
      if (g === 'again') setSession((ss) => (ss ? [...ss, card.id] : ss));
      setPos((p) => p + 1);
      setFlipped(false);
    };
    return (
      <main
        className="page cards"
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            setFlipped(true);
          }
          const hit = GRADES.find((x) => x.key === e.key);
          if (hit && flipped) grade(hit.g);
        }}
      >
        <div className="session-top">
          <button className="icon-btn" onClick={() => setSession(null)} aria-label="End session">
            <Icon name="x" />
          </button>
          <div className="xp-bar">
            <i style={{ width: `${(pos / session.length) * 100}%` }} />
          </div>
          <span className="muted small">
            {pos + 1}/{session.length}
          </span>
        </div>
        <button className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(true)} aria-label={flipped ? 'Card answer' : 'Show answer'} autoFocus>
          <div className="flash-inner">
            <div className="flash-face front">
              <span className="eyebrow">{card.kind === 'highlight' ? 'Your highlight' : 'Key idea'}</span>
              <p>{card.front}</p>
              <span className="muted small">Tap to reveal</span>
            </div>
            <div className="flash-face back">
              <span className="eyebrow">{s?.title}</span>
              <p>{card.back}</p>
            </div>
          </div>
        </button>
        {flipped ? (
          <div className="grades">
            {GRADES.map(({ g, label }) => (
              <button key={g} className={`grade ${g}`} onClick={() => grade(g)}>
                <b>{label}</b>
                <span>{intervalLabel(nextInterval(card, g))}</span>
              </button>
            ))}
          </div>
        ) : (
          <button className="btn primary big show-btn" onClick={() => setFlipped(true)}>
            Show answer
          </button>
        )}
      </main>
    );
  }

  // ───────── overview ─────────
  return (
    <main className="page cards">
      <header className="page-head">
        <h1>Review cards</h1>
      </header>

      <section className="card deck-hero">
        <Speech mood={due.length ? 'happy' : all.length ? 'sleep' : 'think'} size={80}>
          {due.length
            ? `${due.length} card${due.length === 1 ? ' is' : 's are'} ready. Let’s lock those ideas in!`
            : all.length
              ? 'All caught up! I’ll bring cards back right before you’d forget them.'
              : 'Your deck is empty. Add ideas while you read and they’ll show up here.'}
        </Speech>
        <div className="deck-stats">
          <div>
            <b>{due.length}</b>
            <span>due now</span>
          </div>
          <div>
            <b>{all.length}</b>
            <span>in deck</span>
          </div>
          <div>
            <b>{learned}</b>
            <span>learned</span>
          </div>
        </div>
        {due.length ? (
          <button className="btn primary big" onClick={start}>
            <Icon name="bolt" size={18} /> Review {due.length} card{due.length === 1 ? '' : 's'}
          </button>
        ) : all.length ? (
          null
        ) : (
          <Link className="btn primary" to="/explore">
            Find a summary
          </Link>
        )}
      </section>

      {all.length > 0 && (
        <>
          <div className="chips">
            <button className={`chip ${tab === 'due' ? 'on' : ''}`} onClick={() => setTab('due')}>
              Due ({due.length})
            </button>
            <button className={`chip ${tab === 'all' ? 'on' : ''}`} onClick={() => setTab('all')}>
              All cards ({all.length})
            </button>
          </div>
          <ul className="card-list">
            {(tab === 'due' ? due : [...all].sort((a, b) => b.createdAt - a.createdAt)).map((c) => (
              <li key={c.id} className="card">
                <div>
                  <span className="eyebrow">
                    {findSummary(c.summaryId)?.title} · {c.kind === 'highlight' ? 'highlight' : 'idea'}
                  </span>
                  <p>{c.back}</p>
                  <span className="muted small">{isDue(c) ? 'Due now' : `Next review ${new Date(c.due).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`}</span>
                </div>
                <button className="icon-btn" onClick={() => removeCard(c.id)} aria-label="Delete card">
                  <Icon name="trash" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
