import { useEffect, useState } from 'react';
import { authorName, getBook, shortTitle } from '../lib/gutendex';
import { useLibrary, type BookMeta } from '../lib/store';
import { useUi } from '../lib/ui';
import { go } from '../lib/router';
import { sfx } from '../lib/sfx';
import { Cover } from './Cover';
import { Modal } from './Modal';

const tidy = (s: string) => s.replace(/ -- /g, ' · ').replace(/^Category: /, '');

export function BookSheet({ id }: { id: number }) {
  const cached = useLibrary((s) => s.books[id]);
  const shelf = useLibrary((s) => s.shelves[id]);
  const progress = useLibrary((s) => s.progress[id]);
  const order = useLibrary((s) => s.order);
  const { shelve, unshelve, remember } = useLibrary();
  const { openBook, toast, setOrderOpen } = useUi();
  const [book, setBook] = useState<BookMeta | undefined>(cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cached) return setBook(cached);
    getBook(id)
      .then((b) => {
        setBook(b);
        remember(b);
      })
      .catch((e) => setError(e.message));
  }, [id, cached, remember]);

  const close = () => openBook(null);

  const read = () => {
    if (!book) return;
    sfx.pop();
    if (shelf !== 'reading') shelve(book, 'reading');
    close();
    go({ page: 'read', id: book.id });
    if (!order) setTimeout(() => setOrderOpen(true), 400);
  };

  const tags = book ? [...new Set([...book.subjects, ...(book.bookshelves ?? [])].map(tidy))].slice(0, 6) : [];

  return (
    <Modal onClose={close} label={book ? shortTitle(book.title) : 'Book'} className="book-sheet">
      {!book ? (
        <div className="loading">{error ?? 'pulling it off the shelf…'}</div>
      ) : (
        <div className="bs">
          <div className="bs-cover">
            <Cover book={book} />
          </div>
          <div className="bs-info">
            <p className="eyebrow">#{book.id} · {book.download_count.toLocaleString()} reads this month</p>
            <h2>{shortTitle(book.title)}</h2>
            {book.title !== shortTitle(book.title) && <p className="bs-sub">{book.title.slice(shortTitle(book.title).length).replace(/^[:;]\s*/, '')}</p>}
            <p className="bs-author">by {authorName(book)}</p>
            <div className="tags">
              {tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            {progress && (
              <div className="bs-progress">
                <div className="bar">
                  <i style={{ width: `${Math.round(progress.percent * 100)}%` }} />
                </div>
                <span>{progress.finished ? 'finished ✓' : `${Math.round(progress.percent * 100)}% read`}</span>
              </div>
            )}
            <div className="bs-actions">
              <button className="btn primary" onClick={read}>
                {progress ? 'keep reading' : 'start reading'} ☕
              </button>
              {shelf !== 'tbr' && shelf !== 'reading' && (
                <button
                  className="btn"
                  onClick={() => {
                    shelve(book, 'tbr');
                    toast('added to your TBR pile', '🔖');
                  }}
                >
                  + tbr
                </button>
              )}
              {shelf === 'reading' && (
                <button
                  className="btn"
                  onClick={() => {
                    shelve(book, 'finished');
                    toast('another one read. iconic.', '🏆');
                  }}
                >
                  mark as read
                </button>
              )}
              {shelf && (
                <button className="btn ghost" onClick={() => unshelve(book.id)}>
                  remove from shelf
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
