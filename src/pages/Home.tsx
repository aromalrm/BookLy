import { Link } from 'react-router-dom';
import { CATEGORIES, COLLECTIONS, SUMMARIES, dailyInsights, getSummary, minutesFor } from '../content';
import { BookCard, Row } from '../components/BookCard';
import { Cover } from '../components/Cover';
import { GoalRing } from '../components/GoalRing';
import { Icon } from '../components/Icon';
import { Speech } from '../components/Mascot';
import { dayKey, greeting, streak } from '../lib/dates';
import { isDue } from '../lib/srs';
import { findSummary, useStore } from '../lib/store';
import { storyColor } from '../lib/covers';

export function Home() {
  const { profile, reading, secondsByDay, insightsSeen, cards } = useStore();
  const today = dayKey();
  const secs = secondsByDay[today] ?? 0;
  const goal = profile.dailyMinutes * 60;
  const mins = Math.floor(secs / 60);
  const st = streak(secondsByDay);
  const insights = dailyInsights(today, profile.interests);
  const seen = new Set(insightsSeen[today] ?? []);
  const due = Object.values(cards).filter((c) => isDue(c)).length;
  const goalMet = secs >= goal;

  const inProgress = Object.entries(reading)
    .filter(([, r]) => !r.finished)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .map(([id, r]) => ({ s: findSummary(id), r }))
    .filter((x) => x.s);
  const current = inProgress[0];

  const forYou = SUMMARIES.filter((s) => profile.interests.includes(s.category) && !reading[s.id]?.finished);
  const rest = SUMMARIES.filter((s) => !forYou.includes(s));
  const suggestion = current?.s ?? forYou[0] ?? SUMMARIES[0];

  const hello = `${greeting()}${profile.name ? `, ${profile.name}` : ''}!`;
  const line = goalMet
    ? 'Daily goal done. Your streak is safe 🎉'
    : st > 0
      ? `Keep your ${st}-day streak going: ${profile.dailyMinutes - mins} more minutes today.`
      : `Let’s read for ${profile.dailyMinutes} minutes today.`;

  return (
    <main className="page home">
      <div className="home-grid">
        <div className="home-main">
          <Speech mood={goalMet ? 'cheer' : 'wave'} size={84}>
            <b>{hello}</b> {line}
          </Speech>

          <section className="hero-book">
            <Link to={`/book/${suggestion.id}`} className="hero-cover">
              <Cover id={suggestion.id} title={suggestion.title} author={suggestion.author} size="md" ai={suggestion.source === 'ai'} />
            </Link>
            <div className="hero-info">
              <span className="tag">{current ? 'Continue reading' : 'Up next for you'}</span>
              <h2>{suggestion.title}</h2>
              <p className="muted">{suggestion.author}</p>
              {current ? (
                <>
                  <p className="small">
                    Key idea {current.r.idea + 1} of {suggestion.ideas.length} · {suggestion.ideas[current.r.idea]?.title}
                  </p>
                  <span className="bar">
                    <i style={{ width: `${((current.r.idea + 1) / suggestion.ideas.length) * 100}%` }} />
                  </span>
                </>
              ) : (
                <p className="small">{suggestion.hook}</p>
              )}
              <Link className="btn primary" to={`/read/${suggestion.id}`}>
                {current ? 'Continue' : `Start · ${minutesFor(suggestion)} min`}
              </Link>
            </div>
          </section>

          <section className="row" aria-label="Daily insights">
            <div className="row-head">
              <h2>Today’s insights</h2>
              <span className="muted small">
                {seen.size}/{insights.length} seen
              </span>
            </div>
            <div className="story-strip">
              {insights.map((ins, i) => {
                const s = getSummary(ins.summaryId)!;
                return (
                  <Link key={ins.id} to={`/insights?i=${i}`} className={`story-bubble ${seen.has(ins.id) ? 'seen' : ''}`}>
                    <span className="story-ring" style={{ ['--c' as string]: storyColor(s.id) }}>
                      <Cover id={s.id} title={s.title} author={s.author} size="xs" flat />
                    </span>
                    <span className="story-label">{ins.title}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          {forYou.length > 0 && (
            <Row title="Picked for you" sub="From the topics you chose">
              {forYou.map((s) => (
                <BookCard key={s.id} s={s} />
              ))}
            </Row>
          )}

          <section className="row">
            <div className="row-head">
              <h2>Collections</h2>
            </div>
            <div className="collections">
              {COLLECTIONS.map((c) => {
                const books = c.ids.map((id) => getSummary(id)!).filter(Boolean);
                const total = books.reduce((a, b) => a + minutesFor(b), 0);
                return (
                  <Link key={c.id} to={`/explore?collection=${c.id}`} className="collection card">
                    <div className="collection-covers" aria-hidden>
                      {books.slice(0, 3).map((b) => (
                        <Cover key={b.id} id={b.id} title={b.title} author={b.author} size="xs" />
                      ))}
                    </div>
                    <b>{c.title}</b>
                    <span className="muted small">
                      {books.length} books · {total} min
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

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

          <Row title="More to discover">
            {rest.map((s) => (
              <BookCard key={s.id} s={s} />
            ))}
          </Row>
        </div>

        <aside className="home-rail">
          <Link to="/profile" className="rail-card streak-card">
            <Icon name="flame" size={34} fill className={st ? 'flame-on' : 'flame-off'} />
            <div>
              <b className="big-num">{st}</b>
              <span>day streak</span>
            </div>
          </Link>

          <div className="rail-card">
            <div className="rail-head">
              <h3>Daily goal</h3>
              <Link to="/profile" className="link small">
                Edit
              </Link>
            </div>
            <div className="quest">
              <GoalRing value={secs / goal} size={56} stroke={7}>
                <Icon name="bolt" size={20} fill className={goalMet ? 'c-green' : 'c-yellow'} />
              </GoalRing>
              <div className="quest-text">
                <b>Read for {profile.dailyMinutes} minutes</b>
                <span className="bar yellow">
                  <i style={{ width: `${Math.min(100, (secs / goal) * 100)}%` }} />
                </span>
                <span className="muted small">
                  {Math.min(mins, profile.dailyMinutes)} / {profile.dailyMinutes} min
                </span>
              </div>
            </div>
          </div>

          <Link to="/cards" className="rail-card review-card">
            <span className="review-icon">
              <Icon name="cards" size={24} />
            </span>
            <span>
              <b>{due ? `${due} card${due === 1 ? '' : 's'} to review` : 'Review cards'}</b>
              <span className="muted small">{due ? 'Two minutes now saves the idea for good' : 'All caught up'}</span>
            </span>
            <Icon name="right" />
          </Link>

          <Link to="/insights" className="rail-card insight-card">
            <span className="review-icon c-bg-blue">
              <Icon name="sparkle" size={22} />
            </span>
            <span>
              <b>Daily insights</b>
              <span className="muted small">
                {seen.size >= insights.length ? 'All seen today' : `${insights.length - seen.size} new today`}
              </span>
            </span>
            <Icon name="right" />
          </Link>
        </aside>
      </div>
    </main>
  );
}
