import { NavLink } from 'react-router-dom';
import { dayKey, streak } from '../lib/dates';
import { useStore } from '../lib/store';
import { isDue } from '../lib/srs';
import { GoalRing } from './GoalRing';
import { Icon, type IconName } from './Icon';
import { Mascot } from './Mascot';

const LINKS: { to: string; label: string; icon: IconName }[] = [
  { to: '/', label: 'Learn', icon: 'home' },
  { to: '/explore', label: 'Explore', icon: 'compass' },
  { to: '/cards', label: 'Cards', icon: 'cards' },
  { to: '/library', label: 'Library', icon: 'bookmark' },
  { to: '/profile', label: 'Progress', icon: 'user' },
];

export function Logo() {
  return (
    <span className="logo">
      <Mascot size={30} />
      <span className="logo-word">bookly</span>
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
      <NavLink to="/profile" className="side-goal">
        <GoalRing value={today / goal} size={48} stroke={6}>
          <Icon name="flame" size={20} fill className={streak(secondsByDay) > 0 ? 'flame-on' : 'flame-off'} />
        </GoalRing>
        <div>
          <b>{streak(secondsByDay)} day streak</b>
          <span className="muted small">
            {Math.min(profile.dailyMinutes, Math.floor(today / 60))} of {profile.dailyMinutes} min today
          </span>
        </div>
      </NavLink>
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
