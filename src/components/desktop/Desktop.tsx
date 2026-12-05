import { useEffect, useState } from 'react';
import { KIND_ICON, openers, useWindows, type WindowKind } from '../../lib/windows';
import { useLibrary } from '../../lib/store';
import { Icon, type IconName } from '../common/Icon';
import { Window } from './Window';
import { Taskbar } from './Taskbar';
import { sfx } from '../../lib/sound';
import { SearchWindow } from '../catalog/SearchWindow';
import { BookDetail } from '../catalog/BookDetail';
import { CatalogWindow } from '../card/CatalogWindow';
import { LibraryCard } from '../card/LibraryCard';
import { StatsWindow } from '../card/StatsWindow';
import { DailyQuote } from '../card/DailyQuote';
import { Marginalia } from '../card/Marginalia';
import { About } from '../card/About';
import { Reader } from '../reader/Reader';
import { DisplayProps } from '../reader/DisplayProps';
import { Dictionary } from '../reader/Dictionary';


function WindowContent({ kind, id, props }: { kind: WindowKind; id: string; props: Record<string, unknown> }) {
  switch (kind) {
    case 'search':
      return <SearchWindow initial={props as { search?: string; topic?: string }} />;
    case 'detail':
      return <BookDetail bookId={props.bookId as number} />;
    case 'reader':
      return <Reader bookId={props.bookId as number} winId={id} />;
    case 'catalog':
      return <CatalogWindow tab={props.tab as string | undefined} />;
    case 'card':
      return <LibraryCard />;
    case 'stats':
      return <StatsWindow />;
    case 'tip':
      return <DailyQuote winId={id} />;
    case 'marginalia':
      return <Marginalia />;
    case 'about':
      return <About winId={id} />;
    case 'display':
      return <DisplayProps winId={id} />;
    case 'define':
      return <Dictionary word={props.word as string} />;
  }
}

const DESK_ICONS: { label: string; icon: IconName; run: () => void }[] = [
  { label: 'Search the Stacks', icon: 'search', run: () => openers.search() },
  { label: 'Card Catalog', icon: 'catalog', run: () => openers.catalog() },
  { label: 'My Library Card', icon: 'card', run: () => openers.card() },
  { label: 'Marginalia.txt', icon: 'notepad', run: () => openers.marginalia() },
  { label: 'Reading Stats', icon: 'stats', run: () => openers.stats() },
  { label: 'Book Return', icon: 'bin', run: () => openers.catalog('returned') },
];

export function Desktop() {
  const windows = useWindows((s) => s.windows);
  const topZ = useWindows((s) => s.topZ);
  const scanlines = useLibrary((s) => s.prefs.scanlines);
  const loans = useLibrary((s) => s.loans);
  const books = useLibrary((s) => s.books);
  const progress = useLibrary((s) => s.progress);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    document.body.classList.toggle('scanlines', scanlines);
  }, [scanlines]);

  // Pick up where you left off: most recently read borrowed book.
  const current = Object.keys(loans)
    .map(Number)
    .filter((id) => books[id])
    .sort((a, b) => (progress[b]?.updatedAt ?? 0) - (progress[a]?.updatedAt ?? 0))[0];

  const activeId = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id;

  return (
    <>
      <main className="desktop" onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}>
        <div className="wallpaper-logo">
          <div className="big">
            Book<b>Ly</b> 95
          </div>
          <div className="tag">the public library, after hours</div>
        </div>

        <div className="desktop-icons">
          {DESK_ICONS.map((d) => (
            <button
              key={d.label}
              className="desk-icon"
              onClick={() => {
                // Single tap opens on touch screens; double-click on desktop.
                if (selected === d.label || window.matchMedia('(pointer: coarse)').matches) {
                  sfx.open();
                  d.run();
                } else setSelected(d.label);
              }}
              onDoubleClick={() => {
                sfx.open();
                d.run();
              }}
              onKeyDown={(e) => e.key === 'Enter' && d.run()}
            >
              <Icon name={d.icon} size={32} />
              <span>{d.label}</span>
            </button>
          ))}
        </div>

        {current !== undefined && (
          <div
            className="sticky"
            onClick={() => openers.reader(current, books[current].title)}
            role="button"
            tabIndex={0}
          >
            <h4>Don't forget!</h4>
            <p>
              Keep reading <b>{books[current].title.split(/[:;]/)[0]}</b>
              {progress[current] ? ` — ${Math.round(progress[current].percent * 100)}% done` : ''}
            </p>
          </div>
        )}

        {windows.map((w) => (
          <Window key={w.id} win={w} icon={KIND_ICON[w.kind]} active={w.id === activeId && w.z === topZ}>
            <WindowContent kind={w.kind} id={w.id} props={w.props} />
          </Window>
        ))}
      </main>
      <Taskbar activeId={activeId} />
    </>
  );
}
