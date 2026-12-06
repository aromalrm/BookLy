import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES, SUMMARIES, minutesFor, type CategoryId } from '../content';
import { Cover } from '../components/Cover';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Nav';
import { useStore, type ReadTime } from '../lib/store';

const GOALS = [
  { id: 'productive', label: 'Be more productive', emoji: '⚡' },
  { id: 'calm', label: 'Find more calm', emoji: '🌿' },
  { id: 'career', label: 'Grow my career', emoji: '📈' },
  { id: 'money', label: 'Get smarter with money', emoji: '💸' },
  { id: 'think', label: 'Think more clearly', emoji: '🧠' },
  { id: 'habits', label: 'Build better habits', emoji: '🔁' },
  { id: 'lead', label: 'Lead people better', emoji: '🧭' },
  { id: 'lives', label: 'Learn from great lives', emoji: '🌟' },
];

const GOAL_TO_CATEGORY: Record<string, CategoryId> = {
  productive: 'productivity',
  calm: 'mindfulness',
  career: 'leadership',
  money: 'money',
  think: 'philosophy',
  habits: 'growth',
  lead: 'leadership',
  lives: 'biography',
};

const MINUTES = [
  { m: 5, label: 'Casual', note: 'One key idea a day' },
  { m: 10, label: 'Regular', note: 'Most people pick this' },
  { m: 15, label: 'Serious', note: 'A full summary a day' },
  { m: 20, label: 'Intense', note: 'Summary plus review' },
];

const TIMES: { id: ReadTime; label: string; emoji: string }[] = [
  { id: 'morning', label: 'With my morning coffee', emoji: '☕' },
  { id: 'commute', label: 'On my commute', emoji: '🚇' },
  { id: 'lunch', label: 'During lunch', emoji: '🥪' },
  { id: 'evening', label: 'In the evening', emoji: '🌆' },
  { id: 'bedtime', label: 'Before bed', emoji: '🌙' },
];

const STEPS = 6;

