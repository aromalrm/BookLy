import type { PetFit, Species } from '../lib/store';
import { coatFor, type Coat } from '../lib/pets';

export type PetMode = 'walk' | 'sit' | 'sleep' | 'happy' | 'stretch';

const INK = '#3B2418';
const PINK = '#F7A9B8';
const stroke = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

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
    case 'yuzu':
      // The capybara classic: a little citrus balanced on the head.
      return (
        <g transform={`translate(${cx} ${cy - 13})`}>
          <circle r="8.5" fill="#F7C548" {...stroke} strokeWidth="2" />
          <circle cx="-2.5" cy="-2.5" r="2" fill="#FFF3B8" />
          <path d="M0 -8.5 q1 -4 -1 -6" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M0 -12 q7 -5 11 -1 q-6 4 -11 1 Z" fill="#8DBF6A" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      );
    default:
      return null;
  }
}

const Shadow = ({ rx = 40, cy = 86 }: { rx?: number; cy?: number }) => <ellipse cx="60" cy={cy} rx={rx} ry="4.5" fill="rgba(59,36,24,.12)" />;

const Zzz = () => (
  <g className="zzz" fill={INK} fontFamily="Fraunces, serif" fontWeight="700">
    <text x="104" y="30" fontSize="11">
      z
    </text>
    <text x="110" y="20" fontSize="9">
      z
    </text>
  </g>
);

/** Open eyes (blinking), or happy arcs. */
function Eyes({ c, happy, lx, rx, y, r = 1 }: { c: Coat; happy: boolean; lx: number; rx: number; y: number; r?: number }) {
  if (happy)
    return <path d={`M${lx - 3.5} ${y + 1} q3.5 -5 7 0 M${rx - 3.5} ${y + 1} q3.5 -5 7 0`} fill="none" {...stroke} stroke={c.eye} strokeWidth="2.4" />;
  return (
    <g className="eyes" fill={c.eye}>
      <ellipse cx={lx} cy={y} rx={3.2 * r} ry={4.2 * r} />
      <ellipse cx={rx} cy={y} rx={3.2 * r} ry={4.2 * r} />
      <circle cx={lx + 1.2 * r} cy={y - 1.6 * r} r={1.2 * r} fill="#fff" />
      <circle cx={rx + 1.2 * r} cy={y - 1.6 * r} r={1.2 * r} fill="#fff" />
    </g>
  );
}

const ClosedEyes = ({ lx, rx, y, color = INK }: { lx: number; rx: number; y: number; color?: string }) => (
  <path d={`M${lx - 4} ${y} q4 3 8 0 M${rx - 4} ${y} q4 3 8 0`} fill="none" {...stroke} stroke={color} strokeWidth="2" />
);

const Blush = ({ lx, rx, y }: { lx: number; rx: number; y: number }) => (
  <>
    <ellipse cx={lx} cy={y} rx="4.5" ry="2.6" fill={PINK} opacity=".75" />
    <ellipse cx={rx} cy={y} rx="4.5" ry="2.6" fill={PINK} opacity=".75" />
  </>
);

interface DrawProps {
  c: Coat;
  fit: PetFit;
  mode: PetMode;
}

/* ───────── cat ───────── */

