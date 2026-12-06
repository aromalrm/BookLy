import { NavLink } from 'react-router-dom';
import { dayKey, streak } from '../lib/dates';
import { useStore } from '../lib/store';
import { isDue } from '../lib/srs';
import { GoalRing } from './GoalRing';
import { Icon, type IconName } from './Icon';

const LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'For you', icon: 'home' },
  { to: '/explore', label: 'Explore', icon: 'compass' },
  { to: '/cards', label: 'Cards', icon: 'cards' },
  { to: '/library', label: 'Library', icon: 'bookmark' },
  { to: '/profile', label: 'Progress', icon: 'user' },
];

export function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark" aria-hidden>
        <svg viewBox="0 0 32 32" width="28" height="28">
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8B7CFF" />
              <stop offset="1" stopColor="#FF7A8A" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="9" fill="url(#lg)" />
          <path d="M9 9h6.5a4 4 0 0 1 0 8H9zM9 17h7.5a4 4 0 0 1 0 8H9z" fill="none" stroke="#0B0B10" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      </span>
      BookLy
    </span>
  );
}

function useDueCount() {
  const cards = useStore((s) => s.cards);
  const now = Date.now();
  return Object.values(cards).filter((c) => isDue(c, now)).length;
}

export function Sidebar() {
  const due = useDueCount();
  const { secondsByDay, profile } = useStore();
  const today = secondsByDay[dayKey()] ?? 0;
  const goal = profile.dailyMinutes * 60;
  return (
    <aside className="sidebar">
      <NavLink to="/" className="sidebar-logo" aria-label="BookLy home">
        <Logo />
      </NavLink>
      <nav aria-label="Main">
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} className="side-link">
            <Icon name={l.icon} />
            {l.label}
            {l.to === '/cards' && due > 0 && <span className="badge">{due}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="side-goal card">
        <GoalRing value={today / goal} size={52} stroke={6}>
          <Icon name="flame" size={18} fill className={streak(secondsByDay) > 0 ? 'flame-on' : 'flame-off'} />
        </GoalRing>
        <div>
          <b>{streak(secondsByDay)}-day streak</b>
          <span className="muted small">
            {Math.min(profile.dailyMinutes, Math.floor(today / 60))}/{profile.dailyMinutes} min today
          </span>
        </div>
      </div>
    </aside>
  );
}

export function TabBar() {
  const due = useDueCount();
  return (
    <nav className="tabbar" aria-label="Main">
      {LINKS.map((l) => (
        <NavLink key={l.to} to={l.to} end={l.to === '/'} className="tab">
          <span className="tab-icon">
            <Icon name={l.icon} size={22} />
            {l.to === '/cards' && due > 0 && <span className="dot" />}
          </span>
          {l.label}
        </NavLink>
      ))}
    </nav>
  );
}
