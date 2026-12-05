import type { TimeOfDay } from '../lib/store';

/** The café window: the sky follows the clock, rain follows the rain slider. */
export function Scene({ time, rain }: { time: TimeOfDay; rain: boolean }) {
  return (
    <div className={`scene sky-${time}`} aria-hidden>
      <div className="fairy-lights">
        {[...Array(14)].map((_, i) => (
          <i key={i} style={{ animationDelay: `${(i % 5) * 0.4}s` }} />
        ))}
      </div>
      <div className="window">
        <div className="sky">
          {time === 'night' ? (
            <>
              <div className="moon" />
              {[...Array(18)].map((_, i) => (
                <i key={i} className="star" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%`, animationDelay: `${i * 0.3}s` }} />
              ))}
            </>
          ) : (
            <div className="sun" />
          )}
          <div className="cloud c1" />
          <div className="cloud c2" />
          <div className="city">
            {[38, 62, 48, 80, 55, 70, 42, 66, 50].map((h, i) => (
              <span key={i} style={{ height: `${h}%` }}>
                {time === 'night' && <b />}
              </span>
            ))}
          </div>
          {rain && (
            <div className="rain">
              {[...Array(40)].map((_, i) => (
                <i key={i} style={{ left: `${(i * 2.5) % 100}%`, animationDelay: `${(i * 0.137) % 1.2}s`, animationDuration: `${0.6 + ((i * 7) % 5) * 0.08}s` }} />
              ))}
            </div>
          )}
        </div>
        <div className="mullion v" />
        <div className="mullion h" />
      </div>
      <div className="sill">
        <span className="plant p1">🪴</span>
        <span className="plant p2">🌵</span>
        <span className="sill-books">
          <i style={{ background: '#E8826B' }} />
          <i style={{ background: '#A8C49A', height: 30 }} />
          <i style={{ background: '#7FA8D9', height: 34 }} />
          <i style={{ background: '#F6D98B', height: 26, transform: 'rotate(12deg)' }} />
        </span>
        <span className="candle">🕯️</span>
      </div>
      <div className="counter">
        <div className="chalk">
          <b>today ♡</b>
          <span>oat lattes</span>
          <span>& a good book</span>
        </div>
        <div className="counter-treats">
          <span className="cake-stand">🍰</span>
          <span>🥐</span>
          <span className="jar">🍪</span>
        </div>
      </div>
    </div>
  );
}
