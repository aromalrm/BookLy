import { coverFor, type Motif } from '../lib/covers';

function MotifArt({ motif, ink }: { motif: Motif; ink: string }) {
  const s = { stroke: ink, strokeWidth: 1.4, fill: 'none', opacity: 0.55 };
  switch (motif) {
    case 'sun':
      return (
        <g>
          <circle cx="78" cy="118" r="34" fill={ink} opacity=".22" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1="78" y1="118" x2={78 + Math.cos((Math.PI * (i + 0.5)) / 9 + Math.PI) * 60} y2={118 + Math.sin((Math.PI * (i + 0.5)) / 9 + Math.PI) * 60} {...s} />
          ))}
        </g>
      );
    case 'arcs':
      return <g>{[16, 30, 44, 58].map((r) => <path key={r} d={`M${100 - r} 150 A${r} ${r} 0 0 1 ${100 + r} 150`} {...s} />)}</g>;
    case 'stripes':
      return <g>{Array.from({ length: 7 }, (_, i) => <line key={i} x1={-10 + i * 18} y1="150" x2={40 + i * 18} y2="92" {...s} />)}</g>;
    case 'grid':
      return <g>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={58 + (i % 4) * 12} cy={98 + Math.floor(i / 4) * 12} r="2.4" fill={ink} opacity=".5" />)}</g>;
    case 'rings':
      return <g>{[10, 20, 30].map((r) => <circle key={r} cx="28" cy="120" r={r} {...s} />)}</g>;
    case 'wave':
      return <g>{[0, 10, 20, 30].map((d) => <path key={d} d={`M0 ${112 + d} q 25 -14 50 0 t 50 0`} {...s} />)}</g>;
  }
}

/** A generated book cover. The art is decorative; the title is real text for accessibility. */
export function Cover({ id, title, author, size = 'md', ai = false }: { id: string; title: string; author: string; size?: 'sm' | 'md' | 'lg'; ai?: boolean }) {
  const c = coverFor(id);
  return (
    <div className={`cover cover-${size}`} style={{ background: `linear-gradient(${c.angle}deg, ${c.a}, ${c.b})` }}>
      <svg className="cover-art" viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <MotifArt motif={c.motif} ink={c.ink} />
      </svg>
      <div className="cover-text">
        <span className="cover-title">{title}</span>
        <span className="cover-author">{author}</span>
      </div>
      {ai && <span className="cover-badge">AI</span>}
    </div>
  );
}
