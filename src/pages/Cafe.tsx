import { speciesInfo } from '../lib/pets';
import { useEffect, useState } from 'react';
import { authorName, searchBooks, shortTitle, STAFF_PICKS, VIBES, type Book } from '../lib/gutendex';
import { currentTimeOfDay, stampCount, streak, todayKey, useLibrary } from '../lib/store';
import { drinkById, foodById } from '../lib/menu';
import { href, go } from '../lib/router';
import { useAmbience } from '../lib/ambience';
import { useUi } from '../lib/ui';
import { Scene } from '../components/Scene';
import { Cover } from '../components/Cover';
import { Cup } from '../components/Cup';
import { BookGrid, SkeletonGrid } from '../components/BookGrid';

const GREETING = {
  morning: 'good morning',
  day: 'hey there',
  golden: 'golden hour hits different',
  night: 'late night reading club',
};

let picksCache: Book[] | null = null;

export function Cafe() {
  const { name, books, shelves, progress, order, prefs, volumes, pagesByDay } = useLibrary();
  const { setOrderOpen, openBook } = useUi();
  const [picks, setPicks] = useState<Book[] | null>(picksCache);
  const [error, setError] = useState(false);
  const time = currentTimeOfDay(prefs.timeOfDay);
  const playing = useAmbience((s) => s.playing);

  useEffect(() => {
    if (picksCache) return;
    searchBooks({ ids: STAFF_PICKS })
      .then((p) => {
        picksCache = [...p.results].sort((a, b) => STAFF_PICKS.indexOf(a.id) - STAFF_PICKS.indexOf(b.id));
        setPicks(picksCache);
      })
      .catch(() => setError(true));
  }, []);

  const current = Object.keys(shelves)
    .map(Number)
    .filter((id) => shelves[id] === 'reading' && books[id])
    .sort((a, b) => (progress[b]?.updatedAt ?? 0) - (progress[a]?.updatedAt ?? 0));
  const cur = current[0] !== undefined ? books[current[0]] : undefined;
  const today = pagesByDay[todayKey()] ?? 0;
  const goalPct = Math.min(100, Math.round((today / prefs.dailyGoal) * 100));
  const drink = order ? drinkById(order.drink) : null;
  const food = foodById(order?.food);

  return (
    <main className="page cafe">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            {GREETING[time]} {time === 'night' ? '🌙' : '✨'}
          </p>
          <h1>
            pull up a chair{name ? `, ${name}` : ''}.<br />
            <em>the books are free</em> and the coffee is virtual.
          </h1>
          <p className="lede">
            70,000+ classics, a cozy corner, a café pet with opinions. grab a drink, put on the vibes, read a chapter (or six).
          </p>
          <div className="hero-ctas">
            <a className="btn primary" href={href({ page: 'shelves' })}>
              browse the shelves
            </a>
            <button className="btn" onClick={() => setOrderOpen(true)}>
              {order ? 'change my order' : 'order a drink ☕'}
            </button>
          </div>
        </div>
        <Scene time={time} rain={playing && volumes.rain > 0.05} />
      </section>

      <section className="row-cards">
        {cur ? (
          <button className="card continue" onClick={() => go({ page: 'read', id: cur.id })}>
            <div className="continue-cover">
              <Cover book={cur} />
            </div>
            <div>
              <p className="eyebrow">currently reading</p>
              <h3>{shortTitle(cur.title)}</h3>
              <p className="muted">{authorName(cur)}</p>
              <div className="bar">
                <i style={{ width: `${Math.round((progress[cur.id]?.percent ?? 0) * 100)}%` }} />
              </div>
              <p className="small">
                {Math.round((progress[cur.id]?.percent ?? 0) * 100)}% · pick up where you left off →
              </p>
            </div>
          </button>
        ) : (
          <a className="card continue empty-card" href={href({ page: 'shelves' })}>
            <span className="big-emoji">📚</span>
            <div>
              <p className="eyebrow">nothing on the go</p>
              <h3>find your next obsession</h3>
              <p className="muted">pick a vibe below or browse the shelves</p>
            </div>
          </a>
        )}

        <button className="card order-card" onClick={() => setOrderOpen(true)}>
          {drink ? (
            <>
              <div className="order-visual">
                <Cup drink={drink.id} level={order!.level} size={70} />
                {food && <span className="order-food">{food.emoji}</span>}
              </div>
              <div>
                <p className="eyebrow">on your table</p>
                <h3>{drink.name}</h3>
                <p className="muted small">
                  {order!.level > 0 ? `${Math.round(order!.level * 100)}% left${food ? ` · + ${food.name}` : ''}` : 'all gone, refill?'}
                </p>
              </div>
            </>
          ) : (
            <>
              <span className="big-emoji">☕</span>
              <div>
                <p className="eyebrow">the counter is open</p>
                <h3>order something cozy</h3>
                <p className="muted small">lattes, matcha, boba, pastries</p>
              </div>
            </>
          )}
        </button>

        <a className="card goal-card" href={href({ page: 'corner' })}>
          <div className="ring" style={{ ['--p' as string]: `${goalPct}%` }}>
            <span>{today}</span>
          </div>
          <div>
            <p className="eyebrow">today’s pages</p>
            <h3>{goalPct >= 100 ? 'goal smashed 🎉' : `${prefs.dailyGoal - today} to go`}</h3>
            <p className="muted small">
              🔥 {streak(pagesByDay)} day streak · ☕ {stampCount(pagesByDay, prefs.dailyGoal)} stamps
            </p>
          </div>
        </a>
      </section>

      <section>
        <div className="section-head">
          <h2>find your vibe</h2>
        </div>
        <div className="chips big">
          {VIBES.map((v) => (
            <a key={v.id} className="chip" href={href({ page: 'shelves', vibe: v.id })}>
              <span>{v.emoji}</span> {v.label}
            </a>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>barista’s picks</h2>
          <a href={href({ page: 'shelves' })} className="link">
            see all →
          </a>
        </div>
        {picks ? (
          <BookGrid books={picks} />
        ) : error ? (
          <p className="muted">the shelves are being restocked, try again in a sec.</p>
        ) : (
          <SkeletonGrid n={6} />
        )}
      </section>

      <footer className="foot">
        books from <a href="https://www.gutenberg.org" target="_blank" rel="noreferrer">Project Gutenberg</a> · made with ☕ and
        a {speciesInfo(useLibrary.getState().pet.species).label} named {useLibrary.getState().pet.name}
        <button className="link" onClick={() => openBook(1342)}>
          · start with a classic
        </button>
      </footer>
    </main>
  );
}
