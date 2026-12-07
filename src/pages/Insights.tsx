import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { categoryLabel, dailyInsights, getSummary } from '../content';
import { Icon } from '../components/Icon';
import { storyColor } from '../lib/covers';
import { Cover } from '../components/Cover';
import { Mascot } from '../components/Mascot';
import { dayKey } from '../lib/dates';
import { ideaCardId, useStore } from '../lib/store';
import { toast } from '../lib/ui';

const DURATION = 9000;

/** Full-screen daily insight stories. Tap the sides to move, hold to pause. */
export function Insights() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { profile, liked, toggleLike, seeInsight, addIdeaCard, cards } = useStore();
  const stories = dailyInsights(dayKey(), profile.interests);
  const [i, setI] = useState(() => Math.max(0, Math.min(stories.length - 1, Number(params.get('i') ?? 0) || 0)));
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const last = useRef(performance.now());
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const done = i >= stories.length;
  const story = stories[i];

  useEffect(() => {
    if (story) seeInsight(story.id);
    setElapsed(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  useEffect(() => {
    if (done || paused || reduced) return;
    last.current = performance.now();
    let raf = 0;
    const loop = (t: number) => {
      const dt = t - last.current;
      last.current = t;
      setElapsed((e) => {
        const n = e + dt;
        if (n >= DURATION) {
          setI((x) => x + 1);
          return 0;
        }
        return n;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [done, paused, i, reduced]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setI((x) => Math.min(stories.length, x + 1));
      if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1));
      if (e.key === 'Escape') nav('/');
      if (e.key === ' ') setPaused((p) => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, stories.length]);

  if (done) {
    return (
      <div className="stories-view done">
        <div className="story-done">
          <Mascot mood="cheer" size={130} className="bob" />
          <h1>You’re all caught up</h1>
          <p className="muted">New insights arrive every day, picked from your interests.</p>
          <div className="row-actions">
            <button className="btn" onClick={() => setI(0)}>
              Watch again
            </button>
            <Link className="btn primary" to="/">
              Back home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const s = getSummary(story.summaryId)!;
  const isLiked = liked.includes(story.id);
  const inCards = !!cards[ideaCardId(s.id, story.ideaIndex)];

  return (
    <div className="stories-view" style={{ background: storyColor(s.id) }}>
      <div className="story-frame">
        <div className="story-bars">
          {stories.map((st, k) => (
            <span key={st.id}>
              <i style={{ width: k < i ? '100%' : k === i ? `${reduced ? 100 : (elapsed / DURATION) * 100}%` : '0%' }} />
            </span>
          ))}
        </div>
        <div className="story-top">
          <span className="story-source">
            <b>{s.title}</b> · {categoryLabel(s.category)}
          </span>
          <button className="icon-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play stories' : 'Pause stories'}>
            <Icon name={paused ? 'play' : 'pause'} size={18} fill />
          </button>
          <button className="icon-btn" onClick={() => nav('/')} aria-label="Close insights">
            <Icon name="x" />
          </button>
        </div>

        <div
          className="story-content"
          onPointerDown={() => setPaused(true)}
          onPointerUp={() => setPaused(false)}
          onPointerLeave={() => setPaused(false)}
        >
          <div className="story-book">
            <Cover id={s.id} title={s.title} author={s.author} size="xs" />
            <span>
              <b>{s.title}</b>
              <span>{s.author}</span>
            </span>
          </div>
          <h1>{story.line}</h1>
          <p>{story.text}</p>
          <span className="muted small">From “{story.title}”</span>
        </div>

        <button className="story-tap left" onClick={() => setI((x) => Math.max(0, x - 1))} aria-label="Previous insight" />
        <button className="story-tap right" onClick={() => setI((x) => x + 1)} aria-label="Next insight" />

        <div className="story-actions">
          <button
            className={`icon-btn ${isLiked ? 'liked' : ''}`}
            onClick={() => toggleLike(story.id)}
            aria-pressed={isLiked}
            aria-label={isLiked ? 'Unlike' : 'Like'}
          >
            <Icon name="heart" fill={isLiked} />
          </button>
          <button
            className="btn small"
            disabled={inCards}
            onClick={() => {
              addIdeaCard(s, story.ideaIndex);
              toast('Saved to your review cards', '🧠');
            }}
          >
            <Icon name={inCards ? 'check' : 'plus'} size={15} /> {inCards ? 'In cards' : 'Save to cards'}
          </button>
          <Link className="btn small primary" to={`/read/${s.id}?idea=${story.ideaIndex}`}>
            Read more <Icon name="right" size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
