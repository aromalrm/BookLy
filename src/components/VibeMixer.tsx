import { useAmbience } from '../lib/ambience';
import { useLibrary, type Channel, type TimeOfDay } from '../lib/store';
import { useUi } from '../lib/ui';
import { Modal } from './Modal';

const CHANNELS: { id: Channel; label: string; emoji: string }[] = [
  { id: 'lofi', label: 'lo-fi beats', emoji: '🎧' },
  { id: 'rain', label: 'rain on the window', emoji: '🌧️' },
  { id: 'cafe', label: 'café chatter', emoji: '☕' },
  { id: 'crackle', label: 'vinyl crackle', emoji: '💿' },
];

const TIMES: { id: TimeOfDay | 'auto'; label: string }[] = [
  { id: 'auto', label: 'auto' },
  { id: 'morning', label: '🌅 morning' },
  { id: 'day', label: '☀️ afternoon' },
  { id: 'golden', label: '🌇 golden hour' },
  { id: 'night', label: '🌙 late night' },
];

export function VibeMixer() {
  const { playing, toggle } = useAmbience();
  const { volumes, setVolume, prefs, setPrefs } = useLibrary();
  const setMixerOpen = useUi((s) => s.setMixerOpen);

  return (
    <Modal onClose={() => setMixerOpen(false)} label="Vibe mixer" className="mixer-sheet">
      <p className="eyebrow">vibe check</p>
      <h2>set the mood</h2>
      <button className={`play ${playing ? 'on' : ''}`} onClick={toggle}>
        <span className="vinyl" aria-hidden />
        {playing ? 'pause the vibes' : 'play the vibes'}
      </button>
      <div className="sliders">
        {CHANNELS.map((c) => (
          <label key={c.id} className="slider">
            <span>
              {c.emoji} {c.label}
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volumes[c.id]}
              onChange={(e) => setVolume(c.id, +e.target.value)}
              style={{ ['--v' as string]: `${volumes[c.id] * 100}%` }}
            />
          </label>
        ))}
      </div>
      <h3 className="section-label">time of day</h3>
      <div className="chips">
        {TIMES.map((t) => (
          <button key={t.id} className={`chip ${prefs.timeOfDay === t.id ? 'on' : ''}`} onClick={() => setPrefs({ timeOfDay: t.id })}>
            {t.label}
          </button>
        ))}
      </div>
      <label className="check">
        <input type="checkbox" checked={prefs.sfx} onChange={(e) => setPrefs({ sfx: e.target.checked })} />
        page rustles, meows &amp; dings
      </label>
      <p className="muted small">all sounds are generated live in your browser, no audio files.</p>
    </Modal>
  );
}
