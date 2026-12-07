import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { SUMMARIES, minutesFor, type Summary } from '../content';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { Mascot } from '../components/Mascot';
import { usePlayer, supportsSpeech } from '../lib/player';
import { ideaCardId, useStore, useSummary, type Highlight } from '../lib/store';
import { toast } from '../lib/ui';

/** Counts active reading time: only while the tab is visible and the reader was used recently. */
function useReadingClock() {
  const logSeconds = useStore((s) => s.logSeconds);
  const lastActive = useRef(Date.now());
  useEffect(() => {
    let pending = 0;
    const bump = () => (lastActive.current = Date.now());
    const evs = ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastActive.current < 90_000) pending++;
      if (pending >= 10) {
        logSeconds(pending);
        pending = 0;
      }
    }, 1000);
    return () => {
      clearInterval(t);
      evs.forEach((e) => window.removeEventListener(e, bump));
      if (pending) logSeconds(pending);
    };
  }, [logSeconds]);
}

function withMarks(text: string, marks: Highlight[]): React.ReactNode {
  const hits = marks
    .map((m) => ({ m, at: text.indexOf(m.text) }))
    .filter((h) => h.at >= 0)
    .sort((a, b) => a.at - b.at);
  if (!hits.length) return text;
  const out: React.ReactNode[] = [];
  let pos = 0;
  for (const { m, at } of hits) {
    if (at < pos) continue;
    out.push(text.slice(pos, at), <mark key={m.id}>{m.text}</mark>);
    pos = at + m.text.length;
  }
  out.push(text.slice(pos));
  return out;
}

export function Reader() {
  const { id } = useParams();
  const s = useSummary(id);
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
  return <ReaderInner key={s.id} s={s} />;
}

