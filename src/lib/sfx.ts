import { useLibrary } from './store';
import { audioContext } from './ambience';

function blip(freq: number, ms: number, type: OscillatorType, gain: number, slideTo?: number, delay = 0) {
  if (!useLibrary.getState().prefs.sfx) return;
  const ctx = audioContext();
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + ms / 1000);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + ms / 1000 + 0.02);
}

/** Soft page rustle: a short burst of filtered noise. */
function rustle() {
  if (!useLibrary.getState().prefs.sfx) return;
  const ctx = audioContext();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * 0.18);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2400;
  f.Q.value = 0.6;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start();
}

export const sfx = {
  pop: () => blip(660, 90, 'sine', 0.06, 990),
  page: rustle,
  meow: () => {
    blip(700, 380, 'sine', 0.05, 520);
    blip(1050, 300, 'triangle', 0.015, 780);
  },
  purr: () => {
    for (let i = 0; i < 6; i++) blip(48, 90, 'sawtooth', 0.025, 44, i * 0.11);
  },
  /** Corgi: two short, rough barks. */
  bork: () => {
    blip(330, 110, 'square', 0.03, 220);
    blip(360, 120, 'square', 0.03, 240, 0.16);
  },
  /** Bunny: a tiny high squeak. */
  squeak: () => {
    blip(1500, 120, 'sine', 0.04, 2100);
    blip(1800, 90, 'sine', 0.025, 2400, 0.13);
  },
  /** Capybara: a low, content hum. */
  hum: () => {
    blip(150, 650, 'triangle', 0.05, 135);
    blip(225, 650, 'sine', 0.015, 200);
  },
  ding: () => {
    blip(1318, 600, 'sine', 0.05);
    blip(1760, 700, 'sine', 0.03, undefined, 0.12);
  },
};
