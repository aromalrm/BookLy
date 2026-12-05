import { useState } from 'react';
import { authorName, shortTitle } from '../../lib/gutendex';
import { daysLeft, isOverdue, useLibrary, type Shelf } from '../../lib/store';
import { openers } from '../../lib/windows';
import { Cover } from '../common/Cover';
import { sfx } from '../../lib/sound';

const TABS: { id: Shelf; label: string; empty: string }[] = [
  { id: 'reading', label: 'Checked Out', empty: 'Nothing checked out. Visit the stacks and borrow something!' },
  { id: 'want', label: 'On Hold', empty: 'No holds yet. Place a hold on any catalog card to save it for later.' },
  { id: 'returned', label: 'Returned', empty: 'The book return is empty.' },
];

export function CatalogWindow({ tab: initialTab }: { tab?: string }) {
  const [tab, setTab] = useState<Shelf>((initialTab as Shelf) ?? 'reading');
  const { books, shelves, loans, progress } = useLibrary();
  const { renew, returnBook, borrow, removeFromShelf } = useLibrary();

  const ids = Object.entries(shelves)
    .filter(([, s]) => s === tab)
    .map(([id]) => Number(id))
    .filter((id) => books[id])
    .sort((a, b) => (progress[b]?.updatedAt ?? loans[b]?.borrowedAt ?? 0) - (progress[a]?.updatedAt ?? loans[a]?.borrowedAt ?? 0));

  const counts = (s: Shelf) => Object.values(shelves).filter((x) => x === s).length;
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <>
      <div className="window-body pad">
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t.id} className={`tab ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>
              {t.label} ({counts(t.id)})
            </button>
          ))}
        </div>
        <div className="tab-panel" style={{ padding: 4 }}>
          <div className="scroll sunken" style={{ background: '#e9e3cf' }}>
            {ids.length === 0 ? (
              <div className="empty">
                <p>{current.empty}</p>
                <button className="btn" onClick={() => openers.search()}>
                  Search the Stacks
                </button>
              </div>
            ) : (
              <div className="shelf-list">
                {ids.map((id) => {
                  const b = books[id];
                  const loan = loans[id];
                  const pr = progress[id];
                  return (
                    <div key={id} className="shelf-item">
                      <div style={{ cursor: 'pointer' }} onClick={() => openers.detail(id, shortTitle(b.title))}>
                        <Cover book={b} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="t">{shortTitle(b.title)}</div>
                        <div className="a">{authorName(b)}</div>
                        {pr && (
                          <div className="mini-progress" title={`${Math.round(pr.percent * 100)}%`}>
                            <div style={{ width: `${Math.round(pr.percent * 100)}%` }} />
                          </div>
                        )}
                        <div style={{ marginTop: 6 }}>
                          {loan ? (
                            isOverdue(loan) ? (
                              <span className="stamp">Overdue</span>
                            ) : (
                              <span className="stamp blue">Due in {daysLeft(loan)}d</span>
                            )
                          ) : tab === 'returned' && pr?.finished ? (
                            <span className="stamp green">Finished</span>
                          ) : null}
                        </div>
                      </div>
                      <div className="btns">
                        {tab === 'reading' && (
                          <>
                            <button className="btn small default" onClick={() => openers.reader(id, shortTitle(b.title))}>
                              {pr ? 'Continue' : 'Read'}
                            </button>
                            <button className="btn small" onClick={() => renew(id)}>
                              Renew
                            </button>
                            <button
                              className="btn small"
                              onClick={() => {
                                sfx.stamp();
                                returnBook(id);
                              }}
                            >
                              Return
                            </button>
                          </>
                        )}
                        {tab !== 'reading' && (
                          <>
                            <button
                              className="btn small default"
                              onClick={() => {
                                sfx.stamp();
                                borrow(b);
                                openers.reader(id, shortTitle(b.title));
                              }}
                            >
                              {tab === 'returned' ? 'Borrow again' : 'Check out'}
                            </button>
                            <button className="btn small" onClick={() => removeFromShelf(id)}>
                              Remove
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="statusbar">
        <div className="grow">{ids.length} item(s)</div>
        <div>Loan period: 21 days · renewals unlimited</div>
      </div>
    </>
  );
}