function ReaderInner({ s }: { s: Summary }) {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const store = useStore();
  const { prefs, setPrefs, highlights, cards } = store;
  const player = usePlayer();
  const n = s.ideas.length;
  // Steps: 0 = intro, 1..n = key ideas, n+1 = finish.
  const initial = (() => {
    const p = params.get('idea');
    if (p !== null && !Number.isNaN(+p)) return Math.max(0, Math.min(n - 1, +p)) + 1;
    const r = store.reading[s.id];
    return r && !r.finished && r.idea > 0 ? r.idea + 1 : 0;
  })();
  const [step, setStep] = useState(initial);
  const [showSettings, setShowSettings] = useState(false);
  const [sel, setSel] = useState<{ text: string; x: number; y: number } | null>(null);
  const [rating, setRating] = useState(store.reading[s.id]?.rating ?? 0);
  const bodyRef = useRef<HTMLDivElement>(null);
  useReadingClock();

  const listening = player.summaryId === s.id;

  useEffect(() => {
    store.openSummary(s.id);
    if (params.get('listen') && !listening && supportsSpeech()) player.play(s.id, Math.max(-1, initial - 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow the audio when listening.
  useEffect(() => {
    if (listening && player.idea + 1 !== step && player.idea >= -1) setStep(player.idea + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening, player.idea]);

  const go = useCallback(
    (k: number) => {
      const next = Math.max(0, Math.min(n + 1, k));
      setStep(next);
      setSel(null);
      if (next >= 1 && next <= n) store.setIdea(s.id, next - 1);
      if (next === n + 1) store.finish(s.id);
      if (listening && next <= n) player.play(s.id, next - 1);
      if (listening && next === n + 1) player.stop();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n, s.id, listening],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') go(step + 1);
      if (e.key === 'ArrowLeft') go(step - 1);
      if (e.key === 'Escape') setShowSettings(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, step]);

  // Text selection → highlight button.
  useEffect(() => {
    const onSel = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim() ?? '';
      if (!selection || !text || text.length < 3 || !bodyRef.current?.contains(selection.anchorNode)) return setSel(null);
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      setSel({ text: text.slice(0, 600), x: rect.left + rect.width / 2, y: rect.top });
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, []);

  const ideaIdx = step - 1;
  const idea = step >= 1 && step <= n ? s.ideas[ideaIdx] : null;
  const marks = highlights.filter((h) => h.summaryId === s.id && h.ideaIndex === ideaIdx);
  const inCards = idea ? !!cards[ideaCardId(s.id, ideaIdx)] : false;

  const saveHighlight = () => {
    if (!sel || !idea) return;
    store.addHighlight({ summaryId: s.id, ideaIndex: ideaIdx, text: sel.text }, s);
    window.getSelection()?.removeAllRanges();
    setSel(null);
    toast('Highlight saved and added to your cards', '🖍️');
  };

  const next = SUMMARIES.find((x) => x.category === s.category && x.id !== s.id && !store.reading[x.id]?.finished) ?? SUMMARIES.find((x) => !store.reading[x.id]);

  return (
    <div className={`reader ${prefs.serif ? 'serif' : 'sans'}`} style={{ ['--reader-size' as string]: `${prefs.fontSize}px` }}>
      <header className="reader-bar">
        <button className="icon-btn" onClick={() => nav(`/book/${s.id}`)} aria-label="Close reader">
          <Icon name="x" />
        </button>
        <div className="xp-bar" role="progressbar" aria-label={`Step ${step + 1} of ${n + 2}`} aria-valuenow={step} aria-valuemin={0} aria-valuemax={n + 1}>
          <i style={{ width: `${(step / (n + 1)) * 100}%` }} />
        </div>
        <div className="reader-tools">
          {supportsSpeech() && (
            <button
              className={`icon-btn ${listening && player.playing ? 'active' : ''}`}
              onClick={() => (listening ? player.toggle() : player.play(s.id, Math.min(n - 1, step - 1)))}
              aria-label={listening && player.playing ? 'Pause audio' : 'Listen'}
            >
              <Icon name={listening && player.playing ? 'pause' : 'headphones'} fill={listening && player.playing} />
            </button>
          )}
          <button className={`icon-btn ${showSettings ? 'active' : ''}`} onClick={() => setShowSettings((v) => !v)} aria-label="Text settings" aria-expanded={showSettings}>
            <Icon name="type" />
          </button>
        </div>
        {showSettings && (
          <div className="reader-settings card" role="dialog" aria-label="Text settings">
            <label>
              <span>Text size</span>
              <div className="size-row">
                <button className="icon-btn" onClick={() => setPrefs({ fontSize: Math.max(15, prefs.fontSize - 1) })} aria-label="Smaller text">
                  A
                </button>
                <input type="range" min={15} max={26} value={prefs.fontSize} onChange={(e) => setPrefs({ fontSize: +e.target.value })} aria-label="Text size" />
                <button className="icon-btn big-a" onClick={() => setPrefs({ fontSize: Math.min(26, prefs.fontSize + 1) })} aria-label="Larger text">
                  A
                </button>
              </div>
            </label>
            <div className="seg">
              <button className={prefs.serif ? 'on' : ''} onClick={() => setPrefs({ serif: true })}>
                Serif
              </button>
              <button className={!prefs.serif ? 'on' : ''} onClick={() => setPrefs({ serif: false })}>
                Sans
              </button>
            </div>
            {listening && (
              <label>
                <span>Audio speed</span>
                <div className="seg">
                  {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                    <button key={r} className={player.rate === r ? 'on' : ''} onClick={() => player.setRate(r)}>
                      {r}×
                    </button>
                  ))}
                </div>
              </label>
            )}
          </div>
        )}
      </header>

      <article className="reader-body" ref={bodyRef}>
        {step === 0 && (
          <section className="reader-intro">
            <Cover id={s.id} title={s.title} author={s.author} size="md" ai={s.source === 'ai'} />
            <span className="tag">Introduction · {minutesFor(s)} min</span>
            <h1>{s.title}</h1>
            <p className="author">{s.author}</p>
            <p className="text">{s.about}</p>
            {s.quote && <blockquote className="pull-quote">“{s.quote}”</blockquote>}
            <h3>In this summary</h3>
            <ol className="intro-list">
              {s.ideas.map((x, i) => (
                <li key={i}>{x.title}</li>
              ))}
            </ol>
          </section>
        )}

        {idea && (
          <section className="reader-idea" key={step}>
            <span className="tag">
              Key idea {ideaIdx + 1} of {n}
            </span>
            <h1>{idea.title}</h1>
            {idea.body.map((p, i) => (
              <p className="text" key={i}>
                {withMarks(p, marks)}
              </p>
            ))}
            <div className="one-line">
              <span className="eyebrow">In one line</span>
              <p>{idea.line}</p>
              <button
                className={`btn small ${inCards ? '' : 'primary'}`}
                disabled={inCards}
                onClick={() => {
                  store.addIdeaCard(s, ideaIdx);
                  toast('Added to your review cards', '🧠');
                }}
              >
                <Icon name={inCards ? 'check' : 'plus'} size={15} /> {inCards ? 'In your cards' : 'Add to cards'}
              </button>
            </div>
            {marks.length > 0 && (
              <p className="muted small">
                <Icon name="highlighter" size={14} /> {marks.length} highlight{marks.length > 1 ? 's' : ''} in this idea
              </p>
            )}
            <p className="hint muted small">Tip: select any text to highlight it.</p>
          </section>
        )}

        {step === n + 1 && (
          <section className="reader-finish">
            <Mascot mood="cheer" size={140} className="bob" />
            <h1 className="finish-title">Summary complete!</h1>
            <div className="finish-stats">
              <div className="fstat c-yellow">
                <span>Key ideas</span>
                <b>{n}</b>
              </div>
              <div className="fstat c-blue">
                <span>Minutes</span>
                <b>{minutesFor(s)}</b>
              </div>
              <div className="fstat c-green">
                <span>Highlights</span>
                <b>{highlights.filter((h) => h.summaryId === s.id).length}</b>
              </div>
            </div>
            <h3>Try these this week</h3>
            <ul className="takeaways">
              {s.takeaways.map((t) => (
                <li key={t}>
                  <label>
                    <input type="checkbox" />
                    <span>{t}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="rate">
              <span>How useful was this?</span>
              <div className="stars" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    role="radio"
                    aria-checked={rating === v}
                    aria-label={`${v} star${v > 1 ? 's' : ''}`}
                    className={v <= rating ? 'on' : ''}
                    onClick={() => {
                      setRating(v);
                      store.rate(s.id, v);
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="finish-actions">
              <button
                className="btn primary"
                onClick={() => {
                  s.ideas.forEach((_, i) => store.addIdeaCard(s, i));
                  toast(`${s.ideas.length} ideas added to your cards`, '🧠');
                }}
              >
                <Icon name="cards" size={16} /> Add all ideas to cards
              </button>
              <Link className="btn" to="/">
                Back home
              </Link>
            </div>
            {next && (
              <Link to={`/book/${next.id}`} className="up-next card">
                <Cover id={next.id} title={next.title} author={next.author} size="sm" />
                <span>
                  <span className="eyebrow">Up next</span>
                  <b>{next.title}</b>
                  <span className="muted small">{next.hook}</span>
                </span>
                <Icon name="right" />
              </Link>
            )}
          </section>
        )}
      </article>

      {sel && idea && (
        <button className="hl-pop" style={{ left: sel.x, top: sel.y }} onMouseDown={(e) => e.preventDefault()} onClick={saveHighlight}>
          <Icon name="highlighter" size={16} /> Highlight
        </button>
      )}

      {step <= n && (
        <footer className="reader-nav">
          <button className="btn" onClick={() => go(step - 1)} disabled={step === 0}>
            Back
          </button>
          <span className="muted small">{step === 0 ? 'Introduction' : `${ideaIdx + 1} / ${n}`}</span>
          <button className="btn primary" onClick={() => go(step + 1)}>
            {step === 0 ? 'Start' : step === n ? 'Finish' : 'Continue'}
          </button>
        </footer>
      )}
    </div>
  );
}
