import { useLibrary, type ReaderFont, type ReaderTheme } from '../../lib/store';

const THEMES: { id: ReaderTheme; label: string; bg: string; fg: string }[] = [
  { id: 'latte', label: 'latte', bg: '#FFF9F0', fg: '#3B2418' },
  { id: 'matcha', label: 'matcha', bg: '#EEF4E6', fg: '#2F3B28' },
  { id: 'blush', label: 'blush', bg: '#FCEEF1', fg: '#4A2730' },
  { id: 'midnight', label: 'midnight', bg: '#1E1A24', fg: '#E9DFF0' },
];

const FONTS: { id: ReaderFont; label: string; css: string }[] = [
  { id: 'book', label: 'Literata', css: "'Literata', Georgia, serif" },
  { id: 'serif', label: 'Fraunces', css: "'Fraunces', Georgia, serif" },
  { id: 'sans', label: 'Nunito', css: "'Nunito', system-ui, sans-serif" },
];

export function ReaderSettings({ onClose }: { onClose: () => void }) {
  const prefs = useLibrary((s) => s.prefs);
  const setPrefs = useLibrary((s) => s.setPrefs);
  return (
    <>
      <div className="drawer-scrim clear" onClick={onClose} />
      <div className="settings-pop" role="dialog" aria-label="Reading settings">
        <p className="eyebrow">page</p>
        <div className="theme-row">
          {THEMES.map((t) => (
            <button
              key={t.id}
              className={`theme-swatch ${prefs.theme === t.id ? 'on' : ''}`}
              style={{ background: t.bg, color: t.fg }}
              onClick={() => setPrefs({ theme: t.id })}
            >
              Aa
              <small>{t.label}</small>
            </button>
          ))}
        </div>
        <p className="eyebrow">font</p>
        <div className="seg">
          {FONTS.map((f) => (
            <button key={f.id} className={prefs.font === f.id ? 'on' : ''} style={{ fontFamily: f.css }} onClick={() => setPrefs({ font: f.id })}>
              {f.label}
            </button>
          ))}
        </div>
        <label className="range-row">
          <span>size</span>
          <button onClick={() => setPrefs({ fontSize: Math.max(14, prefs.fontSize - 1) })} aria-label="Smaller text">
            A
          </button>
          <input type="range" min={14} max={28} value={prefs.fontSize} onChange={(e) => setPrefs({ fontSize: +e.target.value })} style={{ ['--v' as string]: `${((prefs.fontSize - 14) / 14) * 100}%` }} />
          <button className="big" onClick={() => setPrefs({ fontSize: Math.min(28, prefs.fontSize + 1) })} aria-label="Bigger text">
            A
          </button>
        </label>
        <label className="range-row">
          <span>spacing</span>
          <input type="range" min={1.3} max={2.1} step={0.1} value={prefs.lineHeight} onChange={(e) => setPrefs({ lineHeight: +e.target.value })} style={{ ['--v' as string]: `${((prefs.lineHeight - 1.3) / 0.8) * 100}%` }} />
        </label>
        <label className="range-row">
          <span>width</span>
          <input type="range" min={480} max={860} step={20} value={prefs.width} onChange={(e) => setPrefs({ width: +e.target.value })} style={{ ['--v' as string]: `${((prefs.width - 480) / 380) * 100}%` }} />
        </label>
      </div>
    </>
  );
}
