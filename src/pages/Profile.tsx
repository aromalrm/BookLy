import { CATEGORIES, type CategoryId } from '../content';
import { GoalRing } from '../components/GoalRing';
import { Icon } from '../components/Icon';
import { ACHIEVEMENTS } from '../lib/achievements';
import { addDays, bestStreak, dayKey, fmtMinutes, streak } from '../lib/dates';
import { useStore } from '../lib/store';
import { toast } from '../lib/ui';

const WEEKS = 16;

export function Profile() {
  const state = useStore();
  const { profile, secondsByDay, reading, highlights, cards, setProfile, reset } = state;
  const today = new Date();
  const total = Object.values(secondsByDay).reduce((a, b) => a + b, 0);
  const finished = Object.values(reading).filter((r) => r.finished).length;
  const goal = profile.dailyMinutes * 60;

  // Heatmap: WEEKS columns × 7 rows, ending this week.
  // Weeks run Monday to Sunday; the last column is the current week.
  const endOfWeek = addDays(today, 6 - ((today.getDay() + 6) % 7));
  const start = addDays(endOfWeek, -(WEEKS * 7 - 1));
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const d = addDays(start, i);
    const k = dayKey(d);
    const v = secondsByDay[k] ?? 0;
    const level = d > today ? -1 : v === 0 ? 0 : v < goal * 0.5 ? 1 : v < goal ? 2 : 3;
    return { k, level, v, d };
  });

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    return { k: dayKey(d), label: d.toLocaleDateString(undefined, { weekday: 'narrow' }), v: secondsByDay[dayKey(d)] ?? 0 };
  });
  const max = Math.max(goal, ...week.map((w) => w.v));

  const exportData = () => {
    const { profile, reading, saved, highlights, cards, secondsByDay } = useStore.getState();
    const blob = new Blob([JSON.stringify({ profile, reading, saved, highlights, cards, secondsByDay }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bookly-data.json';
    a.click();
  };

  const toggleInterest = (id: CategoryId) =>
    setProfile({ interests: profile.interests.includes(id) ? profile.interests.filter((x) => x !== id) : [...profile.interests, id] });

  return (
    <main className="page profile">
      <header className="page-head">
        <h1>{profile.name ? `${profile.name}’s progress` : 'Your progress'}</h1>
      </header>

      <section className="stat-grid">
        <div className="stat card">
          <Icon name="flame" fill className="flame-on" />
          <b>{streak(secondsByDay)}</b>
          <span>day streak</span>
          <span className="muted small">best {bestStreak(secondsByDay)}</span>
        </div>
        <div className="stat card">
          <Icon name="clock" />
          <b>{fmtMinutes(total)}</b>
          <span>learning time</span>
        </div>
        <div className="stat card">
          <Icon name="check" />
          <b>{finished}</b>
          <span>summaries finished</span>
        </div>
        <div className="stat card">
          <Icon name="cards" />
          <b>{Object.keys(cards).length}</b>
          <span>cards · {highlights.length} highlights</span>
        </div>
      </section>

      <section className="two-col">
        <div className="card">
          <h2>Activity</h2>
          <div className="heatmap" role="img" aria-label={`Reading activity over the last ${WEEKS} weeks`}>
            {cells.map((c) => (
              <span key={c.k} className={`hm l${c.level}`} title={c.level >= 0 ? `${c.k}: ${Math.round(c.v / 60)} min` : ''} />
            ))}
          </div>
          <div className="legend muted small">
            Less <span className="hm l0" /> <span className="hm l1" /> <span className="hm l2" /> <span className="hm l3" /> Goal met
          </div>
        </div>
        <div className="card">
          <h2>This week</h2>
          <div className="bars" role="img" aria-label="Minutes read per day this week">
            {week.map((w, i) => (
              <div key={w.k} className="bar-col">
                <span className="n">{w.v >= 60 ? Math.round(w.v / 60) : ''}</span>
                <div className={`bar ${w.v >= goal ? 'hit' : ''} ${i === 6 ? 'today' : ''}`} style={{ height: `${Math.max(3, (w.v / max) * 100)}%` }} />
                <span className="d">{w.label}</span>
              </div>
            ))}
            <span className="goal-line" style={{ bottom: `calc(${(goal / max) * 100}% * 0.78 + 22px)` }} />
          </div>
        </div>
      </section>

      <section>
        <h2>Achievements</h2>
        <div className="achievements">
          {ACHIEVEMENTS.map((a) => {
            const p = a.progress(state);
            return (
              <div key={a.id} className={`achievement card ${p >= 1 ? 'unlocked' : ''}`}>
                <GoalRing value={p} size={58} stroke={5}>
                  <span className="ach-icon">{a.icon}</span>
                </GoalRing>
                <b>{a.title}</b>
                <span className="muted small">{a.desc}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card settings">
        <h2>Settings</h2>
        <label className="field">
          <span>Name</span>
          <input value={profile.name} onChange={(e) => setProfile({ name: e.target.value })} maxLength={24} placeholder="Your first name" />
        </label>
        <div className="field">
          <span>Daily goal</span>
          <div className="seg">
            {[5, 10, 15, 20, 30].map((m) => (
              <button key={m} className={profile.dailyMinutes === m ? 'on' : ''} onClick={() => setProfile({ dailyMinutes: m })}>
                {m} min
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>Interests</span>
          <div className="chips">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={`chip ${profile.interests.includes(c.id) ? 'on' : ''}`} aria-pressed={profile.interests.includes(c.id)} onClick={() => toggleInterest(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="row-actions">
          <button className="btn" onClick={exportData}>
            <Icon name="download" size={16} /> Export my data
          </button>
          <button
            className="btn ghost danger"
            onClick={() => {
              if (confirm('Reset all progress, highlights and cards on this device?')) {
                reset();
                toast('Everything was reset', '🧹');
              }
            }}
          >
            <Icon name="trash" size={16} /> Reset progress
          </button>
        </div>
        <p className="muted small">Your data is stored only in this browser.</p>
      </section>
    </main>
  );
}
