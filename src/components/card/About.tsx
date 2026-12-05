import { useWindows } from '../../lib/windows';
import { Icon } from '../common/Icon';

export function About({ winId }: { winId: string }) {
  const close = useWindows((s) => s.close);
  return (
    <div className="window-body pad">
      <div style={{ display: 'flex', gap: 14, flex: 1 }}>
        <Icon name="logo" size={48} />
        <div>
          <p style={{ fontFamily: 'var(--pixel)', fontSize: 32, margin: '0 0 6px' }}>BookLy 95</p>
          <p style={{ margin: '0 0 6px' }}>Version 4.00.950 — the public library, after hours.</p>
          <hr className="etched" />
          <p>
            Every book here comes from <b>Project Gutenberg</b>: more than 70,000 free eBooks whose U.S. copyright has
            expired. The catalog is searched through the Gutendex API.
          </p>
          <p>Your library card, shelves, bookmarks and highlights are saved in this browser only.</p>
          <p style={{ color: '#555' }}>Physical memory available to BookLy: plenty.</p>
        </div>
      </div>
      <div className="dialog-actions">
        <button className="btn default" onClick={() => close(winId)}>
          OK
        </button>
      </div>
    </div>
  );
}
