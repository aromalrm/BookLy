import { Link } from 'react-router-dom';
import { CATEGORIES, COLLECTIONS, SUMMARIES, dailyInsights, getSummary, minutesFor } from '../content';
import { BookCard, Row } from '../components/BookCard';
import { Cover } from '../components/Cover';
import { GoalRing } from '../components/GoalRing';
import { Icon } from '../components/Icon';
import { dayKey, greeting, streak } from '../lib/dates';
import { isDue } from '../lib/srs';
import { findSummary, useStore } from '../lib/store';

export function Home() {
  const { profile, reading, secondsByDay, insightsSeen, cards } = useStore();
  const today = dayKey();
  const secs = secondsByDay[today] ?? 0;
  const goal = profile.dailyMinutes * 60;
  const st = streak(secondsByDay);
  const insights = dailyInsights(today, profile.interests);
  const seen = new Set(insightsSeen[today] ?? []);
  const due = Object.values(cards).filter((c) => isDue(c)).length;

  const inProgress = Object.entries(reading)
    .filter(([, r]) => !r.finished)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .map(([id, r]) => ({ s: findSummary(id), r }))
    .filter((x) => x.s);
  const current = inProgress[0];

  const forYou = SUMMARIES.filter((s) => profile.interests.includes(s.category) && !reading[s.id]?.finished);
  const rest = SUMMARIES.filter((s) => !forYou.includes(s));

  return (
    <main className="page home">
      <header className="home-head">
        <div>
          <p className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1>
            {greeting()}
            {profile.name ? `, ${profile.name}` : ''}
          </h1>
        </div>
        <Link to="/profile" className="today-widget card" aria-label="Today's progress">
          <GoalRing value={secs / goal} size={56} stroke={6}>
            <b className="small">{Math.min(99, Math.floor(secs / 60))}</b>
          </GoalRing>
          <div>
            <span className="muted small">Today</span>
            <b>
              {Math.floor(secs / 60)}/{profile.dailyMinutes} min
            </b>
          </div>
          <div className="streak-chip">
            <Icon name="flame" size={18} fill className={st ? 'flame-on' : 'flame-off'} />
            <b>{st}</b>
          </div>
        </Link>
      </header>

      <section className="stories" aria-label="Daily insights">
        <div className="row-head">
          <h2>Daily insights</h2>
          <span className="muted small">
            {seen.size}/{insights.length} viewed
          </span>
        </div>
        <div className="story-strip">
          {insights.map((ins, i) => {
            const s = getSummary(ins.summaryId)!;
            return (
              <Link key={ins.id} to={`/insights?i=${i}`} className={`story-bubble ${seen.has(ins.id) ? 'seen' : ''}`}>
                <span className="story-ring">
                  <Cover id={s.id} title={s.title} author="" size="sm" />
                </span>
                <span className="story-label">{ins.title}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {current?.s && (
        <section className="continue card glow">
          <Cover id={current.s.id} title={current.s.title} author={current.s.author} size="sm" ai={current.s.source === 'ai'} />
          <div className="continue-info">
            <span className="eyebrow">Continue reading</span>
            <b>{current.s.title}</b>
            <span className="muted small">
              Key idea {current.r.idea + 1} of {current.s.ideas.length} · {current.s.ideas[current.r.idea]?.title}
            </span>
            <span className="mini-progress">
              <i style={{ width: `${((current.r.idea + 1) / current.s.ideas.length) * 100}%` }} />
            </span>
          </div>
          <Link className="btn primary" to={`/read/${current.s.id}`}>
            <Icon name="play" size={16} fill /> Resume
          </Link>
        </section>
      )}

      {due > 0 && (
        <Link to="/cards" className="review-cta card">
          <span className="review-icon">
            <Icon name="cards" />
          </span>
          <span>
            <b>
              {due} card{due === 1 ? '' : 's'} ready to review
            </b>
            <span className="muted small">A 2-minute review locks ideas into long-term memory</span>
          </span>
          <Icon name="right" />
        </Link>
      )}

      {forYou.length > 0 && (
        <Row title="Picked for you" sub="Based on your interests">
          {forYou.map((s) => (
            <BookCard key={s.id} s={s} />
          ))}
        </Row>
      )}

      <section className="row">
        <div className="row-head">
          <h2>Browse topics</h2>
        </div>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/explore?cat=${c.id}`} className="chip">
              {c.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="row">
        <div className="row-head">
          <h2>Collections</h2>
        </div>
        <div className="collections">
          {COLLECTIONS.map((c) => {
            const books = c.ids.map((id) => getSummary(id)!).filter(Boolean);
            const mins = books.reduce((a, b) => a + minutesFor(b), 0);
            return (
              <Link key={c.id} to={`/explore?collection=${c.id}`} className="collection card">
                <div className="collection-covers" aria-hidden>
                  {books.slice(0, 3).map((b) => (
                    <Cover key={b.id} id={b.id} title={b.title} author="" size="sm" />
                  ))}
                </div>
                <b>{c.title}</b>
                <span className="muted small">
                  {c.blurb} · {books.length} books · {mins} min
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <Row title="More to discover">
        {rest.map((s) => (
          <BookCard key={s.id} s={s} />
        ))}
      </Row>
    </main>
  );
}
