import { authorName, shortTitle } from '../lib/gutendex';
import {
  FIT_UNLOCKS,
  stampCount,
  streak,
  todayKey,
  useLibrary,
  type PetFit,
  type Species,
  type Shelf,
} from '../lib/store';
import { href } from '../lib/router';
import { useUi } from '../lib/ui';
import { BookGrid } from '../components/BookGrid';
import { Pet } from '../components/Pet';
import { SPECIES, speciesInfo } from '../lib/pets';

const TABS: { id: Shelf | 'notes'; label: string }[] = [
  { id: 'reading', label: '📖 reading' },
  { id: 'tbr', label: '🔖 tbr' },
  { id: 'finished', label: '✓ finished' },
  { id: 'notes', label: '✍️ annotations' },
];

const FITS: { id: PetFit; label: string }[] = [
  { id: 'none', label: 'no fit' },
  { id: 'bow', label: '🎀 bow' },
  { id: 'headphones', label: '🎧 headphones' },
  { id: 'beanie', label: '🧢 beanie' },
  { id: 'flowers', label: '🌸 flower crown' },
  { id: 'yuzu', label: '🍋 yuzu' },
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

  const info = speciesInfo(pet.species);
  const fits = FITS.filter((f) => f.id !== 'yuzu' || pet.species === 'capybara');

  const adopt = (species: Species) => {
    if (species === pet.species) return;
    const next = speciesInfo(species);
    setPet({
      species,
      coat: next.coats[0].id,
      // Keep a custom name; swap only the old species' default.
      name: pet.name === info.defaultName ? next.defaultName : pet.name,
      fit: pet.fit === 'yuzu' && species !== 'capybara' ? 'none' : pet.fit,
    });
  };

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
          <Pet species={pet.species} coat={pet.coat} fit={pet.fit} mode="sit" size={130} />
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
          <h2>adopt & dress up {pet.name}</h2>
          <label className="check">
            <input type="checkbox" checked={pet.visible} onChange={(e) => setPet({ visible: e.target.checked })} />
            show {pet.name} around the café
          </label>
        </div>
        <div className="adopt" role="radiogroup" aria-label="Choose your café pet">
          {SPECIES.map((sp) => (
            <button
              key={sp.id}
              role="radio"
              aria-checked={pet.species === sp.id}
              className={`adopt-card ${pet.species === sp.id ? 'on' : ''}`}
              onClick={() => adopt(sp.id)}
            >
              <Pet species={sp.id} coat={pet.species === sp.id ? pet.coat : sp.coats[0].id} fit="none" mode="sit" size={84} />
              <b>{sp.label}</b>
              <span>{sp.blurb}</span>
            </button>
          ))}
        </div>
        <div className="pet-row">
          <div className="pet-preview">
            <Pet species={pet.species} coat={pet.coat} fit={pet.fit} mode="happy" size={160} />
          </div>
          <div className="pet-controls">
            <label className="field">
              <span>name</span>
              <input value={pet.name} onChange={(e) => setPet({ name: e.target.value || info.defaultName })} maxLength={16} />
            </label>
            <div className="field">
              <span>coat</span>
              <div className="swatches">
                {info.coats.map((c) => (
                  <button key={c.id} className={`swatch ${pet.coat === c.id ? 'on' : ''}`} style={{ background: c.swatch }} onClick={() => setPet({ coat: c.id })} title={c.label} aria-label={c.label} />
                ))}
              </div>
            </div>
            <div className="field">
              <span>fit</span>
              <div className="chips">
                {fits.map((f) => {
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
