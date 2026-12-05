import { authorName, shortTitle } from '../lib/gutendex';
import {
  FIT_UNLOCKS,
  stampCount,
  streak,
  todayKey,
  useLibrary,
  type PetColor,
  type PetFit,
  type Shelf,
} from '../lib/store';
import { href } from '../lib/router';
import { useUi } from '../lib/ui';
import { BookGrid } from '../components/BookGrid';
import { Pet } from '../components/Pet';

const TABS: { id: Shelf | 'notes'; label: string }[] = [
  { id: 'reading', label: '📖 reading' },
  { id: 'tbr', label: '🔖 tbr' },
  { id: 'finished', label: '✓ finished' },
  { id: 'notes', label: '✍️ annotations' },
];

const COLORS: { id: PetColor; swatch: string; label: string }[] = [
  { id: 'ginger', swatch: '#F2A65A', label: 'ginger' },
  { id: 'black', swatch: '#3A3238', label: 'void' },
  { id: 'grey', swatch: '#B9B4C6', label: 'grey' },
  { id: 'cream', swatch: '#FFF3E3', label: 'cream' },
  { id: 'calico', swatch: 'conic-gradient(#E9954E 0 33%, #3A3238 0 50%, #FFF6EC 0)', label: 'calico' },
];

const FITS: { id: PetFit; label: string }[] = [
  { id: 'none', label: 'no fit' },
  { id: 'bow', label: '🎀 bow' },
  { id: 'headphones', label: '🎧 headphones' },
  { id: 'beanie', label: '🧢 beanie' },
  { id: 'flowers', label: '🌸 flower crown' },
];

