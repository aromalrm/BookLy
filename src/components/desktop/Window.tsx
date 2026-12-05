import { useRef, type ReactNode } from 'react';
import { useWindows, type WinState } from '../../lib/windows';
import { Icon, type IconName } from '../common/Icon';
import { sfx } from '../../lib/sound';

const Glyph = {
  min: (
    <svg width="8" height="7" viewBox="0 0 8 7" shapeRendering="crispEdges">
      <rect x="1" y="5" width="6" height="2" />
    </svg>
  ),
  max: (
    <svg width="9" height="8" viewBox="0 0 9 8" shapeRendering="crispEdges">
      <path d="M0 0h9v8H0z M1 2v5h7V2z" fillRule="evenodd" />
    </svg>
  ),
  restore: (
    <svg width="9" height="9" viewBox="0 0 9 9" shapeRendering="crispEdges">
      <path d="M2 0h7v6H7V5h1V2H3v1H2z M0 3h7v6H0z M1 5v3h5V5z" fillRule="evenodd" />
    </svg>
  ),
  close: (
    <svg width="8" height="7" viewBox="0 0 8 7" shapeRendering="crispEdges">
      <path d="M0 0h2l2 2 2-2h2L5 3.5 8 7H6L4 5 2 7H0l3-3.5z" />
    </svg>
  ),
};

export function Window({
  win,
  icon,
  active,
  children,
}: {
  win: WinState;
  icon: IconName;
  active: boolean;
  children: ReactNode;
}) {
  const { focus, move, resize, close, toggleMin, toggleMax } = useWindows();
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  if (win.minimized) return null;

  const onTitleDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button') || win.maximized) return;
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onTitleMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const x = Math.min(window.innerWidth - 60, Math.max(-win.w + 80, e.clientX - drag.current.dx));
    const y = Math.min(window.innerHeight - 60, Math.max(0, e.clientY - drag.current.dy));
    move(win.id, x, y);
  };
  const onTitleUp = () => (drag.current = null);

  const onResizeDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    const start = { x: e.clientX, y: e.clientY, w: win.w, h: win.h };
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) =>
      resize(win.id, Math.max(280, start.w + ev.clientX - start.x), Math.max(160, start.h + ev.clientY - start.y));
    const onUp = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
  };

  const style: React.CSSProperties = win.maximized
    ? { left: 0, top: 0, width: '100%', height: '100%', zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <section
      className={`window opening ${active ? 'active' : ''} ${win.maximized ? 'maximized' : ''}`}
      style={style}
      onPointerDown={() => focus(win.id)}
      role="dialog"
      aria-label={win.title}
    >
      <div
        className="titlebar"
        onPointerDown={onTitleDown}
        onPointerMove={onTitleMove}
        onPointerUp={onTitleUp}
        onDoubleClick={() => toggleMax(win.id)}
      >
        <Icon name={icon} size={16} className="title-icon" />
        <span className="title">{win.title}</span>
        <button className="tb-btn" aria-label="Minimize" onClick={() => toggleMin(win.id)}>
          {Glyph.min}
        </button>
        <button className="tb-btn" aria-label={win.maximized ? 'Restore' : 'Maximize'} onClick={() => toggleMax(win.id)}>
          {win.maximized ? Glyph.restore : Glyph.max}
        </button>
        <button
          className="tb-btn close"
          aria-label="Close"
          onClick={() => {
            sfx.click();
            close(win.id);
          }}
        >
          {Glyph.close}
        </button>
      </div>
      {children}
      {!win.maximized && <div className="resize-handle" onPointerDown={onResizeDown} />}
    </section>
  );
}
