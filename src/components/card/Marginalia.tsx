import { authorName, shortTitle } from '../../lib/gutendex';
import { useLibrary } from '../../lib/store';
import { openers } from '../../lib/windows';

/** All highlights and notes as a Notepad document, grouped by book. */
export function Marginalia() {
  const highlights = useLibrary((s) => s.highlights);
  const books = useLibrary((s) => s.books);

  const byBook = new Map<number, typeof highlights>();
  for (const h of highlights) byBook.set(h.bookId, [...(byBook.get(h.bookId) ?? []), h]);

  const text =
    highlights.length === 0
      ? 'MARGINALIA.TXT\r\n==============\r\n\r\nNo highlights yet.\r\n\r\nSelect any passage while reading to highlight it\r\nor scribble a note in the margin.'
      : [...byBook.entries()]
          .map(([id, hs]) => {
            const b = books[id];
            const head = b ? `${shortTitle(b.title).toUpperCase()} — ${authorName(b)}` : `Book #${id}`;
            const body = hs
              .sort((a, b) => a.chapter - b.chapter || a.startPara - b.startPara || a.startOff - b.startOff)
              .map((h) => `  > "${h.text}"${h.note ? `\r\n    [note] ${h.note}` : ''}\r\n    (ch. ${h.chapter + 1})`)
              .join('\r\n\r\n');
            return `${head}\r\n${'='.repeat(Math.min(60, head.length))}\r\n\r\n${body}`;
          })
          .join('\r\n\r\n\r\n');

  const download = () => {
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Marginalia.txt';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <div className="menubar">
        <button onClick={download}>
          <u>F</u>ile → Save As…
        </button>
        <button onClick={() => navigator.clipboard?.writeText(text).catch(() => undefined)}>
          <u>E</u>dit → Copy All
        </button>
        <button onClick={() => openers.tip()}>
          <u>H</u>elp → Quote of the Day
        </button>
      </div>
      <div className="window-body">
        <div className="notepad">{text}</div>
      </div>
    </>
  );
}
