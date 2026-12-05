import type { Species } from './store';

export interface Coat {
  id: string;
  label: string;
  /** CSS background for the swatch button. */
  swatch: string;
  body: string;
  dark: string;
  /** Belly / blaze / snout colour. */
  light: string;
  eye: string;
  patch?: string;
  lop?: boolean;
}

export interface SpeciesInfo {
  id: Species;
  label: string;
  emoji: string;
  defaultName: string;
  blurb: string;
  /** Walking speed in px/s. */
  speed: number;
  napChance: number;
  hops: boolean;
  lines: string[];
  coats: Coat[];
}

const INK = '#3B2418';

export const SPECIES: SpeciesInfo[] = [
  {
    id: 'cat',
    label: 'cat',
    emoji: '🐈',
    defaultName: 'Mochi',
    blurb: 'judges your book choices',
    speed: 46,
    napChance: 0.18,
    hops: false,
    lines: ['meow', 'purr~', 'read to me?', 'this chapter slaps', '*knocks cup off table*', 'mrrp?', 'i’m in my reading era', '*sits on your book*'],
    coats: [
      { id: 'ginger', label: 'ginger', swatch: '#F2A65A', body: '#F2A65A', dark: '#D9823B', light: '#FCE6CC', eye: INK },
      { id: 'black', label: 'void', swatch: '#3A3238', body: '#3A3238', dark: '#262022', light: '#4E454C', eye: '#F6D98B' },
      { id: 'grey', label: 'grey', swatch: '#B9B4C6', body: '#B9B4C6', dark: '#9690A8', light: '#EFEBF5', eye: INK },
      { id: 'cream', label: 'cream', swatch: '#FFF3E3', body: '#FFF3E3', dark: '#EBD6BD', light: '#FFFFFF', eye: INK },
      { id: 'calico', label: 'calico', swatch: 'conic-gradient(#E9954E 0 33%, #3A3238 0 50%, #FFF6EC 0)', body: '#FFF6EC', dark: '#E6D3BF', light: '#FFFFFF', eye: INK, patch: '#E9954E' },
    ],
  },
  {
    id: 'corgi',
    label: 'corgi',
    emoji: '🐕',
    defaultName: 'Biscuit',
    blurb: 'stubby legs, big heart',
    speed: 70,
    napChance: 0.12,
    hops: false,
    lines: ['bork!', 'is that a snack', 'i heard “walk”', '*butt wiggle*', 'certified good boy', 'can i be in the book', 'zoomies brb', 'pet me pls'],
    coats: [
      { id: 'red', label: 'red & white', swatch: 'linear-gradient(135deg, #E39A4E 55%, #FFF6EC 0)', body: '#E39A4E', dark: '#C07834', light: '#FFF6EC', eye: INK },
      { id: 'tri', label: 'tri-colour', swatch: 'conic-gradient(#3A3238 0 50%, #C98A4B 0 75%, #FFF6EC 0)', body: '#3A3238', dark: '#262022', light: '#FFF6EC', eye: INK, patch: '#C98A4B' },
      { id: 'sable', label: 'sable', swatch: 'linear-gradient(135deg, #B07A4A 55%, #FFF6EC 0)', body: '#B07A4A', dark: '#7A4E2C', light: '#FFF6EC', eye: INK },
    ],
  },
  {
    id: 'bunny',
    label: 'bunny',
    emoji: '🐇',
    defaultName: 'Clover',
    blurb: 'hops between chapters',
    speed: 52,
    napChance: 0.2,
    hops: true,
    lines: ['*nose wiggle*', 'binky time!', 'got any carrots', 'soft & cozy', 'cottagecore approved', '*thumps approvingly*', 'one more page', 'hop hop'],
    coats: [
      { id: 'white', label: 'snow', swatch: '#FFFDF8', body: '#FFFDF8', dark: '#EEE4D8', light: '#FFFFFF', eye: INK },
      { id: 'brown', label: 'cocoa', swatch: '#B98B65', body: '#B98B65', dark: '#94694A', light: '#F3E2CF', eye: INK },
      { id: 'grey', label: 'dove', swatch: '#A9A6B3', body: '#A9A6B3', dark: '#86838F', light: '#EDEBF1', eye: INK },
      { id: 'lop', label: 'lop', swatch: 'linear-gradient(135deg, #E8C9A0 50%, #FFFDF8 0)', body: '#E8C9A0', dark: '#C9A57A', light: '#FFFDF8', eye: INK, lop: true },
    ],
  },
  {
    id: 'capybara',
    label: 'capybara',
    emoji: '🦫',
    defaultName: 'Yuzu',
    blurb: 'the chillest reader alive',
    speed: 24,
    napChance: 0.4,
    hops: false,
    lines: ['ok i pull up', 'unbothered. moisturized.', 'vibing', 'no thoughts', 'i am at peace', 'friends with everyone', '…', 'hot spring later?'],
    coats: [
      { id: 'classic', label: 'classic', swatch: '#A8784F', body: '#A8784F', dark: '#86593A', light: '#6E4A30', eye: INK },
      { id: 'cocoa', label: 'cocoa', swatch: '#7C5638', body: '#7C5638', dark: '#5E3F28', light: '#4A3020', eye: INK },
      { id: 'honey', label: 'honey', swatch: '#C9995F', body: '#C9995F', dark: '#A77A45', light: '#8A6238', eye: INK },
    ],
  },
];

export const speciesInfo = (s: Species) => SPECIES.find((x) => x.id === s) ?? SPECIES[0];

export function coatFor(s: Species, coat: string): Coat {
  const info = speciesInfo(s);
  return info.coats.find((c) => c.id === coat) ?? info.coats[0];
}
