import { useLibrary } from './store';

let ctx: AudioContext | null = null;

function tone(freq: number, ms: number, type: OscillatorType = 'square', gain = 0.04) {
  if (!useLibrary.getState().prefs.sounds) return;
  try {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g).connect(ctx.destination);
    const t = ctx.currentTime;
    g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.start(t);
    o.stop(t + ms / 1000);
  } catch {
    /* audio not available */
  }
}

export const sfx = {
  click: () => tone(900, 30),
  open: () => {
    tone(520, 60, 'triangle', 0.06);
    setTimeout(() => tone(780, 80, 'triangle', 0.06), 60);
  },
  page: () => tone(220, 40, 'sawtooth', 0.02),
  stamp: () => tone(110, 120, 'square', 0.08),
  error: () => tone(160, 220, 'square', 0.06),
};
