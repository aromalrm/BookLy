import { drinkById, type DrinkId } from '../lib/menu';

const INK = '#3B2418';

/** A drink drawn from its recipe. `level` 0–1 is how much is left. */
export function Cup({ drink: id, level = 1, size = 90, steam = true }: { drink: DrinkId; level?: number; size?: number; steam?: boolean }) {
  const d = drinkById(id);
  const s = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const lv = Math.max(0, Math.min(1, level));

  if (d.vessel === 'glass') {
    // Tall glass: interior from y=26 (top) to y=100 (bottom).
    const top = 30 + (1 - lv) * 64;
    return (
      <svg width={size} height={size * 1.2} viewBox="0 0 100 120" className="cup" aria-label={d.name} role="img">
        <ellipse cx="50" cy="112" rx="30" ry="5" fill="rgba(59,36,24,.12)" />
        <clipPath id={`glass-${id}`}>
          <path d="M24 22 L30 104 Q31 108 36 108 L64 108 Q69 108 70 104 L76 22 Z" />
        </clipPath>
        <g clipPath={`url(#glass-${id})`}>
          <rect x="0" y="0" width="100" height="120" fill="#FFFFFF" opacity=".55" />
          <rect x="0" y={top} width="100" height="120" fill={d.liquid} className="liquid" />
          {d.ice && lv > 0.1 && (
            <g fill="#FFFFFF" opacity=".75" stroke={INK} strokeWidth="1.2">
              <rect x="34" y={top + 2} width="14" height="13" rx="3" transform={`rotate(-12 41 ${top + 8})`} />
              <rect x="52" y={top + 6} width="13" height="12" rx="3" transform={`rotate(14 58 ${top + 12})`} />
            </g>
          )}
          {d.pearls && (
            <g fill="#3B2418">
              {[...Array(14)].map((_, i) => (
                <circle key={i} cx={34 + (i % 5) * 8 + (Math.floor(i / 5) % 2) * 4} cy={102 - Math.floor(i / 5) * 6} r="3.4" />
              ))}
            </g>
          )}
          {id === 'boba' && <path d={`M24 ${top + 6} q8 6 16 0 q8 6 16 0 q8 6 16 0`} fill="none" stroke="#8A5530" strokeWidth="3" opacity=".6" />}
        </g>
        <path d="M24 22 L30 104 Q31 108 36 108 L64 108 Q69 108 70 104 L76 22 Z" fill="none" {...s} />
        <path d="M58 4 L54 70" stroke={id === 'strawberry' ? '#F27C9B' : '#A8C49A'} strokeWidth="6" strokeLinecap="round" />
        <path d="M58 4 L54 70" fill="none" stroke={INK} strokeWidth="1.2" opacity=".4" />
        <path d="M32 30 L35 92" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      </svg>
    );
  }

  // Mug: interior visible as an ellipse at the rim; level drawn on the side window.
  const fillTop = 44 + (1 - lv) * 50;
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" className="cup" aria-label={d.name} role="img">
      {steam && lv > 0 && (
        <g className="steam" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity=".35">
          <path d="M38 30 q-6 -8 0 -14 q6 -6 0 -14" />
          <path d="M52 28 q-6 -8 0 -14 q6 -6 0 -14" />
          <path d="M66 30 q-6 -8 0 -14 q6 -6 0 -14" />
        </g>
      )}
      <ellipse cx="50" cy="112" rx="38" ry="5" fill="rgba(59,36,24,.12)" />
      <path d="M78 54 q20 0 20 18 q0 18 -22 18" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M78 54 q20 0 20 18 q0 18 -22 18" fill="none" stroke="#FFF6EC" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M20 40 L24 100 Q25 108 34 108 L66 108 Q75 108 76 100 L80 40 Z" fill="#FFF6EC" {...s} />
      {/* liquid inside the rim */}
      <ellipse cx="50" cy="40" rx="30" ry="8" fill={lv > 0 ? (d.foam ?? d.liquid) : '#E9DCCB'} {...s} />
      {lv > 0 && d.art && (
        <path d="M50 44 c-6 -5 -11 -1 -8 3 l8 5 l8 -5 c3 -4 -2 -8 -8 -3 Z" fill={d.liquid} opacity=".9" />
      )}
      {lv > 0 && id === 'hot-choc' && (
        <g fill="#FFFFFF" stroke={INK} strokeWidth="1">
          <rect x="38" y="35" width="7" height="6" rx="2" />
          <rect x="49" y="37" width="7" height="6" rx="2" />
          <rect x="58" y="34" width="7" height="6" rx="2" />
        </g>
      )}
      {/* a little label band that also shows the level */}
      <rect x="27" y="60" width="46" height="28" rx="8" fill={d.liquid} opacity=".25" />
      <rect x="27" y={Math.max(60, fillTop + 16)} width="46" height={Math.max(0, 88 - Math.max(60, fillTop + 16))} rx="6" fill={d.liquid} opacity=".75" />
      <path d="M40 70 q10 8 20 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity=".6" />
      <circle cx="41" cy="66" r="1.8" fill={INK} opacity=".6" />
      <circle cx="59" cy="66" r="1.8" fill={INK} opacity=".6" />
    </svg>
  );
}
