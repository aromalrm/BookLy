export type Mood = 'happy' | 'wave' | 'cheer' | 'think' | 'sleep' | 'sad';

const INK = '#2B2A33';

/** Pip, BookLy's reading buddy: a little hardback with a ribbon bookmark. */
export function Mascot({ mood = 'happy', size = 120, className = '' }: { mood?: Mood; size?: number; className?: string }) {
  const armsUp = mood === 'cheer';
  const closed = mood === 'sleep';
  const look = mood === 'think' ? { x: 2, y: -3 } : { x: 0, y: 0 };
  return (
    <svg
      className={`mascot mood-${mood} ${className}`}
      width={size}
      height={(size * 140) / 120}
      viewBox="0 0 120 140"
      role="img"
      aria-label="Pip, the BookLy book"
    >
      <ellipse className="pip-shadow" cx="58" cy="133" rx="34" ry="5" fill="#000" opacity=".08" />
      <g className="pip-body">
        {/* feet */}
        <rect x="36" y="112" width="15" height="14" rx="7" fill="var(--pri-d)" />
        <rect x="64" y="112" width="15" height="14" rx="7" fill="var(--pri-d)" />
        {/* page block */}
        <rect x="27" y="14" width="74" height="104" rx="11" fill="#FFF7E8" stroke="#EAD9B9" strokeWidth="2" />
        {[30, 44, 58, 72, 86, 100].map((y) => (
          <line key={y} x1="96" y1={y} x2="99" y2={y} stroke="#EAD9B9" strokeWidth="1.5" strokeLinecap="round" />
        ))}
        {/* cover */}
        <rect x="18" y="8" width="77" height="106" rx="11" fill="var(--pri)" />
        <path d="M29 8h-0a11 11 0 0 0-11 11v84a11 11 0 0 0 11 11h0z" fill="var(--pri-d)" />
        <rect x="40" y="17" width="44" height="6" rx="3" fill="#fff" opacity=".28" />
        {/* arms */}
        <g className="pip-arm pip-arm-l">
          <path d={armsUp ? 'M22 62 Q10 52 9 36' : 'M22 66 Q10 72 9 86'} stroke="var(--pri-d)" strokeWidth="7" strokeLinecap="round" fill="none" />
        </g>
        <g className="pip-arm pip-arm-r">
          <path d={armsUp || mood === 'wave' ? 'M93 62 Q105 52 106 36' : 'M93 66 Q105 72 106 86'} stroke="var(--pri-d)" strokeWidth="7" strokeLinecap="round" fill="none" />
        </g>
        {/* ribbon */}
        <path d="M74 112v18l5-4 5 4v-18z" fill="var(--yellow)" />
        {/* face */}
        <g className="pip-face">
          {closed ? (
            <>
              <path d="M38 56q7 6 14 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M62 56q7 6 14 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <g className="pip-eyes">
              <circle cx="45" cy="54" r="11" fill="#fff" />
              <circle cx="69" cy="54" r="11" fill="#fff" />
              <circle cx={46 + look.x} cy={56 + look.y} r="5.5" fill={INK} />
              <circle cx={70 + look.x} cy={56 + look.y} r="5.5" fill={INK} />
              <circle cx={48 + look.x} cy={53 + look.y} r="2" fill="#fff" />
              <circle cx={72 + look.x} cy={53 + look.y} r="2" fill="#fff" />
              {mood === 'sad' && (
                <>
                  <path d="M34 42l12 4" stroke={INK} strokeWidth="3" strokeLinecap="round" />
                  <path d="M80 42l-12 4" stroke={INK} strokeWidth="3" strokeLinecap="round" />
                </>
              )}
            </g>
          )}
          <ellipse cx="36" cy="71" rx="5" ry="3" fill="#FF9A9A" opacity=".7" />
          <ellipse cx="78" cy="71" rx="5" ry="3" fill="#FF9A9A" opacity=".7" />
          {mood === 'cheer' || mood === 'wave' ? (
            <>
              <path d="M46 72q11 16 22 0z" fill={INK} />
              <path d="M51 78q6 5 12 0q-6-3-12 0z" fill="#FF8FA3" />
            </>
          ) : mood === 'think' ? (
            <circle cx="60" cy="78" r="3.5" fill={INK} />
          ) : mood === 'sad' ? (
            <path d="M48 82q9-8 18 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          ) : mood === 'sleep' ? (
            <path d="M53 77q4 3 8 0" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />
          ) : (
            <path d="M47 73q10 11 20 0" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          )}
        </g>
        {mood === 'sleep' && (
          <text x="92" y="20" fontSize="14" fontWeight="900" fill="var(--blue)" fontFamily="Nunito, sans-serif">
            z<tspan dx="1" dy="-6" fontSize="11">z</tspan>
          </text>
        )}
      </g>
    </svg>
  );
}

/** Pip with a speech bubble. */
export function Speech({ mood, size = 96, children, big = false }: { mood?: Mood; size?: number; children: React.ReactNode; big?: boolean }) {
  return (
    <div className={`speech ${big ? 'big' : ''}`}>
      <Mascot mood={mood} size={size} />
      <div className="bubble">{children}</div>
    </div>
  );
}
