import { Link } from 'react-router-dom';
import { usePlayer } from '../lib/player';
import { useSummary } from '../lib/store';
import { Cover } from './Cover';
import { Icon } from './Icon';

export function MiniPlayer() {
  const { summaryId, idea, playing, toggle, skip, stop } = usePlayer();
  const s = useSummary(summaryId ?? undefined);
  if (!s) return null;
  const pct = (idea + 1) / (s.ideas.length + 1);
  return (
    <div className="mini-player" role="region" aria-label="Audio player">
      <Link to={`/read/${s.id}?listen=1`} className="mini-info">
        <Cover id={s.id} title={s.title} author={s.author} size="sm" />
        <span>
          <b>{s.title}</b>
          <span className="muted small">{idea < 0 ? 'Introduction' : `Key idea ${idea + 1} · ${s.ideas[idea].title}`}</span>
        </span>
      </Link>
      <div className="mini-controls">
        <button className="icon-btn" onClick={() => skip(-1)} aria-label="Previous idea">
          <Icon name="skipPrev" size={18} />
        </button>
        <button className="icon-btn primary" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          <Icon name={playing ? 'pause' : 'play'} size={18} fill />
        </button>
        <button className="icon-btn" onClick={() => skip(1)} aria-label="Next idea">
          <Icon name="skipNext" size={18} />
        </button>
        <button className="icon-btn" onClick={stop} aria-label="Close player">
          <Icon name="x" size={18} />
        </button>
      </div>
      <span className="mini-bar">
        <i style={{ width: `${pct * 100}%` }} />
      </span>
    </div>
  );
}
