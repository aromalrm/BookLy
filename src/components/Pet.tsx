import type { PetColor, PetFit } from '../lib/store';

export type PetMode = 'walk' | 'sit' | 'sleep' | 'happy' | 'stretch';

const COATS: Record<PetColor, { body: string; dark: string; belly: string; eye: string; patch?: string }> = {
  ginger: { body: '#F2A65A', dark: '#D9823B', belly: '#FCE6CC', eye: '#3B2418' },
  black: { body: '#3A3238', dark: '#262022', belly: '#4E454C', eye: '#F6D98B' },
  grey: { body: '#B9B4C6', dark: '#9690A8', belly: '#EFEBF5', eye: '#3B2418' },
  cream: { body: '#FFF3E3', dark: '#EBD6BD', belly: '#FFFFFF', eye: '#3B2418' },
  calico: { body: '#FFF6EC', dark: '#E6D3BF', belly: '#FFFFFF', eye: '#3B2418', patch: '#E9954E' },
};

const INK = '#3B2418';
const PINK = '#F7A9B8';

function Fit({ fit, cx, cy }: { fit: PetFit; cx: number; cy: number }) {
  switch (fit) {
    case 'bow':
      return (
        <g transform={`translate(${cx + 12} ${cy - 18}) rotate(15)`}>
          <path d="M0 0 L-9 -6 L-9 6 Z M0 0 L9 -6 L9 6 Z" fill="#F27C9B" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          <circle r="2.8" fill="#F27C9B" stroke={INK} strokeWidth="1.5" />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d={`M${cx - 19} ${cy - 8} Q${cx} ${cy - 40} ${cx + 19} ${cy - 8} Z`} fill="#7FA8D9" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <rect x={cx - 21} y={cy - 12} width="42" height="7" rx="3.5" fill="#5D88BD" stroke={INK} strokeWidth="2" />
          <circle cx={cx} cy={cy - 31} r="5" fill="#FFF6EC" stroke={INK} strokeWidth="2" />
        </g>
      );
    case 'flowers':
      return (
        <g>
          {[-16, -8, 0, 8, 16].map((dx, i) => (
            <g key={dx} transform={`translate(${cx + dx} ${cy - 19 + Math.abs(dx) * 0.35})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 3} cy={Math.sin((a * Math.PI) / 180) * 3} r="2.6" fill={['#F7A9B8', '#F6D98B', '#BFD8EC', '#F7A9B8', '#C9B6E4'][i]} />
              ))}
              <circle r="1.8" fill="#F2A65A" />
            </g>
          ))}
        </g>
      );
    case 'headphones':
      return (
        <g fill="none" stroke={INK} strokeWidth="2">
          <path d={`M${cx - 18} ${cy + 2} Q${cx - 20} ${cy - 30} ${cx} ${cy - 27} Q${cx + 20} ${cy - 30} ${cx + 18} ${cy + 2}`} stroke="#3B2418" strokeWidth="4" />
          <rect x={cx - 24} y={cy - 6} width="9" height="14" rx="4" fill="#A8C49A" />
          <rect x={cx + 15} y={cy - 6} width="9" height="14" rx="4" fill="#A8C49A" />
        </g>
      );
    default:
      return null;
  }
}

/** A chibi cat, drawn facing right. */
export function Pet({ color, fit, mode, size = 96 }: { color: PetColor; fit: PetFit; mode: PetMode; size?: number }) {
  const c = COATS[color];
  const stroke = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

  if (mode === 'sleep') {
    return (
      <svg className="pet-svg sleep" width={size} height={size * 0.75} viewBox="0 0 120 90" aria-hidden>
        <ellipse cx="60" cy="84" rx="44" ry="5" fill="rgba(59,36,24,.12)" />
        <g className="breathe">
          <path d="M22 72 C 6 72, 8 86, 30 84 L 80 84" fill="none" {...stroke} stroke={c.dark} strokeWidth="9" />
          <path d="M22 72 C 6 72, 8 86, 30 84 L 80 84" fill="none" stroke={c.body} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="56" cy="66" rx="38" ry="19" fill={c.body} {...stroke} />
          {c.patch && <path d="M34 54 Q46 46 58 52 Q54 64 40 62 Z" fill={c.patch} />}
          {c.patch && <ellipse cx="74" cy="60" rx="8" ry="6" fill="#3A3238" />}
          <ellipse cx="60" cy="76" rx="22" ry="6" fill={c.belly} />
          <g transform="translate(0 4)">
            <path d="M76 52 L80 36 L90 48 Z" fill={c.body} {...stroke} />
            <path d="M98 48 L106 34 L110 52 Z" fill={c.body} {...stroke} />
            <ellipse cx="94" cy="62" rx="19" ry="16" fill={c.body} {...stroke} />
            {c.patch && <path d="M80 52 Q86 46 92 50 L 88 58 Z" fill={c.patch} />}
            <path d="M84 63 q4 3 8 0 M97 63 q4 3 8 0" fill="none" {...stroke} stroke={c.eye === '#F6D98B' ? '#F6D98B' : INK} strokeWidth="2" />
            <ellipse cx="84" cy="70" rx="4" ry="2.2" fill={PINK} opacity=".7" />
            <ellipse cx="105" cy="70" rx="4" ry="2.2" fill={PINK} opacity=".7" />
            <Fit fit={fit} cx={94} cy={58} />
          </g>
        </g>
        <g className="zzz" fill={INK} fontFamily="Fraunces, serif" fontWeight="700">
          <text x="104" y="30" fontSize="11">z</text>
          <text x="110" y="20" fontSize="9">z</text>
        </g>
      </svg>
    );
  }

  const happy = mode === 'happy';
  return (
    <svg className={`pet-svg ${mode}`} width={size} height={size * 0.75} viewBox="0 0 120 90" aria-hidden>
      <ellipse cx="60" cy="86" rx="40" ry="4" fill="rgba(59,36,24,.12)" />
      <g className="tail">
        <path d="M30 58 C 12 56, 6 36, 16 22" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M30 58 C 12 56, 6 36, 16 22" fill="none" stroke={c.body} strokeWidth="6.6" strokeLinecap="round" />
      </g>
      <g className="leg back l1">
        <rect x="32" y="62" width="11" height="22" rx="5.5" fill={c.dark} {...stroke} />
      </g>
      <g className="leg front l1">
        <rect x="74" y="62" width="11" height="22" rx="5.5" fill={c.dark} {...stroke} />
      </g>
      <g className="bob">
        <ellipse cx="58" cy="58" rx="33" ry="19" fill={c.body} {...stroke} />
        {c.patch && <path d="M36 46 Q50 40 60 46 Q56 58 42 56 Z" fill={c.patch} />}
        {c.patch && <ellipse cx="70" cy="52" rx="7" ry="5" fill="#3A3238" />}
        <ellipse cx="62" cy="68" rx="20" ry="7" fill={c.belly} />
        <g className="head">
          <path d="M77 30 L80 10 L93 22 Z" fill={c.body} {...stroke} />
          <path d="M81 25 L83 15 L89 22 Z" fill={PINK} />
          <path d="M100 21 L111 8 L113 30 Z" fill={c.body} {...stroke} />
          <path d="M104 22 L110 14 L110 26 Z" fill={PINK} />
          <ellipse cx="94" cy="38" rx="22" ry="19" fill={c.body} {...stroke} />
          {c.patch && <path d="M76 32 Q82 22 92 24 L 88 36 Z" fill={c.patch} />}
          {happy ? (
            <path d="M84 38 q3.5 -5 7 0 M98 38 q3.5 -5 7 0" fill="none" {...stroke} stroke={c.eye} strokeWidth="2.4" />
          ) : (
            <g className="eyes" fill={c.eye}>
              <ellipse cx="87" cy="37" rx="3.2" ry="4.2" />
              <ellipse cx="102" cy="37" rx="3.2" ry="4.2" />
              <circle cx="88.2" cy="35.4" r="1.2" fill="#fff" />
              <circle cx="103.2" cy="35.4" r="1.2" fill="#fff" />
            </g>
          )}
          <path d="M93 43 l2.6 0 l-1.3 1.8 Z" fill={PINK} stroke={PINK} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M91 46 q1.7 2 3.3 0 q1.7 2 3.3 0" fill="none" stroke={c.eye === '#F6D98B' ? '#F6D98B' : INK} strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="82" cy="45" rx="4.5" ry="2.6" fill={PINK} opacity=".75" />
          <ellipse cx="107" cy="45" rx="4.5" ry="2.6" fill={PINK} opacity=".75" />
          <Fit fit={fit} cx={94} cy={30} />
        </g>
      </g>
      <g className="leg back l2">
        <rect x="42" y="63" width="11" height="21" rx="5.5" fill={c.body} {...stroke} />
      </g>
      <g className="leg front l2">
        <rect x="84" y="63" width="11" height="21" rx="5.5" fill={c.body} {...stroke} />
      </g>
    </svg>
  );
}
