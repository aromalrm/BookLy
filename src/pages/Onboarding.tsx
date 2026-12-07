import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CATEGORIES, SUMMARIES, minutesFor, type CategoryId } from '../content';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { Mascot, Speech, type Mood } from '../components/Mascot';
import { useStore, type ReadTime } from '../lib/store';

const TOPIC_EMOJI: Record<CategoryId, string> = {
  growth: '🌱',
  productivity: '⏱️',
  philosophy: '🏛️',
  money: '💰',
  leadership: '🧭',
  mindfulness: '🧘',
  biography: '📜',
};

const GOALS = [
  { id: 'productive', label: 'Get more done', emoji: '⚡', cat: 'productivity' },
  { id: 'calm', label: 'Feel calmer', emoji: '🌿', cat: 'mindfulness' },
  { id: 'career', label: 'Grow my career', emoji: '📈', cat: 'leadership' },
  { id: 'money', label: 'Get smarter with money', emoji: '💸', cat: 'money' },
  { id: 'think', label: 'Think more clearly', emoji: '🧠', cat: 'philosophy' },
  { id: 'habits', label: 'Build better habits', emoji: '🔁', cat: 'growth' },
  { id: 'lives', label: 'Learn from great lives', emoji: '🌟', cat: 'biography' },
  { id: 'fun', label: 'Just for fun', emoji: '🎉', cat: 'growth' },
] as const;

const MINUTES = [
  { m: 5, label: 'Casual' },
  { m: 10, label: 'Regular' },
  { m: 15, label: 'Serious' },
  { m: 20, label: 'Intense' },
];

const TIMES: { id: ReadTime; label: string; emoji: string }[] = [
  { id: 'morning', label: 'With my morning coffee', emoji: '☕' },
  { id: 'commute', label: 'On my commute', emoji: '🚌' },
  { id: 'lunch', label: 'On my lunch break', emoji: '🥪' },
  { id: 'evening', label: 'In the evening', emoji: '🌆' },
  { id: 'bedtime', label: 'Before bed', emoji: '🌙' },
];

