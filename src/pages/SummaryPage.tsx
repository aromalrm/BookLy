import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SUMMARIES, categoryLabel, gutenbergUrl, minutesFor } from '../content';
import { BookCard, Row } from '../components/BookCard';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { summarizeBook } from '../lib/ai';
import { usePlayer, supportsSpeech } from '../lib/player';
import { useAi, useStore, useSummary } from '../lib/store';
import { toast } from '../lib/ui';

export function SummaryPage() {
  const { id } = useParams();
  const s = useSummary(id);
  const nav = useNavigate();
  const { reading, saved, toggleSave } = useStore();
  const play = usePlayer((p) => p.play);
  const removeAi = useAi((a) => a.remove);

  if (!s) {
    return (
      <main className="page">
        <div className="empty">
          <p>We couldn’t find that summary.</p>
          <Link to="/explore" className="btn">
            Back to Explore
          </Link>
        </div>
      </main>
    );
  }

  const r = reading[s.id];
  const isSaved = saved.includes(s.id);
  const related = SUMMARIES.filter((x) => x.category === s.category && x.id !== s.id);

  return (
    <main className="page summary">
      <button className="icon-btn back" onClick={() => (history.length > 1 ? nav(-1) : nav('/'))} aria-label="Back">
        <Icon name="left" />
      </button>
      <section className="summary-hero">
        <div className="hero-glow" style={{ background: 'var(--glow)' }} aria-hidden />
        <Cover id={s.id} title={s.title} author={s.author} size="lg" ai={s.source === 'ai'} />
        <div className="summary-head">
          <span className="eyebrow">
            {categoryLabel(s.category)} {s.year ? `· ${s.year}` : ''}
          </span>
          <h1>{s.title}</h1>
          <p className="author">{s.author}</p>
          <p className="lead">{s.hook}</p>
          <div className="meta-pills">
            <span>
              <Icon name="clock" size={15} /> {minutesFor(s)} min read
            </span>
            <span>
              <Icon name="list" size={15} /> {s.ideas.length} key ideas
            </span>
            {supportsSpeech() && (
              <span>
                <Icon name="headphones" size={15} /> Audio
              </span>
            )}
          </div>
          <div className="summary-actions">
            <Link className="btn primary big" to={`/read/${s.id}`}>
              <Icon name="type" size={18} /> {r?.finished ? 'Read again' : r ? 'Continue' : 'Read'}
            </Link>
            {supportsSpeech() && (
              <button className="btn big" onClick={() => play(s.id, r && !r.finished ? r.idea : -1)}>
                <Icon name="headphones" size={18} /> Listen
              </button>
            )}
            <button
              className={`icon-btn big ${isSaved ? 'active' : ''}`}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Remove from library' : 'Save to library'}
              onClick={() => {
                toggleSave(s.id);
                toast(isSaved ? 'Removed from your library' : 'Saved to your library', isSaved ? '🗑️' : '🔖');
              }}
            >
              <Icon name="bookmark" fill={isSaved} />
            </button>
          </div>
        </div>
      </section>

      {s.source === 'ai' && (
        <p className="ai-note">
          <Icon name="sparkle" size={16} /> Written by AI from the Project Gutenberg text{s.excerpt ? ' (from a sample of this long book)' : ''}. It may contain mistakes.
        </p>
      )}

      <section className="summary-body">
        <div className="summary-main">
          <h2>What it’s about</h2>
          <p>{s.about}</p>
          {s.quote && <blockquote className="pull-quote">“{s.quote}”</blockquote>}

          <h2>What’s inside</h2>
          <ol className="toc">
            {s.ideas.map((idea, i) => {
              const done = r && (r.finished || i < r.idea);
              return (
                <li key={i}>
                  <Link to={`/read/${s.id}?idea=${i}`}>
                    <span className={`toc-num ${done ? 'done' : ''}`}>{done ? <Icon name="check" size={14} /> : i + 1}</span>
                    <span>
                      <b>{idea.title}</b>
                      <span className="muted small">{idea.line}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
        <aside className="summary-side">
          <div className="card">
            <h3>Who it’s for</h3>
            <ul className="ticks">
              {s.forWho.map((w) => (
                <li key={w}>
                  <Icon name="check" size={16} /> {w}
                </li>
              ))}
            </ul>
          </div>
          <a className="card link-card" href={gutenbergUrl(s)} target="_blank" rel="noreferrer">
            <span>
              <b>Read the full book</b>
              <span className="muted small">Free on Project Gutenberg</span>
            </span>
            <Icon name="external" />
          </a>
          {s.source === 'ai' && (
            <button
              className="btn ghost danger"
              onClick={() => {
                removeAi(s.id);
                nav('/explore');
              }}
            >
              <Icon name="trash" size={16} /> Delete this AI summary
            </button>
          )}
        </aside>
      </section>

      {related.length > 0 && (
        <Row title={`More in ${categoryLabel(s.category)}`}>
          {related.map((x) => (
            <BookCard key={x.id} s={x} />
          ))}
        </Row>
      )}
    </main>
  );
}

const STEPS = ['Downloading the book from Project Gutenberg', 'Reading every chapter', 'Finding the key ideas', 'Writing your summary'];

export function AiBook() {
  const { gid } = useParams();
  const nav = useNavigate();
  const add = useAi((a) => a.add);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const started = useRef(-1);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (!gid || started.current === attempt) return;
    started.current = attempt;
    setError('');
    setStep(0);
    const t = window.setInterval(() => setStep((x) => Math.min(STEPS.length - 1, x + 1)), 9000);
    summarizeBook(Number(gid))
      .then((s) => {
        add(s);
        toast(`Your summary of ${s.title} is ready`, '✨');
        if (alive.current) nav(`/book/${s.id}`, { replace: true });
      })
      .catch((e) => {
        if (alive.current) setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => clearInterval(t));
    return () => {
      clearInterval(t);
    };
  }, [gid, attempt, add, nav]);

  return (
    <main className="page ai-book">
      <div className="ai-working card glow">
        {error ? (
          <>
            <h1>That didn’t work</h1>
            <p className="error">{error}</p>
            <div className="row-actions">
              <button className="btn primary" onClick={() => setAttempt((a) => a + 1)}>
                Try again
              </button>
              <Link className="btn ghost" to="/explore">
                Back to Explore
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="orb" aria-hidden />
            <h1>Writing your summary…</h1>
            <ol className="steps">
              {STEPS.map((label, i) => (
                <li key={label} className={i < step ? 'done' : i === step ? 'now' : ''}>
                  <span className="step-dot">{i < step ? <Icon name="check" size={12} /> : null}</span>
                  {label}
                </li>
              ))}
            </ol>
            <p className="muted small">This usually takes about a minute. Keep this tab open.</p>
          </>
        )}
      </div>
    </main>
  );
}
