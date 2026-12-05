/**
 * A tiny generative "lo-fi café" engine built on Web Audio. No audio files:
 * lo-fi beats (jazzy chords, bass, dusty drums), rain, café murmur and vinyl crackle.
 */
import { create } from 'zustand';
import { useLibrary, type Channel } from './store';

let ctx: AudioContext | null = null;

export function audioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') ctx.resume().catch(() => undefined);
  return ctx;
}

const midi = (m: number) => 440 * 2 ** ((m - 69) / 12);

function noiseBuffer(c: AudioContext, seconds: number, kind: 'white' | 'pink' | 'brown') {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w;
    else if (kind === 'pink') {
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.95 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.05) * 1.6;
    } else {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    }
  }
  return buf;
}

// Fmaj7 → Em7 → Dm7 → Cmaj7: the eternal lo-fi progression.
const CHORDS = [
  [53, 57, 60, 64, 67],
  [52, 55, 59, 62, 67],
  [50, 53, 57, 60, 64],
  [48, 52, 55, 59, 62],
];
const BASS = [41, 40, 38, 36];
const BPM = 72;

class Engine {
  c: AudioContext;
  master: GainNode;
  bus: Record<Channel, GainNode>;
  timer = 0;
  step = 0;
  nextTime = 0;
  noise: AudioBuffer;
  musicFilter: BiquadFilterNode;
  wobble: OscillatorNode;
  wobbleGain: GainNode;

  constructor(c: AudioContext) {
    this.c = c;
    this.master = c.createGain();
    this.master.gain.value = 0;
    this.master.connect(c.destination);
    const mk = () => {
      const g = c.createGain();
      g.connect(this.master);
      return g;
    };
    this.bus = { lofi: mk(), rain: mk(), cafe: mk(), crackle: mk() };
    this.noise = noiseBuffer(c, 2, 'white');

    // Music goes through a warm low-pass, like it's playing from the next room.
    this.musicFilter = c.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 1900;
    this.musicFilter.connect(this.bus.lofi);
    // Tape wobble for the chords.
    this.wobble = c.createOscillator();
    this.wobble.frequency.value = 0.4;
    this.wobbleGain = c.createGain();
    this.wobbleGain.gain.value = 6; // cents
    this.wobble.connect(this.wobbleGain);
    this.wobble.start();

    this.buildRain();
    this.buildCafe();
    this.buildCrackle();
  }

  loop(buf: AudioBuffer, out: AudioNode) {
    const s = this.c.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.connect(out);
    s.start();
    return s;
  }