export function Onboarding() {
  const nav = useNavigate();
  const complete = useStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<string[]>([]);
  const [interests, setInterests] = useState<CategoryId[]>([]);
  const [minutes, setMinutes] = useState(10);
  const [time, setTime] = useState<ReadTime>('evening');
  const [name, setName] = useState('');

  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const goNext = () => {
    if (step === 1) {
      // Pre-select interests implied by goals.
      const implied = [...new Set(goals.map((g) => GOAL_TO_CATEGORY[g]))];
      if (!interests.length) setInterests(implied);
    }
    setStep((s) => Math.min(STEPS - 1, s + 1));
  };

  const pick = SUMMARIES.find((s) => interests.includes(s.category)) ?? SUMMARIES[0];
  const perMonth = Math.round((minutes * 30) / 14);

  const finish = (to: string) => {
    complete({ name: name.trim(), goals, interests: interests.length ? interests : ['growth'], dailyMinutes: minutes, readTime: time });
    nav(to, { replace: true });
  };

  const canNext = step === 1 ? goals.length > 0 : step === 2 ? interests.length > 0 : true;

  return (
    <main className="onboarding">
      <div className="onb-top">
        {step > 0 ? (
          <button className="icon-btn" onClick={() => setStep(step - 1)} aria-label="Back">
            <Icon name="left" />
          </button>
        ) : (
          <span />
        )}
        {step > 0 && (
          <div className="onb-progress" aria-label={`Step ${step} of ${STEPS - 1}`}>
            <i style={{ width: `${(step / (STEPS - 1)) * 100}%` }} />
          </div>
        )}
        <span />
      </div>

      {step === 0 && (
        <section className="onb-step onb-hero">
          <Logo />
          <div className="hero-stack" aria-hidden>
            {['meditations', 'walden', 'art-of-war'].map((id, i) => {
              const s = SUMMARIES.find((x) => x.id === id)!;
              return (
                <div key={id} className={`hero-cover h${i}`}>
                  <Cover id={s.id} title={s.title} author={s.author} size="lg" />
                </div>
              );
            })}
          </div>
          <h1>
            Grow a little <span className="grad-text">every day</span>
          </h1>
          <p className="lead">The key ideas from great books, in about 15 minutes. Read or listen, then lock them in with smart review cards.</p>
          <button className="btn primary big" onClick={() => setStep(1)}>
            Get started
          </button>
          <p className="muted small">Free · no account needed · your progress stays on this device</p>
        </section>
      )}

      {step === 1 && (
        <section className="onb-step">
          <h1>What do you want to work on?</h1>
          <p className="lead">Pick as many as you like.</p>
          <div className="choice-grid">
            {GOALS.map((g) => (
              <button key={g.id} className={`choice ${goals.includes(g.id) ? 'on' : ''}`} aria-pressed={goals.includes(g.id)} onClick={() => setGoals(toggle(goals, g.id))}>
                <span className="choice-emoji">{g.emoji}</span>
                {g.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="onb-step">
          <h1>Which topics interest you?</h1>
          <p className="lead">We’ll use these to shape your feed and daily insights.</p>
          <div className="choice-grid">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={`choice tall ${interests.includes(c.id) ? 'on' : ''}`}
                aria-pressed={interests.includes(c.id)}
                onClick={() => setInterests(toggle(interests, c.id))}
              >
                <b>{c.label}</b>
                <span className="muted small">{c.blurb}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="onb-step">
          <h1>Set your daily goal</h1>
          <p className="lead">Small and steady wins. You can change it anytime.</p>
          <div className="choice-list">
            {MINUTES.map((o) => (
              <button key={o.m} className={`choice row-choice ${minutes === o.m ? 'on' : ''}`} aria-pressed={minutes === o.m} onClick={() => setMinutes(o.m)}>
                <b className="big-num">{o.m}</b>
                <span>
                  <b>min a day · {o.label}</b>
                  <span className="muted small">{o.note}</span>
                </span>
                {minutes === o.m && <Icon name="check" />}
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="onb-step">
          <h1>When will you read?</h1>
          <p className="lead">Tying a habit to an existing routine makes it stick.</p>
          <div className="choice-list">
            {TIMES.map((t) => (
              <button key={t.id} className={`choice row-choice ${time === t.id ? 'on' : ''}`} aria-pressed={time === t.id} onClick={() => setTime(t.id)}>
                <span className="choice-emoji">{t.emoji}</span>
                <b>{t.label}</b>
                {time === t.id && <Icon name="check" />}
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 5 && (
        <section className="onb-step">
          <h1>Your plan is ready</h1>
          <div className="plan card glow">
            <div className="plan-stats">
              <div>
                <b>{minutes} min</b>
                <span>every day</span>
              </div>
              <div>
                <b>~{perMonth}</b>
                <span>books a month</span>
              </div>
              <div>
                <b>{interests.length}</b>
                <span>topics</span>
              </div>
            </div>
            <label className="field">
              <span>What should we call you? (optional)</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" maxLength={24} />
            </label>
          </div>
          <div className="plan-pick">
            <Cover id={pick.id} title={pick.title} author={pick.author} size="sm" />
            <div>
              <span className="eyebrow">Start with</span>
              <b>{pick.title}</b>
              <span className="muted small">
                {minutesFor(pick)} min · {pick.hook}
              </span>
            </div>
          </div>
          <div className="onb-actions">
            <button className="btn primary big" onClick={() => finish(`/book/${pick.id}`)}>
              Start reading
            </button>
            <button className="btn ghost" onClick={() => finish('/')}>
              Explore first
            </button>
          </div>
        </section>
      )}

      {step > 0 && step < 5 && (
        <div className="onb-footer">
          <button className="btn primary big" disabled={!canNext} onClick={goNext}>
            Continue
          </button>
        </div>
      )}
    </main>
  );
}
