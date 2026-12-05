import { authorCatalogName, shortTitle, type Book } from '../../lib/gutendex';
import { useLibrary, isOverdue, type BookMeta } from '../../lib/store';
import { openers } from '../../lib/windows';
import { Cover } from '../common/Cover';
import { sfx } from '../../lib/sound';

/** A typed 3x5 library catalog card. */
export function CatalogCard({ book }: { book: Book | BookMeta }) {
  const shelf = useLibrary((s) => s.shelves[book.id]);
  const loan = useLibrary((s) => s.loans[book.id]);
  const remember = useLibrary((s) => s.remember);
  const subjects = book.subjects
    .map((s) => s.replace(/ -- Fiction$/, ''))
    .slice(0, 2)
    .join('; ');

  return (
    <button
      className="index-card"
      onClick={() => {
        sfx.click();
        remember(book);
        openers.detail(book.id, shortTitle(book.title));
      }}
    >
      <div className="body">
        <div className="call single">PG {String(book.id).padStart(5, '0')}</div>
        <div className="author single">{authorCatalogName(book)}</div>
        <div className="title">{book.title}</div>
        {subjects && <div className="meta">{subjects}</div>}
        <div className="meta single">
          {book.languages.join(', ').toUpperCase()} · {book.download_count.toLocaleString()} borrows
        </div>
      </div>
      <div className="thumb">
        <Cover book={book} />
      </div>
      <span className="hole" />
      {loan ? (
        <span className={`stamp ${isOverdue(loan) ? '' : 'blue'}`}>{isOverdue(loan) ? 'Overdue' : 'Checked out'}</span>
      ) : shelf === 'want' ? (
        <span className="stamp green">On hold</span>
      ) : shelf === 'returned' ? (
        <span className="stamp blue">Returned</span>
      ) : null}
    </button>
  );
}