function Cat({ c, fit, mode }: DrawProps) {
  const mouth = c.eye === '#F6D98B' ? '#F6D98B' : INK;
  if (mode === 'sleep')
    return (
      <>
        <Shadow rx={44} cy={84} />
        <g className="breathe">
          <path d="M22 72 C 6 72, 8 86, 30 84 L 80 84" fill="none" {...stroke} stroke={c.dark} strokeWidth="9" />
          <path d="M22 72 C 6 72, 8 86, 30 84 L 80 84" fill="none" stroke={c.body} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="56" cy="66" rx="38" ry="19" fill={c.body} {...stroke} />
          {c.patch && <path d="M34 54 Q46 46 58 52 Q54 64 40 62 Z" fill={c.patch} />}
          {c.patch && <ellipse cx="74" cy="60" rx="8" ry="6" fill="#3A3238" />}
          <ellipse cx="60" cy="76" rx="22" ry="6" fill={c.light} />
          <g transform="translate(0 4)">
            <path d="M76 52 L80 36 L90 48 Z" fill={c.body} {...stroke} />
            <path d="M98 48 L106 34 L110 52 Z" fill={c.body} {...stroke} />
            <ellipse cx="94" cy="62" rx="19" ry="16" fill={c.body} {...stroke} />
            {c.patch && <path d="M80 52 Q86 46 92 50 L 88 58 Z" fill={c.patch} />}
            <ClosedEyes lx={88} rx={101} y={63} color={mouth} />
            <Blush lx={84} rx={105} y={70} />
            <Fit fit={fit} cx={94} cy={58} />
          </g>
        </g>
        <Zzz />
      </>
    );
  return (
    <>
      <Shadow />
      <g className="tail" style={{ transformOrigin: '30px 58px' }}>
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
        <ellipse cx="62" cy="68" rx="20" ry="7" fill={c.light} />
        <g className="head" style={{ transformOrigin: '94px 50px' }}>
          <path d="M77 30 L80 10 L93 22 Z" fill={c.body} {...stroke} />
          <path d="M81 25 L83 15 L89 22 Z" fill={PINK} />
          <path d="M100 21 L111 8 L113 30 Z" fill={c.body} {...stroke} />
          <path d="M104 22 L110 14 L110 26 Z" fill={PINK} />
          <ellipse cx="94" cy="38" rx="22" ry="19" fill={c.body} {...stroke} />
          {c.patch && <path d="M76 32 Q82 22 92 24 L 88 36 Z" fill={c.patch} />}
          <Eyes c={c} happy={mode === 'happy'} lx={87} rx={102} y={37} />
          <path d="M93 43 l2.6 0 l-1.3 1.8 Z" fill={PINK} stroke={PINK} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M91 46 q1.7 2 3.3 0 q1.7 2 3.3 0" fill="none" stroke={mouth} strokeWidth="1.6" strokeLinecap="round" />
          <Blush lx={82} rx={107} y={45} />
          <Fit fit={fit} cx={94} cy={30} />
        </g>
      </g>
      <g className="leg back l2">
        <rect x="42" y="63" width="11" height="21" rx="5.5" fill={c.body} {...stroke} />
      </g>
      <g className="leg front l2">
        <rect x="84" y="63" width="11" height="21" rx="5.5" fill={c.body} {...stroke} />
      </g>
    </>
  );
}

/* ───────── corgi ───────── */

function CorgiHead({ c, fit, mode, cx, cy }: DrawProps & { cx: number; cy: number }) {
  const happy = mode === 'happy';
  const asleep = mode === 'sleep';
  return (
    <>
      {/* big satellite-dish ears */}
      <path d={`M${cx - 17} ${cy - 6} L${cx - 15} ${cy - 30} L${cx - 3} ${cy - 15} Z`} fill={c.body} {...stroke} />
      <path d={`M${cx - 14} ${cy - 10} L${cx - 13} ${cy - 24} L${cx - 6} ${cy - 15} Z`} fill={PINK} />
      <path d={`M${cx + 3} ${cy - 15} L${cx + 16} ${cy - 30} L${cx + 18} ${cy - 5} Z`} fill={c.body} {...stroke} />
      <path d={`M${cx + 7} ${cy - 15} L${cx + 14} ${cy - 24} L${cx + 15} ${cy - 10} Z`} fill={PINK} />
      <ellipse cx={cx} cy={cy + 4} rx="21" ry="18" fill={c.body} {...stroke} />
      {c.patch && (
        <>
          <ellipse cx={cx - 11} cy={cy + 10} rx="6" ry="5" fill={c.patch} />
          <ellipse cx={cx + 11} cy={cy + 10} rx="6" ry="5" fill={c.patch} />
        </>
      )}
      {/* white blaze + muzzle */}
      <path d={`M${cx - 3} ${cy - 13} Q${cx} ${cy - 15} ${cx + 3} ${cy - 13} L${cx + 5} ${cy + 4} L${cx - 5} ${cy + 4} Z`} fill={c.light} />
      <ellipse cx={cx} cy={cy + 12} rx="11" ry="8" fill={c.light} />
      {asleep ? <ClosedEyes lx={cx - 8} rx={cx + 8} y={cy + 3} /> : <Eyes c={c} happy={happy} lx={cx - 8} rx={cx + 8} y={cy + 2} />}
      <ellipse cx={cx} cy={cy + 8.5} rx="3.6" ry="2.6" fill={INK} />
      <path d={`M${cx - 4} ${cy + 13} q2 2.4 4 0 q2 2.4 4 0`} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      {happy && <path d={`M${cx - 2.5} ${cy + 14} q2.5 6 5 0 Z`} fill="#F27C9B" stroke={INK} strokeWidth="1.2" />}
      <Blush lx={cx - 14} rx={cx + 14} y={cy + 10} />
      <Fit fit={fit} cx={cx} cy={cy} />
    </>
  );
}

