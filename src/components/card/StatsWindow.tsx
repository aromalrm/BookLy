import { streak, todayKey, useLibrary } from '../../lib/store';

export function StatsWindow() {
  const pagesByDay = useLibrary((s) => s.pagesByDay);
  const progress = useLibrary((s) => s.progress);
  const highlights = useLibrary((s) => s.highlights);
  const goal = useLibrary((s) => s.prefs.dailyGoal);

  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = todayKey(d);
    return { k, label: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2), pages: pagesByDay[k] ?? 0 };
  });
  const max = Math.max(goal, ...days.map((d) => d.pages));
  const total = Object.values(pagesByDay).reduce((a, b) => a + b, 0);
  const finished = Object.values(progress).filter((p) => p.finished).length;
  const today = days[6].pages;

  return (
    <div className="window-body pad">
      <div style={{ marginBottom: 6 }}>Pages turned, last 7 days (goal: {goal}/day)</div>
      <div className="chart" role="img" aria-label="Pages read per day for the last week">
        {days.map((d, i) => (
          <div key={d.k} className="col">
            <span>{d.pages || ''}</span>
            <div className={`bar ${i === 6 ? 'today' : ''}`} style={{ height: `${(d.pages / max) * 75}%` }} />
            <span>{d.label}</span>
          </div>
        ))}
      </div>
      <div className="stat-grid">
        <div>
          <b>{today}</b>today
        </div>
        <div>
          <b>{streak(pagesByDay)}</b>day streak
        </div>
        <div>
          <b>{finished}</b>finished
        </div>
        <div>
          <b>{highlights.length}</b>highlights
        </div>
      </div>
      <div style={{ marginTop: 8 }}>
        Lifetime pages turned: <b>{total.toLocaleString()}</b>
        {today >= goal ? ' · ★ Goal reached today!' : ` · ${goal - today} page(s) to today's goal`}
      </div>
    </div>
  );
}
