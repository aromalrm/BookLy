/** Generated cover art: a deterministic gradient + motif per book. */
const PALETTES: [string, string, string][] = [
  ['#6D5BFF', '#FF6B8B', '#FFD3DD'],
  ['#0EA5A4', '#3B82F6', '#CFFAFE'],
  ['#F59E0B', '#EF4444', '#FEF3C7'],
  ['#8B5CF6', '#EC4899', '#F5D0FE'],
  ['#10B981', '#0EA5E9', '#D1FAE5'],
  ['#F97316', '#DB2777', '#FFE4E6'],
  ['#6366F1', '#22D3EE', '#E0E7FF'],
  ['#84CC16', '#14B8A6', '#ECFCCB'],
  ['#E11D48', '#7C3AED', '#FCE7F3'],
  ['#FBBF24', '#F472B6', '#FEF9C3'],
];

export type Motif = 'sun' | 'arcs' | 'stripes' | 'grid' | 'rings' | 'wave';
const MOTIFS: Motif[] = ['sun', 'arcs', 'stripes', 'grid', 'rings', 'wave'];

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function coverFor(id: string) {
  const h = hashStr(id);
  const [a, b, ink] = PALETTES[h % PALETTES.length];
  return { a, b, ink, motif: MOTIFS[(h >>> 8) % MOTIFS.length], angle: 120 + ((h >>> 16) % 120) };
}