function Corgi({ c, fit, mode }: DrawProps) {
  if (mode === 'sleep')
    return (
      <>
        <Shadow rx={46} cy={84} />
        <g className="breathe">
          <ellipse cx="54" cy="70" rx="40" ry="15" fill={c.body} {...stroke} />
          {c.patch && <ellipse cx="34" cy="64" rx="10" ry="5" fill={c.patch} opacity=".9" />}
          <ellipse cx="58" cy="79" rx="26" ry="5" fill={c.light} />
          <circle cx="16" cy="66" r="5" fill={c.light} {...stroke} />
          <ellipse cx="78" cy="82" rx="9" ry="4" fill={c.light} {...stroke} />
          <g transform="translate(0 6)">
            <CorgiHead c={c} fit={fit} mode={mode} cx={94} cy={56} />
          </g>
        </g>
        <Zzz />
      </>
    );
  return (
    <>
      <Shadow rx={44} />
      <g className="tail" style={{ transformOrigin: '22px 56px' }}>
        <circle cx="18" cy="54" r="6" fill={c.light} {...stroke} />
      </g>
      <g className="leg back l1">
        <rect x="26" y="66" width="11" height="18" rx="5.5" fill={c.patch ?? c.dark} {...stroke} />
      </g>
      <g className="leg front l1">
        <rect x="76" y="66" width="11" height="18" rx="5.5" fill={c.light} {...stroke} />
      </g>
      <g className="bob">
        <g className="rump">
          <ellipse cx="54" cy="60" rx="38" ry="17" fill={c.body} {...stroke} />
          {c.patch && <path d="M22 56 Q26 46 36 48 L 34 62 Z" fill={c.patch} />}
          <ellipse cx="62" cy="70" rx="24" ry="6.5" fill={c.light} />
        </g>
        <g className="head" style={{ transformOrigin: '94px 54px' }}>
          <CorgiHead c={c} fit={fit} mode={mode} cx={94} cy={36} />
        </g>
      </g>
      <g className="leg back l2">
        <rect x="36" y="67" width="11" height="17" rx="5.5" fill={c.light} {...stroke} />
      </g>
      <g className="leg front l2">
        <rect x="86" y="67" width="11" height="17" rx="5.5" fill={c.light} {...stroke} />
      </g>
    </>
  );
}

/* ───────── bunny ───────── */