  buildRain() {
    const lp = this.c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1300;
    const hp = this.c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 180;
    const g = this.c.createGain();
    g.gain.value = 0.5;
    this.loop(noiseBuffer(this.c, 4, 'pink'), lp);
    lp.connect(hp).connect(g).connect(this.bus.rain);
    // Droplets on the window.
    const drip = () => {
      if (!this.c || this.c.state === 'closed') return;
      const t = this.c.currentTime;
      const o = this.c.createOscillator();
      const og = this.c.createGain();
      o.frequency.setValueAtTime(1800 + Math.random() * 2200, t);
      o.frequency.exponentialRampToValueAtTime(600, t + 0.05);
      og.gain.setValueAtTime(0.025 * Math.random(), t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(og).connect(this.bus.rain);
      o.start(t);
      o.stop(t + 0.07);
      setTimeout(drip, 40 + Math.random() * 260);
    };
    drip();
  }

  buildCafe() {
    // Murmur: band-passed brown noise with a slow swell, like a room full of conversations.
    const bp = this.c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 450;
    bp.Q.value = 0.8;
    const swell = this.c.createGain();
    swell.gain.value = 0.6;
    const lfo = this.c.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoGain = this.c.createGain();
    lfoGain.gain.value = 0.25;
    lfo.connect(lfoGain).connect(swell.gain);
    lfo.start();
    this.loop(noiseBuffer(this.c, 5, 'brown'), bp);
    bp.connect(swell).connect(this.bus.cafe);
    // Occasional cup clinks and spoon taps.
    const clink = () => {
      if (this.c.state === 'closed') return;
      const t = this.c.currentTime;
      const f = 2200 + Math.random() * 1800;
      [1, 2.76].forEach((ratio, i) => {
        const o = this.c.createOscillator();
        const g = this.c.createGain();
        o.frequency.value = f * ratio;
        g.gain.setValueAtTime(i ? 0.004 : 0.012, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g).connect(this.bus.cafe);
        o.start(t);
        o.stop(t + 0.55);
      });
      setTimeout(clink, 3000 + Math.random() * 7000);
    };
    setTimeout(clink, 2000);
  }

  buildCrackle() {
    const len = this.c.sampleRate * 3;
    const buf = this.c.createBuffer(1, len, this.c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const r = Math.random();
      d[i] = r < 0.0009 ? (Math.random() * 2 - 1) * 0.9 : r < 0.004 ? (Math.random() * 2 - 1) * 0.15 : 0;
    }
    const hp = this.c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 900;
    const hiss = this.c.createGain();
    hiss.gain.value = 0.015;
    this.loop(buf, hp);
    this.loop(noiseBuffer(this.c, 2, 'pink'), hiss);
    hp.connect(this.bus.crackle);
    hiss.connect(this.bus.crackle);
  }

  // ── Lo-fi beat scheduler ──
  note(freq: number, t: number, dur: number, gain: number, type: OscillatorType = 'triangle', wobble = true) {
    const o = this.c.createOscillator();
    const g = this.c.createGain();
    o.type = type;
    o.frequency.value = freq;
    if (wobble) this.wobbleGain.connect(o.detune);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.04);
    g.gain.exponentialRampToValueAtTime(gain * 0.4, t + dur * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.musicFilter);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  hit(t: number, kind: 'kick' | 'snare' | 'hat') {
    if (kind === 'kick') {
      const o = this.c.createOscillator();
      const g = this.c.createGain();
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g).connect(this.musicFilter);
      o.start(t);
      o.stop(t + 0.35);
      return;
    }
    const s = this.c.createBufferSource();
    s.buffer = this.noise;
    const f = this.c.createBiquadFilter();
    const g = this.c.createGain();
    if (kind === 'snare') {
      f.type = 'bandpass';
      f.frequency.value = 1800;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    } else {
      f.type = 'highpass';
      f.frequency.value = 7000;
      g.gain.setValueAtTime(0.03 + Math.random() * 0.015, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    }
    s.connect(f).connect(g).connect(this.bus.lofi);
    s.start(t, Math.random());
    s.stop(t + 0.25);
  }

  schedule = () => {
    const sixteenth = 60 / BPM / 4;
    while (this.nextTime < this.c.currentTime + 0.15) {
      const t = this.nextTime;
      const inBar = this.step % 16;
      const bar = Math.floor(this.step / 16) % CHORDS.length;
      // Lazy swing on the off-beats.
      const swing = inBar % 2 === 1 ? sixteenth * 0.18 : 0;
      if (inBar === 0) {
        const barLen = sixteenth * 16;
        CHORDS[bar].forEach((m, i) => this.note(midi(m), t + i * 0.012, barLen * 0.95, 0.035, i % 2 ? 'sine' : 'triangle'));
        this.note(midi(BASS[bar]), t, sixteenth * 6, 0.11, 'sine', false);
      }
      if (inBar === 10) this.note(midi(BASS[bar] + 7), t, sixteenth * 4, 0.07, 'sine', false);
      // A sparse little melody on top.
      if ((inBar === 6 || inBar === 12) && Math.random() < 0.45) {
        const chord = CHORDS[bar];
        this.note(midi(chord[2 + Math.floor(Math.random() * 3)] + 12), t + swing, sixteenth * 3, 0.03, 'sine');
      }
      if (inBar === 0 || inBar === 7 || inBar === 10) this.hit(t, 'kick');
      if (inBar === 4 || inBar === 12) this.hit(t + 0.01, 'snare');
      if (inBar % 2 === 0 || Math.random() < 0.2) this.hit(t + swing, 'hat');
      this.nextTime += sixteenth;
      this.step++;
    }
  };

  start() {
    this.nextTime = this.c.currentTime + 0.1;
    this.timer = window.setInterval(this.schedule, 40);
    this.master.gain.setTargetAtTime(0.9, this.c.currentTime, 0.6);
  }

  stop() {
    clearInterval(this.timer);
    this.master.gain.setTargetAtTime(0, this.c.currentTime, 0.25);
  }

  setVolume(ch: Channel, v: number) {
    this.bus[ch].gain.setTargetAtTime(v * v, this.c.currentTime, 0.1);
  }
}

let engine: Engine | null = null;

interface AmbienceState {
  playing: boolean;
  toggle: () => void;
  stop: () => void;
}

export const useAmbience = create<AmbienceState>()((set, get) => ({
  playing: false,
  toggle: () => {
    if (get().playing) {
      engine?.stop();
      set({ playing: false });
      return;
    }
    const c = audioContext();
    if (!c) return;
    engine ??= new Engine(c);
    const vols = useLibrary.getState().volumes;
    (Object.keys(vols) as Channel[]).forEach((k) => engine!.setVolume(k, vols[k]));
    engine.start();
    set({ playing: true });
  },
  stop: () => {
    engine?.stop();
    set({ playing: false });
  },
}));

// Keep the engine's mix in sync with the sliders.
useLibrary.subscribe((s, prev) => {
  if (!engine || s.volumes === prev.volumes) return;
  (Object.keys(s.volumes) as Channel[]).forEach((k) => engine!.setVolume(k, s.volumes[k]));
});
