import { useEffect, useState } from 'react';
import { authorCatalogName, authorName, getBook, shortTitle } from '../../lib/gutendex';
import { daysLeft, isOverdue, useLibrary, type BookMeta } from '../../lib/store';
import { openers } from '../../lib/windows';
import { Cover } from '../common/Cover';
import { sfx } from '../../lib/sound';

const fmtDate = (t: number) =>
  new Date(t).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

export function BookDetail({ bookId }: { bookId: number }) {
  const cached = useLibrary((s) => s.books[bookId]);
  const shelf = useLibrary((s) => s.shelves[bookId]);
  const loan = useLibrary((s) => s.loans[bookId]);
  const progress = useLibrary((s) => s.progress[bookId]);
  const { borrow, wantToRead, returnBook, renew, removeFromShelf, remember } = useLibrary();
  const [book, setBook] = useState<BookMeta | undefined>(cached);
  const [error, setError] = useState<string | null>(null);
  const [justStamped, setJustStamped] = useState(false);

  useEffect(() => {
    if (cached) return;
    getBook(bookId)
      .then((b) => {
        setBook(b);
        remember(b);
      })
      .catch((e) => setError(e.message));
  }, [bookId, cached, remember]);

  if (!book) {
    return (
      <div className="window-body">
        {error ? <div className="empty">{error}</div> : <div className="hourglass"><span className="spinner" /> Pulling the card…</div>}
      </div>
    );
  }

  const read = () => {
    sfx.open();
    if (!loan) borrow(book);
    openers.reader(book.id, shortTitle(book.title));
  };

  return (
    <div className="window-body">
      <div className="scroll" style={{ background: '#e9e3cf', boxShadow: 'var(--sunken)' }}>
        <div className="detail">
          <div>
            <Cover book={book} />
            {progress && (
              <div style={{ marginTop: 10 }}>
                <div className="progress">
                  <div style={{ width: `${Math.round(progress.percent * 100)}%` }} />
                </div>
                <div style={{ marginTop: 4, textAlign: 'center' }}>{Math.round(progress.percent * 100)}% read</div>
              </div>
            )}
          </div>
          <div>
            <div className="index-card card-big" style={{ display: 'block' }}>
              <div className="call">PG {String(book.id).padStart(5, '0')}</div>
              <div className="author">{authorCatalogName(book)}</div>
              <div>
                <span className="title">{book.title}</span> / by {authorName(book)}.
              </div>
              <div className="meta">Project Gutenberg eBook #{book.id}. Language: {book.languages.join(', ')}.</div>
              {book.subjects.map((s, i) => (
                <div key={s} className="meta">
                  {i + 1}. {s}
                </div>
              ))}
              {book.bookshelves?.length > 0 && (
                <div className="meta">Shelved in: {book.bookshelves.map((b) => b.replace(/^Category: /, '')).join('; ')}</div>
              )}
              <div className="meta">Borrowed {book.download_count.toLocaleString()} times this month.</div>
              <span className="hole" />
            </div>

            <div className="actions">
              <button className="btn default" onClick={read}>
                📖 {progress ? 'Continue reading' : loan ? 'Open book' : 'Borrow & read'}
              </button>
              {!loan && (
                <button
                  className="btn"
                  onClick={() => {
                    sfx.stamp();
                    borrow(book);
                    setJustStamped(true);
                  }}
                >
                  Check out
                </button>
              )}
              {!loan && shelf !== 'want' && (
                <button className="btn" onClick={() => wantToRead(book)}>
                  Place a hold
                </button>
              )}
              {loan && (
                <>
                  <button className="btn" onClick={() => renew(book.id)}>
                    Renew
                  </button>
                  <button
                    className="btn"
                    onClick={() => {
                      sfx.stamp();
                      returnBook(book.id);
                    }}
                  >
                    Return
                  </button>
                </>
              )}
              {shelf && !loan && (
                <button className="btn" onClick={() => removeFromShelf(book.id)}>
                  Remove from shelf
                </button>
              )}
            </div>

            {loan && (
              <div className="due-slip">
                <h5>DATE DUE</h5>
                <table>
                  <tbody>
                    <tr>
                      <td>Checked out</td>
                      <td style={{ textAlign: 'right' }}>{fmtDate(loan.borrowedAt)}</td>
                    </tr>
                    <tr>
                      <td>Due back</td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`stamp ${justStamped ? 'thud' : ''}`}>{fmtDate(loan.dueAt)}</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Status</td>
                      <td style={{ textAlign: 'right' }}>
                        {isOverdue(loan)
                          ? 'OVERDUE — fine: $0.00 (we are digital)'
                          : `${daysLeft(loan)} day(s) left${loan.renewals ? ` · renewed ×${loan.renewals}` : ''}`}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
            {shelf === 'want' && !loan && (
              <p>
                <span className="stamp green">On hold for you</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
