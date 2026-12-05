import { useCallback, useEffect, useRef, useState } from 'react';
import { useLibrary } from '../lib/store';
import { sfx } from '../lib/sfx';
import { Pet, type PetMode } from './Pet';

const LINES = [
  'meow',
  'purr~',
  'read to me?',
  'this chapter slaps',
  'no thoughts, just vibes',
  '*knocks cup off table*',
  'is it snack o’clock',
  'ok but who’s the main character',
  'one more chapter. bestie.',
  'mrrp?',
  'i’m in my reading era',
  '*sits on your book*',
];

const SPEED = 46; // px per second
const PET_W = 96;

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * The café cat roams the bottom of the screen: it walks, sits, stretches and naps.
 * Tap it for purrs, hearts and the occasional hot take.
 */
export function PetLayer({ sleepy = false, reserveRight = 0 }: { sleepy?: boolean; reserveRight?: number }) {
  const pet = useLibrary((s) => s.pet);
  const [x, setX] = useState(() => Math.max(20, window.innerWidth * 0.62));
  const [dir, setDir] = useState<1 | -1>(-1);
  const [mode, setMode] = useState<PetMode>('sit');
  const [dur, setDur] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const timer = useRef<number>(0);
  const xRef = useRef(x);
  xRef.current = x;

  const next = useCallback(() => {
    clearTimeout(timer.current);
    const r = Math.random();
    const napChance = sleepy ? 0.45 : 0.18;
    if (reduced()) {
      setMode(r < 0.5 ? 'sit' : 'sleep');
      timer.current = window.setTimeout(next, 12000);
      return;
    }
    if (r < napChance) {
      setDur(0);
      setMode('sleep');
      timer.current = window.setTimeout(next, 9000 + Math.random() * 14000);
    } else if (r < napChance + 0.22) {
      setDur(0);
      setMode('sit');
      timer.current = window.setTimeout(next, 2500 + Math.random() * 4000);
    } else if (r < napChance + 0.3) {
      setDur(0);
      setMode('stretch');
      timer.current = window.setTimeout(next, 1600);
    } else {
      // Leave room on the right (e.g. the reader's progress bar) on wide screens.
      const max = window.innerWidth - PET_W - 12 - (window.innerWidth > 900 ? reserveRight : 0);
      const target = Math.max(12, Math.min(max, xRef.current + (Math.random() - 0.5) * window.innerWidth * 0.9));
      const dist = Math.abs(target - xRef.current);
      if (dist < 40) {
        timer.current = window.setTimeout(next, 500);
        return;
      }
      const d = dist / SPEED;
      setDir(target > xRef.current ? 1 : -1);
      setMode('walk');
      setDur(d);
      setX(target);
      timer.current = window.setTimeout(next, d * 1000 + 100);
    }
  }, [sleepy, reserveRight]);

  useEffect(() => {
    timer.current = window.setTimeout(next, 1800);
    return () => clearTimeout(timer.current);
  }, [next]);

  // Keep the cat on screen when the window shrinks.
  useEffect(() => {
    const on = () => setX((v) => Math.min(v, window.innerWidth - PET_W - 12));
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  const pat = () => {
    clearTimeout(timer.current);
    // Freeze where it is right now, mid-walk included.
    const el = document.querySelector<HTMLElement>('.pet');
    if (el && mode === 'walk') {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      setDur(0);
      setX(m.m41);
    }
    const wasAsleep = mode === 'sleep';
    setMode('happy');
    setBubble(wasAsleep ? '*yawns* …hi' : LINES[Math.floor(Math.random() * LINES.length)]);
    setHearts((h) => [...h.slice(-4), Date.now()]);
    if (Math.random() < 0.5) sfx.meow();
    else sfx.purr();
    timer.current = window.setTimeout(() => {
      setBubble(null);
      next();
    }, 2600);
  };

  if (!pet.visible) return null;

  return (
    <div className="pet-track" aria-hidden={false}>
      <button
        className={`pet mode-${mode}`}
        style={{ transform: `translateX(${x}px)`, transitionDuration: `${dur}s` }}
        onClick={pat}
        aria-label={`Pet ${pet.name}`}
        title={`${pet.name} ♡`}
      >
        <span className="pet-flip" style={{ transform: `scaleX(${dir})` }}>
          <Pet color={pet.color} fit={pet.fit} mode={mode} />
        </span>
        {bubble && <span className="pet-bubble">{bubble}</span>}
        {hearts.map((h) => (
          <span key={h} className="heart" onAnimationEnd={() => setHearts((hs) => hs.filter((x) => x !== h))}>
            ♥
          </span>
        ))}
      </button>
    </div>
  );
}
