import { href, type Route } from '../lib/router';
import { useAmbience } from '../lib/ambience';
import { useUi } from '../lib/ui';
import { useLibrary } from '../lib/store';
import { Cup } from './Cup';

const LINKS: { label: string; route: Route; page: Route['page'] }[] = [
  { label: 'café', route: { page: 'cafe' }, page: 'cafe' },
  { label: 'shelves', route: { page: 'shelves' }, page: 'shelves' },
  { label: 'my corner', route: { page: 'corner' }, page: 'corner' },
];

export function Nav({ route }: { route: Route }) {
  const playing = useAmbience((s) => s.playing);
  const setMixerOpen = useUi((s) => s.setMixerOpen);
  const setOrderOpen = useUi((s) => s.setOrderOpen);
  const order = useLibrary((s) => s.order);

  return (
    <header className="nav">
      <a className="logo" href="#/">
        <span className="logo-mark">☕</span>
        bookly<span className="logo-dot">.</span>café
      </a>
      <nav className="nav-links" aria-label="Main">
        {LINKS.map((l) => (
          <a key={l.label} href={href(l.route)} className={route.page === l.page ? 'on' : ''}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="nav-actions">
        <button className="chip-btn" onClick={() => setOrderOpen(true)} title="Order at the counter">
          {order ? <Cup drink={order.drink} level={order.level} size={22} steam={false} /> : '☕'}
          <span className="hide-sm">{order ? 'your order' : 'order'}</span>
        </button>
        <button className={`chip-btn ${playing ? 'live' : ''}`} onClick={() => setMixerOpen(true)} title="Vibe mixer">
          <span className={`eq ${playing ? 'on' : ''}`} aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <span className="hide-sm">{playing ? 'vibing' : 'vibes'}</span>
        </button>
      </div>
    </header>
  );
}