function BunnyHead({ c, fit, mode, cx, cy, ears }: DrawProps & { cx: number; cy: number; ears: 'up' | 'down' }) {
  const happy = mode === 'happy';
  const asleep = mode === 'sleep';
  return (
    <>
      {ears === 'up' ? (
        <g className="ears" style={{ transformOrigin: `${cx}px ${cy - 10}px` }}>
          <g transform={`rotate(-12 ${cx - 7} ${cy - 14})`}>
            <ellipse cx={cx - 7} cy={cy - 30} rx="6.5" ry="18" fill={c.body} {...stroke} />
            <ellipse cx={cx - 7} cy={cy - 29} rx="3" ry="12" fill={PINK} />
          </g>
          <g transform={`rotate(14 ${cx + 7} ${cy - 14})`}>
            <ellipse cx={cx + 7} cy={cy - 30} rx="6.5" ry="18" fill={c.body} {...stroke} />
            <ellipse cx={cx + 7} cy={cy - 29} rx="3" ry="12" fill={PINK} />
          </g>
        </g>
      ) : null}
      <ellipse cx={cx} cy={cy + 2} rx="19" ry="17" fill={c.body} {...stroke} />
      <ellipse cx={cx} cy={cy + 10} rx="10" ry="7" fill={c.light} />
      {asleep ? <ClosedEyes lx={cx - 8} rx={cx + 8} y={cy + 1} /> : <Eyes c={c} happy={happy} lx={cx - 8} rx={cx + 8} y={cy} r={1.05} />}
      <path className="nose" d={`M${cx - 2.4} ${cy + 6} l4.8 0 l-2.4 2.6 Z`} fill={PINK} stroke={PINK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d={`M${cx} ${cy + 8.6} v2 M${cx - 3.2} ${cy + 12} q1.6 1.6 3.2 -1.4 q1.6 3 3.2 1.4`} fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      <path d={`M${cx - 10} ${cy + 9} l-9 -2 M${cx - 10} ${cy + 11} l-9 2 M${cx + 10} ${cy + 9} l9 -2 M${cx + 10} ${cy + 11} l9 2`} stroke={INK} strokeWidth="1" opacity=".45" />
      {ears === 'down' && (
        <>
          <g transform={`rotate(18 ${cx - 13} ${cy - 8})`}>
            <ellipse cx={cx - 15} cy={cy + 6} rx="6.5" ry="16" fill={c.body} {...stroke} />
            <ellipse cx={cx - 15} cy={cy + 8} rx="3" ry="10" fill={c.dark} opacity=".5" />
          </g>
          <g transform={`rotate(-18 ${cx + 13} ${cy - 8})`}>
            <ellipse cx={cx + 15} cy={cy + 6} rx="6.5" ry="16" fill={c.body} {...stroke} />
            <ellipse cx={cx + 15} cy={cy + 8} rx="3" ry="10" fill={c.dark} opacity=".5" />
          </g>
        </>
      )}
      <Blush lx={cx - 12} rx={cx + 12} y={cy + 8} />
      <Fit fit={fit} cx={cx} cy={cy - 4} />
    </>
  );
}

function Bunny({ c, fit, mode }: DrawProps) {
  const ears = c.lop || mode === 'sleep' ? 'down' : 'up';
  if (mode === 'sleep')
    return (
      <>
        <Shadow rx={40} cy={84} />
        <g className="breathe">
          <ellipse cx="54" cy="68" rx="34" ry="17" fill={c.body} {...stroke} />
          <circle cx="22" cy="62" r="7" fill={c.light} {...stroke} />
          <ellipse cx="58" cy="79" rx="20" ry="5" fill={c.light} />
          <g transform="translate(0 4)">
            <BunnyHead c={c} fit={fit} mode={mode} cx={88} cy={60} ears="down" />
          </g>
        </g>
        <Zzz />
      </>
    );
  return (
    <>
      <Shadow rx={36} />
      <g className="bob">
        <ellipse className="foot" cx="46" cy="81" rx="14" ry="5" fill={c.dark} {...stroke} />
        <g className="tail" style={{ transformOrigin: '30px 60px' }}>
          <circle cx="28" cy="58" r="8" fill={c.light} {...stroke} />
        </g>
        <ellipse cx="54" cy="62" rx="28" ry="21" fill={c.body} {...stroke} />
        <ellipse cx="62" cy="72" rx="15" ry="8" fill={c.light} />
        <rect x="70" y="72" width="9" height="12" rx="4.5" fill={c.body} {...stroke} />
        <rect x="80" y="72" width="9" height="12" rx="4.5" fill={c.body} {...stroke} />
        <g className="head" style={{ transformOrigin: '88px 52px' }}>
          <BunnyHead c={c} fit={fit} mode={mode} cx={88} cy={40} ears={ears} />
        </g>
      </g>
    </>
  );
}

/* ───────── capybara ───────── */

function CapyHead({ c, fit, mode, cx, cy }: DrawProps & { cx: number; cy: number }) {
  const happy = mode === 'happy';
  const asleep = mode === 'sleep';
  return (
    <>
      <circle cx={cx - 11} cy={cy - 12} r="4.5" fill={c.dark} {...stroke} />
      <circle cx={cx + 9} cy={cy - 13} r="4.5" fill={c.dark} {...stroke} />
      <rect x={cx - 19} y={cy - 14} width="40" height="32" rx="15" fill={c.body} {...stroke} />
      {/* big square snout */}
      <rect x={cx - 6} y={cy - 2} width="27" height="19" rx="9" fill={c.dark} opacity=".55" />
      {asleep ? (
        <ClosedEyes lx={cx - 9} rx={cx + 6} y={cy - 3} />
      ) : happy ? (
        <path d={`M${cx - 13} ${cy - 2} q3.5 -4 7 0 M${cx + 2.5} ${cy - 2} q3.5 -4 7 0`} fill="none" {...stroke} strokeWidth="2.2" />
      ) : (
        // signature unbothered half-lidded eyes
        <g className="eyes">
          <ellipse cx={cx - 9} cy={cy - 2.5} rx="2.8" ry="2.6" fill={INK} />
          <ellipse cx={cx + 6} cy={cy - 2.5} rx="2.8" ry="2.6" fill={INK} />
          <path d={`M${cx - 13} ${cy - 4} h8 M${cx + 2} ${cy - 4} h8`} stroke={c.body} strokeWidth="3" />
          <path d={`M${cx - 12.5} ${cy - 2.8} h7 M${cx + 2.5} ${cy - 2.8} h7`} stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}
      <ellipse cx={cx + 10} cy={cy + 4} rx="1.6" ry="2.4" fill={INK} />
      <ellipse cx={cx + 16} cy={cy + 4} rx="1.6" ry="2.4" fill={INK} />
      <path d={`M${cx + 8} ${cy + 11} q5 ${happy ? 4 : 2} 10 0`} fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx={cx - 12} cy={cy + 7} rx="4" ry="2.4" fill={PINK} opacity=".6" />
      <Fit fit={fit} cx={cx} cy={cy - 2} />
    </>
  );
}

function Capybara({ c, fit, mode }: DrawProps) {
  if (mode === 'sleep')
    return (
      <>
        <Shadow rx={46} cy={84} />
        <g className="breathe">
          <ellipse cx="54" cy="68" rx="40" ry="17" fill={c.body} {...stroke} />
          <path d="M30 60 q8 -5 16 0 M48 57 q8 -5 16 0" fill="none" stroke={c.dark} strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
          <g transform="translate(0 6)">
            <CapyHead c={c} fit={fit} mode={mode} cx={92} cy={58} />
          </g>
        </g>
        <Zzz />
      </>
    );
  return (
    <>
      <Shadow rx={44} />
      <g className="leg back l1">
        <rect x="26" y="66" width="12" height="18" rx="6" fill={c.dark} {...stroke} />
      </g>
      <g className="leg front l1">
        <rect x="72" y="66" width="12" height="18" rx="6" fill={c.dark} {...stroke} />
      </g>
      <g className="bob">
        <ellipse cx="54" cy="58" rx="37" ry="21" fill={c.body} {...stroke} />
        <path d="M28 50 q8 -5 16 0 M46 46 q8 -5 16 0 M34 60 q8 -5 16 0" fill="none" stroke={c.dark} strokeWidth="1.6" strokeLinecap="round" opacity=".55" />
        <g className="head" style={{ transformOrigin: '92px 52px' }}>
          <CapyHead c={c} fit={fit} mode={mode} cx={92} cy={36} />
        </g>
      </g>
      <g className="leg back l2">
        <rect x="38" y="67" width="12" height="17" rx="6" fill={c.body} {...stroke} />
      </g>
      <g className="leg front l2">
        <rect x="84" y="67" width="12" height="17" rx="6" fill={c.body} {...stroke} />
      </g>
    </>
  );
}

const DRAW: Record<Species, (p: DrawProps) => React.JSX.Element> = { cat: Cat, corgi: Corgi, bunny: Bunny, capybara: Capybara };

/** A chibi café pet, drawn facing right. */
export function Pet({
  species = 'cat',
  coat,
  fit,
  mode,
  size = 96,
}: {
  species?: Species;
  coat: string;
  fit: PetFit;
  mode: PetMode;
  size?: number;
}) {
  const c = coatFor(species, coat);
  const Draw = DRAW[species] ?? Cat;
  return (
    <svg className={`pet-svg ${species} ${mode}`} width={size} height={size * 0.75} viewBox="0 0 120 90" aria-hidden>
      <Draw c={c} fit={fit} mode={mode} />
    </svg>
  );
}
