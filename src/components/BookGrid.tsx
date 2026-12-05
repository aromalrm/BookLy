import { authorName, shortTitle, type Book } from '../lib/gutendex';
import { useLibrary, type BookMeta } from '../lib/store';
import { useUi } from '../lib/ui';
import { Cover } from './Cover';

const BADGE = { reading: '📖 reading', tbr: '🔖 tbr', finished: '✓ read' } as const;

export function BookTile({ book }: { book: Book | BookMeta }) {
  const shelf = useLibrary((s) => s.shelves[book.id]);
  const pct = useLibrary((s) => s.progress[book.id]?.percent);
  const remember = useLibrary((s) => s.remember);
  const openBook = useUi((s) => s.openBook);
  return (
    <button
      className="tile"
      onClick={() => {
        remember(book);
        openBook(book.id);
      }}
    >
      <div className="tile-cover">
        <Cover book={book} />
        {shelf && <span className={`badge ${shelf}`}>{BADGE[shelf]}</span>}
        {pct !== undefined && shelf === 'reading' && (
          <span className="tile-progress">
            <i style={{ width: `${Math.round(pct * 100)}%` }} />
          </span>
        )}
      </div>
      <div className="tile-title">{shortTitle(book.title)}</div>
      <div className="tile-author">{authorName(book)}</div>
    </button>
  );
}

export function BookGrid({ books }: { books: (Book | BookMeta)[] }) {
  return (
    <div className="grid">
      {books.map((b) => (
        <BookTile key={b.id} book={b} />
      ))}
    </div>
  );
}

export function SkeletonGrid({ n = 10 }: { n?: number }) {
  return (
    <div className="grid">
      {[...Array(n)].map((_, i) => (
        <div key={i} className="tile skeleton">
          <div className="tile-cover" />
          <div className="sk-line" />
          <div className="sk-line short" />
        </div>
      ))}
    </div>
  );
}