export function Corner({ tab = 'reading' }: { tab?: string }) {
  const { name, setName, books, shelves, highlights, pagesByDay, prefs, setPrefs, pet, setPet, drinksFinished } = useLibrary();
  const toast = useUi((s) => s.toast);
  const stamps = stampCount(pagesByDay, prefs.dailyGoal);
  const onCard = stamps % 10;
  const fullCards = Math.floor(stamps / 10);

  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = todayKey(d);
    return { k, label: d.toLocaleDateString(undefined, { weekday: 'narrow' }), pages: pagesByDay[k] ?? 0 };
  });
  const max = Math.max(prefs.dailyGoal, ...days.map((d) => d.pages));
  const total = Object.values(pagesByDay).reduce((a, b) => a + b, 0);
  const shelfBooks = (s: Shelf) =>
    Object.keys(shelves)
      .map(Number)
      .filter((id) => shelves[id] === s && books[id])
      .map((id) => books[id]);

  const notesText = () =>
    highlights
      .map((h) => {
        const b = books[h.bookId];
        return `"${h.text}"\n— ${b ? `${shortTitle(b.title)}, ${authorName(b)}` : `#${h.bookId}`}${h.note ? `\nnote: ${h.note}` : ''}`;
      })
      .join('\n\n');

  return (
    <main className="page corner">
      <section className="profile card">
        <div className="profile-pet">
          <Pet color={pet.color} fit={pet.fit} mode="sit" size={130} />
        </div>
        <div className="profile-info">
          <p className="eyebrow">my corner</p>
          <input className="name-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="your name here ✎" maxLength={24} aria-label="Your name" />
          <p className="muted">
            reading with <b>{pet.name}</b> · {total} pages turned · {drinksFinished} drinks finished
          </p>
          <div className="stat-row">
            <div>
              <b>🔥 {streak(pagesByDay)}</b>
              <span>day streak</span>
            </div>
            <div>
              <b>📚 {shelfBooks('finished').length}</b>
              <span>finished</span>
            </div>
            <div>
              <b>✍️ {highlights.length}</b>
              <span>highlights</span>
            </div>
          </div>
        </div>
      </section>

      <section className="two-col">
        <div className="card loyalty">
          <div className="loyalty-head">
            <div>
              <p className="eyebrow">loyalty card</p>
              <h3>bookly café reading club</h3>
            </div>
            {fullCards > 0 && <span className="tag">×{fullCards} full cards</span>}
          </div>
          <div className="stamps">
            {[...Array(10)].map((_, i) => (
              <span key={i} className={`stamp ${i < onCard ? 'on' : ''}`}>
                {i < onCard ? '☕' : i + 1}
              </span>
            ))}
          </div>
          <p className="muted small">
            hit your daily goal of{' '}
            <select value={prefs.dailyGoal} onChange={(e) => setPrefs({ dailyGoal: +e.target.value })} aria-label="Daily page goal">
              {[5, 10, 15, 20, 30, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>{' '}
            pages = 1 stamp. stamps unlock fits for {pet.name}.
          </p>
        </div>

        <div className="card week">
          <p className="eyebrow">this week</p>
          <div className="chart" role="img" aria-label="Pages read per day this week">
            {days.map((d, i) => (
              <div key={d.k} className="col">
                <span className="n">{d.pages || ''}</span>
                <div className={`b ${i === 6 ? 'today' : ''} ${d.pages >= prefs.dailyGoal ? 'hit' : ''}`} style={{ height: `${Math.max(4, (d.pages / max) * 100)}%` }} />
                <span className="d">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card pet-card">
        <div className="section-head">
          <h2>dress up {pet.name}</h2>
          <label className="check">
            <input type="checkbox" checked={pet.visible} onChange={(e) => setPet({ visible: e.target.checked })} />
            show {pet.name} around the café
          </label>
        </div>
        <div className="pet-row">
          <div className="pet-preview">
            <Pet color={pet.color} fit={pet.fit} mode="happy" size={160} />
          </div>
          <div className="pet-controls">
            <label className="field">
              <span>name</span>
              <input value={pet.name} onChange={(e) => setPet({ name: e.target.value || 'Mochi' })} maxLength={16} />
            </label>
            <div className="field">
              <span>coat</span>
              <div className="swatches">
                {COLORS.map((c) => (
                  <button key={c.id} className={`swatch ${pet.color === c.id ? 'on' : ''}`} style={{ background: c.swatch }} onClick={() => setPet({ color: c.id })} title={c.label} aria-label={c.label} />
                ))}
              </div>
            </div>
            <div className="field">
              <span>fit</span>
              <div className="chips">
                {FITS.map((f) => {
                  const need = FIT_UNLOCKS[f.id];
                  const locked = stamps < need;
                  return (
                    <button
                      key={f.id}
                      className={`chip ${pet.fit === f.id ? 'on' : ''} ${locked ? 'locked' : ''}`}
                      onClick={() => (locked ? toast(`collect ${need - stamps} more stamp(s) to unlock`, '🔒') : setPet({ fit: f.id }))}
                    >
                      {locked ? `🔒 ${need}` : ''} {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="chips tabs">
          {TABS.map((t) => (
            <a key={t.id} className={`chip ${tab === t.id ? 'on' : ''}`} href={href({ page: 'corner', tab: t.id })}>
              {t.label}
            </a>
          ))}
        </div>
        {tab === 'notes' ? (
          highlights.length === 0 ? (
            <div className="empty-state">
              <span className="big-emoji">🖍️</span>
              <p>no annotations yet. select any line while reading to highlight it or leave a note.</p>
            </div>
          ) : (
            <>
              <div className="notes">
                {[...highlights].reverse().map((h) => {
                  const b = books[h.bookId];
                  return (
                    <a key={h.id} className="note card" href={href({ page: 'read', id: h.bookId })}>
                      <blockquote>“{h.text.length > 280 ? h.text.slice(0, 280) + '…' : h.text}”</blockquote>
                      {h.note && <p className="note-text">✎ {h.note}</p>}
                      <p className="muted small">{b ? `${shortTitle(b.title)} · ${authorName(b)}` : ''}</p>
                    </a>
                  );
                })}
              </div>
              <div className="center">
                <button
                  className="btn"
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(new Blob([notesText()], { type: 'text/plain' }));
                    a.download = 'bookly-annotations.txt';
                    a.click();
                  }}
                >
                  download as .txt
                </button>
              </div>
            </>
          )
        ) : shelfBooks(tab as Shelf).length === 0 ? (
          <div className="empty-state">
            <span className="big-emoji">{tab === 'tbr' ? '🔖' : tab === 'finished' ? '🏆' : '☕'}</span>
            <p>
              {tab === 'tbr' ? 'your TBR pile is empty (for now).' : tab === 'finished' ? 'no finished books yet, you got this.' : 'nothing on the go.'}{' '}
              <a className="link" href={href({ page: 'shelves' })}>
                browse the shelves →
              </a>
            </p>
          </div>
        ) : (
          <BookGrid books={shelfBooks(tab as Shelf)} />
        )}
      </section>
    </main>
  );
}