type Step = 'splash' | 'hi' | 'quick' | 'topics' | 'why' | 'minutes' | 'time' | 'achieve' | 'name' | 'first';
const FLOW: Step[] = ['splash', 'hi', 'quick', 'topics', 'why', 'minutes', 'time', 'achieve', 'name', 'first'];

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export function Onboarding() {
  const nav = useNavigate();
  const complete = useStore((s) => s.completeOnboarding);
  const [i, setI] = useState(0);
  const [interests, setInterests] = useState<CategoryId[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [time, setTime] = useState<ReadTime | null>(null);
  const [name, setName] = useState('');
  const step = FLOW[i];
  // Someone who already finished onboarding and lands here goes home instead.
  const [already] = useState(() => useStore.getState().profile.onboarded);

  const picks = [
    ...SUMMARIES.filter((s) => interests.includes(s.category)),
    ...SUMMARIES.filter((s) => !interests.includes(s.category)),
  ].slice(0, 3);
  const [first, setFirst] = useState<string | null>(null);
  const firstPick = first ?? picks[0].id;

  const finish = (to: string) => {
    complete({
      name: name.trim(),
      goals,
      interests: interests.length ? interests : ['growth'],
      dailyMinutes: minutes ?? 10,
      readTime: time ?? 'evening',
    });
    nav(to, { replace: true });
  };

  const canGo: Record<Step, boolean> = {
    splash: true,
    hi: true,
    quick: true,
    topics: interests.length > 0,
    why: goals.length > 0,
    minutes: minutes !== null,
    time: time !== null,
    achieve: true,
    name: true,
    first: true,
  };

  const next = () => {
    if (!canGo[step]) return;
    if (step === 'first') return finish(`/read/${firstPick}`);
    setI((x) => Math.min(FLOW.length - 1, x + 1));
  };
  const back = () => setI((x) => Math.max(0, x - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !(e.target as HTMLElement).closest('button')) next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (already) return <Navigate to="/" replace />;

  if (step === 'splash') {
    return (
      <main className="onb onb-splash">
        <div className="splash-art">
          <div className="splash-books" aria-hidden>
            {['meditations', 'walden', 'the-prince'].map((id, k) => {
              const s = SUMMARIES.find((x) => x.id === id)!;
              return (
                <div key={id} className={`splash-book b${k}`}>
                  <Cover id={s.id} title={s.title} author={s.author} size="sm" />
                </div>
              );
            })}
          </div>
          <Mascot mood="wave" size={150} className="bob" />
        </div>
        <h1 className="wordmark">bookly</h1>
        <p className="splash-tag">The fun, free way to learn the big ideas from great books.</p>
        <div className="splash-actions">
          <button className="btn primary big block" onClick={next}>
            Get started
          </button>
          <button className="btn big block" onClick={() => finish('/')}>
            I’ll just look around
          </button>
        </div>
      </main>
    );
  }

  const progress = i / (FLOW.length - 1);
  const hours = (m: number) => {
    const h = (m * 30) / 60;
    return `${Number.isInteger(h) ? h : h.toFixed(1)} hours`;
  };

  let body: React.ReactNode;
  let mood: Mood = 'happy';
  switch (step) {
    case 'hi':
      body = (
        <div className="onb-center">
          <Speech mood="wave" size={150} big>
            Hi there! I’m Pip.
          </Speech>
        </div>
      );
      break;
    case 'quick':
      body = (
        <div className="onb-center">
          <Speech mood="cheer" size={150} big>
            Just a few quick questions before your first book!
          </Speech>
        </div>
      );
      break;
    case 'topics':
      body = (
        <>
          <Speech mood="think">What would you like to learn about?</Speech>
          <div className="opt-grid">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={`opt ${interests.includes(c.id) ? 'on' : ''}`} aria-pressed={interests.includes(c.id)} onClick={() => setInterests(toggle(interests, c.id))}>
                <span className="opt-emoji">{TOPIC_EMOJI[c.id]}</span>
                <span className="opt-label">{c.label}</span>
              </button>
            ))}
          </div>
          <p className="onb-hint">Pick as many as you like.</p>
        </>
      );
      break;
    case 'why':
      body = (
        <>
          <Speech>Why do you want to read more?</Speech>
          <div className="opt-list">
            {GOALS.map((g) => (
              <button
                key={g.id}
                className={`opt opt-row ${goals.includes(g.id) ? 'on' : ''}`}
                aria-pressed={goals.includes(g.id)}
                onClick={() => {
                  setGoals(toggle(goals, g.id));
                  if (!goals.includes(g.id) && !interests.includes(g.cat)) setInterests([...interests, g.cat]);
                }}
              >
                <span className="opt-emoji">{g.emoji}</span>
                <span className="opt-label">{g.label}</span>
              </button>
            ))}
          </div>
        </>
      );
      break;
    case 'minutes':
      mood = minutes && minutes >= 15 ? 'cheer' : 'happy';
      body = (
        <>
          <Speech mood={mood}>{minutes ? `${minutes} minutes a day adds up to ${hours(minutes)} of reading a month!` : 'What’s your daily reading goal?'}</Speech>
          <div className="opt-list">
            {MINUTES.map((o) => (
              <button key={o.m} className={`opt opt-row split ${minutes === o.m ? 'on' : ''}`} aria-pressed={minutes === o.m} onClick={() => setMinutes(o.m)}>
                <span className="opt-label">{o.m} min / day</span>
                <span className="opt-side">{o.label}</span>
              </button>
            ))}
          </div>
        </>
      );
      break;
    case 'time':
      body = (
        <>
          <Speech>When will you read? Tying it to a routine makes it stick.</Speech>
          <div className="opt-list">
            {TIMES.map((t) => (
              <button key={t.id} className={`opt opt-row ${time === t.id ? 'on' : ''}`} aria-pressed={time === t.id} onClick={() => setTime(t.id)}>
                <span className="opt-emoji">{t.emoji}</span>
                <span className="opt-label">{t.label}</span>
              </button>
            ))}
          </div>
        </>
      );
      break;
    case 'achieve':
      body = (
        <>
          <Speech mood="cheer">Here’s what you can achieve!</Speech>
          <ul className="achieve">
            <li>
              <span className="ach-ico c-blue">📚</span>
              <span>
                <b>Learn the big ideas</b>
                <span>{hours(minutes ?? 10)} a month with books people still quote</span>
              </span>
            </li>
            <li>
              <span className="ach-ico c-purple">🧠</span>
              <span>
                <b>Actually remember them</b>
                <span>Review cards bring each idea back just before you’d forget it</span>
              </span>
            </li>
            <li>
              <span className="ach-ico c-orange">🔥</span>
              <span>
                <b>Build a daily habit</b>
                <span>{minutes ?? 10} minutes a day keeps your streak going</span>
              </span>
            </li>
          </ul>
        </>
      );
      break;
    case 'name':
      body = (
        <>
          <Speech>What should I call you?</Speech>
          <input className="onb-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name (optional)" maxLength={24} autoFocus />
        </>
      );
      break;
    case 'first':
      body = (
        <>
          <Speech mood="cheer">{name.trim() ? `Let’s go, ${name.trim()}! ` : 'Let’s go! '}Pick your first book.</Speech>
          <div className="opt-list">
            {picks.map((s) => (
              <button key={s.id} className={`opt opt-row book-opt ${firstPick === s.id ? 'on' : ''}`} aria-pressed={firstPick === s.id} onClick={() => setFirst(s.id)}>
                <Cover id={s.id} title={s.title} author={s.author} size="xs" />
                <span className="book-opt-text">
                  <b>{s.title}</b>
                  <span>
                    {s.author} · {minutesFor(s)} min
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      );
      break;
  }

  const ctaLabel = step === 'first' ? 'Start reading' : step === 'name' && !name.trim() ? 'Skip' : 'Continue';

  return (
    <main className="onb">
      <header className="onb-top">
        <button className="icon-btn plain" onClick={back} aria-label="Back">
          <Icon name="left" size={26} />
        </button>
        <div className="xp-bar" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${progress * 100}%` }} />
        </div>
      </header>
      <section className="onb-body" key={step}>
        {body}
      </section>
      <footer className="onb-foot">
        {step === 'first' && (
          <button className="btn big" onClick={() => finish('/')}>
            Explore first
          </button>
        )}
        <button className="btn primary big" disabled={!canGo[step]} onClick={next}>
          {ctaLabel}
        </button>
      </footer>
    </main>
  );
}
