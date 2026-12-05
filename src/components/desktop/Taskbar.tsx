import { useEffect, useRef, useState } from 'react';
import { KIND_ICON, openers, useWindows } from '../../lib/windows';
import { useLibrary } from '../../lib/store';
import { Icon, type IconName } from '../common/Icon';
import { sfx } from '../../lib/sound';
import { useShutdown } from '../../lib/shutdown';

const MENU: ({ label: string; icon: IconName; run: () => void } | 'sep')[] = [
  { label: 'Search the Stacks', icon: 'search', run: () => openers.search() },
  { label: 'Card Catalog', icon: 'catalog', run: () => openers.catalog() },
  { label: 'My Library Card', icon: 'card', run: () => openers.card() },
  { label: 'Marginalia.txt', icon: 'notepad', run: () => openers.marginalia() },
  { label: 'Reading Stats', icon: 'stats', run: () => openers.stats() },
  { label: 'Quote of the Day', icon: 'bulb', run: () => openers.tip() },
  'sep',
  { label: 'Display Properties…', icon: 'monitor', run: () => openers.display() },
  { label: 'About BookLy 95', icon: 'logo', run: () => openers.about() },
  'sep',
  { label: 'Shut Down…', icon: 'shutdown', run: () => useShutdown.getState().set(true) },
];

export function Taskbar({ activeId }: { activeId?: string }) {
  const windows = useWindows((s) => s.windows);
  const { focus, toggleMin } = useWindows();
  const sounds = useLibrary((s) => s.prefs.sounds);
  const setPrefs = useLibrary((s) => s.setPrefs);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(new Date());
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest('.start-btn')) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      {open && (
        <div className="start-menu" ref={menuRef} role="menu">
          <div className="side">
            <b>BookLy</b> 95
          </div>
          <ul>
            {MENU.map((m, i) =>
              m === 'sep' ? (
                <li key={i} className="sep" />
              ) : (
                <li key={m.label}>
                  <button
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      sfx.open();
                      m.run();
                    }}
                  >
                    <Icon name={m.icon} size={24} />
                    {m.label}
                  </button>
                </li>
              ),
            )}
          </ul>
        </div>
      )}
      <footer className="taskbar">
        <button
          className={`btn start-btn ${open ? 'active' : ''}`}
          onClick={() => {
            sfx.click();
            setOpen((o) => !o);
          }}
          aria-expanded={open}
        >
          <Icon name="logo" size={18} /> Start
        </button>
        <div className="task-list">
          {windows.map((w) => (
            <button
              key={w.id}
              className={`btn task-btn ${w.id === activeId ? 'active' : ''}`}
              onClick={() => (w.id === activeId ? toggleMin(w.id) : w.minimized ? toggleMin(w.id) : focus(w.id))}
              title={w.title}
            >
              <Icon name={KIND_ICON[w.kind]} size={16} />
              <span>{w.title}</span>
            </button>
          ))}
        </div>
        <div className="tray">
          <button onClick={() => setPrefs({ sounds: !sounds })} title={sounds ? 'Mute sounds' : 'Turn sounds on'}>
            <Icon name={sounds ? 'speaker' : 'mute'} size={16} />
          </button>
          <span>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
        </div>
      </footer>
    </>
  );
}
