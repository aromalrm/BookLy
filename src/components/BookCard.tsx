import { Link } from 'react-router-dom';
import { minutesFor, type Summary } from '../content/types';
import { useStore } from '../lib/store';
import { Cover } from './Cover';
import { Icon } from './Icon';

export function BookCard({ s, wide = false }: { s: Summary; wide?: boolean }) {
  const r = useStore((st) => st.reading[s.id]);
  const pct = r ? (r.finished ? 1 : (r.idea + 1) / (s.ideas.length + 1)) : 0;
  return (
    <Link to={`/book/${s.id}`} className={`book-card ${wide ? 'wide' : ''}`}>
      <Cover id={s.id} title={s.title} author={s.author} size={wide ? 'sm' : 'md'} ai={s.source === 'ai'} />
      <div className="book-card-meta">
        <span className="book-card-title">{s.title}</span>
        <span className="book-card-author">{s.author}</span>
        {wide && <span className="book-card-hook">{s.hook}</span>}
        <span className="book-card-time">
          <Icon name="clock" size={13} /> {minutesFor(s)} min · {s.ideas.length} ideas
          {r?.finished && <span className="done-pill">✓ done</span>}
        </span>
        {r && !r.finished && (
          <span className="mini-progress" aria-label={`${Math.round(pct * 100)}% read`}>
            <i style={{ width: `${pct * 100}%` }} />
          </span>
        )}
      </div>
    </Link>
  );
}

export function Row({ title, sub, children, action }: { title: string; sub?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="row">
      <div className="row-head">
        <div>
          <h2>{title}</h2>
          {sub && <p className="muted">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="row-scroll">{children}</div>
    </section>
  );
}
