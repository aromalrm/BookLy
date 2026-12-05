import { useState } from 'react';
import { useLibrary, type Prefs, type ReaderFont, type ReaderTheme } from '../../lib/store';
import { useWindows } from '../../lib/windows';

const THEMES: { id: ReaderTheme; label: string; bg: string; fg: string }[] = [
  { id: 'paper', label: 'Paper', bg: '#fbfaf4', fg: '#1b1b1b' },
  { id: 'sepia', label: 'Sepia', bg: '#f3e6c8', fg: '#4a3520' },
  { id: 'crt', label: 'Green Screen', bg: '#031a07', fg: '#3dff6e' },
  { id: 'amber', label: 'Amber Terminal', bg: '#160c00', fg: '#ffb000' },
];

const FONTS: { id: ReaderFont; label: string; css: string }[] = [
  { id: 'serif', label: 'Baskerville (book)', css: 'var(--serif)' },
  { id: 'typewriter', label: 'Courier (typewriter)', css: 'var(--type)' },
  { id: 'pixel', label: 'VT323 (pixel)', css: 'var(--pixel)' },
];

export function DisplayProps({ winId }: { winId: string }) {
  const prefs = useLibrary((s) => s.prefs);
  const setPrefs = useLibrary((s) => s.setPrefs);
  const close = useWindows((s) => s.close);
  const [draft, setDraft] = useState<Prefs>(prefs);
  const [tab, setTab] = useState<'appearance' | 'goals'>('appearance');
  const theme = THEMES.find((t) => t.id === draft.theme)!;
  const font = FONTS.find((f) => f.id === draft.font)!;
  const set = (p: Partial<Prefs>) => setDraft((d) => ({ ...d, ...p }));

  return (
    <div className="window-body pad">
      <div className="tabs">
        <button className={`tab ${tab === 'appearance' ? 'on' : ''}`} onClick={() => setTab('appearance')}>
          Appearance
        </button>
        <button className={`tab ${tab === 'goals' ? 'on' : ''}`} onClick={() => setTab('goals')}>
          Goals &amp; Effects
        </button>
      </div>
      <div className="tab-panel">
        {tab === 'appearance' ? (
          <>
            {/* Little CRT monitor preview, like the 95 control panel */}
            <div style={{ display: 'grid', placeItems: 'center', marginBottom: 8 }}>
              <div className="raised" style={{ padding: 8, paddingBottom: 14, width: 210 }}>
                <div
                  className="sunken"
                  style={{
                    background: theme.bg,
                    color: theme.fg,
                    fontFamily: font.css,
                    fontSize: Math.max(10, draft.fontSize * 0.6),
                    lineHeight: draft.lineHeight,
                    padding: `8px ${Math.max(4, draft.margin / 4)}px`,
                    height: 100,
                    overflow: 'hidden',
                    textShadow: draft.theme === 'crt' || draft.theme === 'amber' ? '0 0 4px currentColor' : undefined,
                  }}
                >
                  It was the best of times, it was the worst of times, it was the age of wisdom…
                </div>
              </div>
            </div>
            <div className="dialog-row">
              <label htmlFor="dp-theme">Color scheme:</label>
              <select id="dp-theme" value={draft.theme} onChange={(e) => set({ theme: e.target.value as ReaderTheme })} style={{ flex: 1 }}>
                {THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="dialog-row">
              <label htmlFor="dp-font">Font:</label>
              <select id="dp-font" value={draft.font} onChange={(e) => set({ font: e.target.value as ReaderFont })} style={{ flex: 1 }}>
                {FONTS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="dialog-row">
              <label htmlFor="dp-size">Size: {draft.fontSize}px</label>
              <input id="dp-size" type="range" min={12} max={32} value={draft.fontSize} onChange={(e) => set({ fontSize: +e.target.value })} style={{ flex: 1 }} />
            </div>
            <div className="dialog-row">
              <label htmlFor="dp-lh">Spacing: {draft.lineHeight.toFixed(1)}</label>
              <input id="dp-lh" type="range" min={1.2} max={2.2} step={0.1} value={draft.lineHeight} onChange={(e) => set({ lineHeight: +e.target.value })} style={{ flex: 1 }} />
            </div>
            <div className="dialog-row">
              <label htmlFor="dp-m">Margins: {draft.margin}px</label>
              <input id="dp-m" type="range" min={8} max={120} step={4} value={draft.margin} onChange={(e) => set({ margin: +e.target.value })} style={{ flex: 1 }} />
            </div>
          </>
        ) : (
          <>
            <fieldset className="group">
              <legend>Daily reading goal</legend>
              <div className="dialog-row">
                <label htmlFor="dp-goal">Pages per day:</label>
                <input
                  id="dp-goal"
                  type="text"
                  inputMode="numeric"
                  value={draft.dailyGoal}
                  onChange={(e) => set({ dailyGoal: Math.max(1, Math.min(500, Number(e.target.value.replace(/\D/g, '')) || 1)) })}
                  style={{ width: 70 }}
                />
              </div>
            </fieldset>
            <fieldset className="group">
              <legend>Effects</legend>
              <div className="dialog-row">
                <input id="dp-scan" type="checkbox" checked={draft.scanlines} onChange={(e) => set({ scanlines: e.target.checked })} />
                <label htmlFor="dp-scan">CRT scanlines over the whole desktop</label>
              </div>
              <div className="dialog-row">
                <input id="dp-snd" type="checkbox" checked={draft.sounds} onChange={(e) => set({ sounds: e.target.checked })} />
                <label htmlFor="dp-snd">Clicky 8-bit sounds</label>
              </div>
            </fieldset>
          </>
        )}
      </div>
      <div className="dialog-actions">
        <button
          className="btn default"
          onClick={() => {
            setPrefs(draft);
            close(winId);
          }}
        >
          OK
        </button>
        <button className="btn" onClick={() => close(winId)}>
          Cancel
        </button>
        <button className="btn" onClick={() => setPrefs(draft)}>
          Apply
        </button>
      </div>
    </div>
  );
}
