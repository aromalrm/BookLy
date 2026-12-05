import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { authorName, getBook, shortTitle } from '../../lib/gutendex';
import { minutesLeftInChapter, parseBook, percentAt, type ParsedBook } from '../../lib/bookText';
import { loadText } from '../../lib/storage';
import { todayKey, useLibrary, type Highlight, type ReaderTheme } from '../../lib/store';
import { openers, useWindows } from '../../lib/windows';
import { sfx } from '../../lib/sound';
import { comparePos, domToPos, segmentParagraph, type Pos } from './selection';

const GAP = 64;
export const OPEN_KEY = 'bookly95:open-reader';

type Popover =
  | { kind: 'selection'; x: number; y: number; start: Pos; end: Pos; text: string }
  | { kind: 'highlight'; x: number; y: number; hl: Highlight }
  | { kind: 'note'; x: number; y: number; hl: Highlight; draft: string };

const Paragraph = memo(function Paragraph({
  text,
  index,
  highlights,
}: {
  text: string;
  index: number;
  highlights: Highlight[];
}) {
  const segs = segmentParagraph(text, index, highlights);
  return (
    <p data-p={index} className={text.includes('\n') ? 'verse' : undefined}>
      {segs.map((s, i) =>
        s.hl ? (
          <mark key={i} data-hl={s.hl.id} className={s.hl.note ? 'noted' : undefined} title={s.hl.note}>
            {s.text}
          </mark>
        ) : (
          s.text
        ),
      )}
    </p>
  );
});

export function Reader({ bookId, winId }: { bookId: number; winId: string }) {
  const meta = useLibrary((s) => s.books[bookId]);
  const prefs = useLibrary((s) => s.prefs);
  const allHighlights = useLibrary((s) => s.highlights);
  const pagesToday = useLibrary((s) => s.pagesByDay[todayKey()] ?? 0);
  const { saveProgress, logPage, addHighlight, updateHighlight, removeHighlight, setPrefs, remember, borrow } =
    useLibrary();
  const isTop = useWindows((s) => {
    const w = s.windows.find((x) => x.id === winId);
    return !!w && !w.minimized && w.z === s.topZ;
  });

  const [book, setBook] = useState<ParsedBook | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [chapter, setChapter] = useState(() => useLibrary.getState().progress[bookId]?.chapter ?? 0);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [showToc, setShowToc] = useState(() => window.innerWidth > 1100);
  const [pop, setPop] = useState<Popover | null>(null);
  const [anchorPara, setAnchorPara] = useState(0);

  const viewportRef = useRef<HTMLDivElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // Where to land after the next layout: a paragraph, the chapter end, or keep the current anchor.
  const pending = useRef<number | 'end' | null>(useLibrary.getState().progress[bookId]?.para ?? 0);
  const anchor = useRef(0);

  // ── Load the text ──
  useEffect(() => {
    let cancelled = false;
    setError(null);
    (async () => {
      try {
        let m = useLibrary.getState().books[bookId];
        if (!m) {
          m = await getBook(bookId);
          remember(m);
        }
        if (!useLibrary.getState().loans[bookId]) borrow(m);
        const raw = await loadText(bookId, m.formats);
        if (cancelled) return;
        const parsed = parseBook(raw);
        setBook(parsed);
        setChapter((c) => Math.min(c, parsed.chapters.length - 1));
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bookId, attempt, remember, borrow]);

  // Remember the open book so a reload drops you straight back into it.
  useEffect(() => {
    localStorage.setItem(OPEN_KEY, String(bookId));
    return () => {
      if (localStorage.getItem(OPEN_KEY) === String(bookId)) localStorage.removeItem(OPEN_KEY);
    };
  }, [bookId]);

  useEffect(() => {
    if (meta) useWindows.getState().setTitle(winId, `${shortTitle(meta.title)} - Reading Room`);
  }, [meta, winId]);

  // ── Track viewport size ──
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setSize((s) => (Math.abs(s.w - width) > 1 || Math.abs(s.h - height) > 1 ? { w: width, h: height } : s));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [book]);

  const cols = size.w >= 900 ? 2 : 1;
  const stride = size.w + GAP;

  const chapterHighlights = useMemo(
    () => allHighlights.filter((h) => h.bookId === bookId && h.chapter === chapter),
    [allHighlights, bookId, chapter],
  );

  const pageOfPara = useCallback(
    (para: number) => {
      const cols = colsRef.current;
      const el = cols?.querySelector<HTMLElement>(`p[data-p="${para}"]`);
      if (!cols || !el || !stride) return 0;
      const rect = el.getClientRects()[0];
      if (!rect) return 0;
      const rel = rect.left - cols.getBoundingClientRect().left;
      return Math.max(0, Math.floor((rel + 2) / stride));
    },
    [stride],
  );

  const firstParaOnPage = useCallback(
    (pg: number) => {
      const cols = colsRef.current;
      if (!cols || !stride) return 0;
      const left = cols.getBoundingClientRect().left;
      const lo = pg * stride - 2;
      const hi = (pg + 1) * stride - 2;
      for (const el of cols.querySelectorAll<HTMLElement>('p[data-p]')) {
        for (const r of el.getClientRects()) {
          const rel = r.left - left;
          if (rel >= lo && rel < hi) return Number(el.dataset.p);
        }
      }
      return 0;
    },
    [stride],
  );

  // ── Paginate: measure columns, then land on the right page ──
  useLayoutEffect(() => {
    const cols = colsRef.current;
    if (!book || !cols || !size.w) return;
    const total = Math.max(1, Math.round((cols.scrollWidth + GAP) / stride));
    setPageCount(total);
    const target = pending.current;
    pending.current = null;
    let pg: number;
    if (target === 'end') pg = total - 1;
    else pg = pageOfPara(target ?? anchor.current);
    setPage(Math.min(total - 1, pg));
  }, [book, chapter, size, prefs.fontSize, prefs.lineHeight, prefs.font, prefs.margin, stride, pageOfPara]);

  // ── After each page settles, remember where we are ──
  useEffect(() => {
    if (!book || !size.w) return;
    const para = firstParaOnPage(page);
    anchor.current = para;
    setAnchorPara(para);
    const atEnd = chapter === book.chapters.length - 1 && page >= pageCount - 1;
    const percent = atEnd ? 1 : percentAt(book, chapter, para);
    const prev = useLibrary.getState().progress[bookId];
    saveProgress(bookId, { chapter, para, percent, finished: prev?.finished || atEnd });
  }, [book, chapter, page, pageCount, size.w, bookId, firstParaOnPage, saveProgress]);

  const flip = (dir: 1 | -1) => {
    colsRef.current?.animate(
      [{ opacity: 0.25, transform: `translateX(${-page * stride + dir * -12}px)` }, {}],
      { duration: 160, easing: 'steps(3)' },
    );
  };

  const next = useCallback(() => {
    if (!book) return;
    setPop(null);
    if (page < pageCount - 1) {
      setPage(page + 1);
    } else if (chapter < book.chapters.length - 1) {
      pending.current = 0;
      anchor.current = 0;
      setChapter(chapter + 1);
    } else return;
    sfx.page();
    logPage();
    flip(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, page, pageCount, chapter, logPage]);

  const prev = useCallback(() => {
    if (!book) return;
    setPop(null);
    if (page > 0) setPage(page - 1);
    else if (chapter > 0) {
      pending.current = 'end';
      setChapter(chapter - 1);
    } else return;
    sfx.page();
    flip(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, page, chapter]);

  const goChapter = (i: number) => {
    pending.current = 0;
    anchor.current = 0;
    setPop(null);
    setChapter(i);
    if (window.innerWidth <= 720) setShowToc(false);
  };

  // Keyboard paging when this window is on top.
  useEffect(() => {
    if (!isTop) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key === 'Escape') setPop(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isTop, next, prev]);

  // Swipe on touch screens.
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, t: Date.now() };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s || !window.getSelection()?.isCollapsed) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - s.y) && Date.now() - s.t < 600) {
      if (dx < 0) next();
      else prev();
    }
  };

  // ── Selection → highlight popover ──
  const relPoint = (r: DOMRect) => {
    const root = rootRef.current!.getBoundingClientRect();
    const x = Math.min(Math.max(8, r.left - root.left), root.width - 260);
    const below = r.bottom - root.top + 8;
    const y = below + 150 > root.height ? Math.max(8, r.top - root.top - 150) : below;
    return { x, y };
  };

  const onMouseUp = () => {
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount || !colsRef.current) return;
      const range = sel.getRangeAt(0);
      if (!colsRef.current.contains(range.commonAncestorContainer)) return;
      const a = domToPos(range.startContainer, range.startOffset);
      const b = domToPos(range.endContainer, range.endOffset);
      if (!a || !b) return;
      const [start, end] = comparePos(a, b) <= 0 ? [a, b] : [b, a];
      const text = sel.toString().trim();
      if (!text) return;
      setPop({ kind: 'selection', ...relPoint(range.getBoundingClientRect()), start, end, text });
    }, 0);
  };

  const onColumnsClick = (e: React.MouseEvent) => {
    const mark = (e.target as HTMLElement).closest<HTMLElement>('mark[data-hl]');
    if (!mark || !window.getSelection()?.isCollapsed) return;
    const hl = useLibrary.getState().highlights.find((h) => h.id === mark.dataset.hl);
    if (hl) setPop({ kind: 'highlight', ...relPoint(mark.getBoundingClientRect()), hl });
  };

  const makeHighlight = (withNote: boolean) => {
    if (pop?.kind !== 'selection') return;
    const hl = addHighlight({
      bookId,
      chapter,
      startPara: pop.start.para,
      startOff: pop.start.off,
      endPara: pop.end.para,
      endOff: pop.end.off,
      text: pop.text,
    });
    window.getSelection()?.removeAllRanges();
    setPop(withNote ? { kind: 'note', x: pop.x, y: pop.y, hl, draft: '' } : null);
  };

  // ── Render ──
  const themeClass: ReaderTheme = prefs.theme;
  const chap = book?.chapters[chapter];
  const isLast = book ? chapter === book.chapters.length - 1 : false;
  const percent = book ? (isLast && page >= pageCount - 1 ? 1 : percentAt(book, chapter, anchorPara)) : 0;
  const minsLeft = book ? minutesLeftInChapter(book, chapter, anchorPara) : 0;
  const goalPct = Math.min(100, Math.round((pagesToday / Math.max(1, prefs.dailyGoal)) * 100));

  return (
    <>
      <div className="toolbar">
        <button className={`btn small ${showToc ? 'active' : ''}`} onClick={() => setShowToc((v) => !v)}>
          ☰ Contents
        </button>
        <div className="sep" />
        <button className="btn small" onClick={prev} disabled={!book} aria-label="Previous page">
          ◀ Prev
        </button>
        <button className="btn small" onClick={next} disabled={!book} aria-label="Next page">
          Next ▶
        </button>
        <div className="sep" />
        <select
          value={prefs.theme}
          onChange={(e) => setPrefs({ theme: e.target.value as ReaderTheme })}
          aria-label="Reader theme"
        >
          <option value="paper">Paper</option>
          <option value="sepia">Sepia</option>
          <option value="crt">Green Screen</option>
          <option value="amber">Amber Terminal</option>
        </select>
        <button className="btn small" onClick={() => setPrefs({ fontSize: Math.max(12, prefs.fontSize - 1) })}>
          A−
        </button>
        <button className="btn small" onClick={() => setPrefs({ fontSize: Math.min(32, prefs.fontSize + 1) })}>
          A+
        </button>
        <button className="btn small" onClick={() => openers.display()}>
          Display…
        </button>
        <div className="sep" />
        <button className="btn small" onClick={() => openers.marginalia()}>
          ✎ Marginalia
        </button>
        {meta && (
          <button className="btn small" onClick={() => openers.detail(bookId, shortTitle(meta.title))}>
            Due slip
          </button>
        )}
      </div>

      <div className="window-body">
        <div
          ref={rootRef}
          className={`reader ${themeClass} font-${prefs.font}`}
          style={
            {
              '--r-size': `${prefs.fontSize}px`,
              '--r-lh': prefs.lineHeight,
              '--r-margin': `${prefs.margin}px`,
            } as React.CSSProperties
          }
        >
          {showToc && book && (
            <nav className="toc" aria-label="Table of contents">
              <div className="scroll sunken">
                <ul>
                  {book.chapters.map((c, i) => (
                    <li key={i}>
                      <button className={i === chapter ? 'on' : ''} onClick={() => goChapter(i)} title={c.title}>
                        <span>{c.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          )}

          <div className="page-frame">
            {error ? (
              <div className="empty" style={{ margin: 'auto' }}>
                <p>
                  <b>This book could not be retrieved from the stacks.</b>
                </p>
                <p>{error}</p>
                <button className="btn" onClick={() => setAttempt((a) => a + 1)}>
                  Retry
                </button>
              </div>
            ) : !book || !chap ? (
              <div className="hourglass" style={{ margin: 'auto' }}>
                <span className="spinner" /> Fetching from the stacks…
              </div>
            ) : (
              <>
                <div className="running-head">
                  <span>{meta ? authorName(meta) : ''}</span>
                  <span>{chap.title}</span>
                </div>
                <div
                  className="page-viewport"
                  ref={viewportRef}
                  onTouchStart={onTouchStart}
                  onTouchEnd={onTouchEnd}
                >
                  <button className="page-nav prev" onClick={prev} tabIndex={-1} aria-hidden>
                    ‹
                  </button>
                  <div
                    ref={colsRef}
                    className="page-columns"
                    onMouseUp={onMouseUp}
                    onClick={onColumnsClick}
                    style={{
                      width: size.w || '100%',
                      columnCount: cols,
                      columnGap: GAP,
                      transform: `translateX(${-page * stride}px)`,
                    }}
                  >
                    <h2 className={chapter === 0 && /^(Front Matter|Full Text|Part 1)$/.test(chap.title) ? 'plain' : undefined}>
                      {chap.title}
                    </h2>
                    {chap.paragraphs.map((p, i) => (
                      <Paragraph key={`${chapter}-${i}`} text={p} index={i} highlights={chapterHighlights} />
                    ))}
                    <div className="chapter-end">{isLast ? '~ THE END ~' : '* * *'}</div>
                  </div>
                  <button className="page-nav next" onClick={next} tabIndex={-1} aria-hidden>
                    ›
                  </button>
                </div>
                <div className="folio">
                  — {page + 1} / {pageCount} —
                </div>
              </>
            )}

            {pop && <PopoverView pop={pop} setPop={setPop} makeHighlight={makeHighlight} update={updateHighlight} remove={removeHighlight} />}
          </div>
        </div>
      </div>

      <div className="statusbar">
        <div className="grow">
          {book ? `Ch. ${chapter + 1}/${book.chapters.length} · Page ${page + 1} of ${pageCount}` : 'Loading…'}
        </div>
        <div className="hide-narrow">{book ? `~${minsLeft} min left in chapter` : ''}</div>
        <div>{Math.round(percent * 100)}% of book</div>
        <div className="goal-meter hide-narrow" title={`${pagesToday} of ${prefs.dailyGoal} pages today`}>
          Goal
          <div className="progress">
            <div style={{ width: `${goalPct}%` }} />
          </div>
        </div>
      </div>
    </>
  );
}

function PopoverView({
  pop,
  setPop,
  makeHighlight,
  update,
  remove,
}: {
  pop: Popover;
  setPop: (p: Popover | null) => void;
  makeHighlight: (withNote: boolean) => void;
  update: (id: string, patch: Partial<Highlight>) => void;
  remove: (id: string) => void;
}) {
  const style = { left: pop.x, top: pop.y };
  if (pop.kind === 'note') {
    return (
      <div className="popover" style={style} onMouseUp={(e) => e.stopPropagation()}>
        <div style={{ padding: '4px 4px 6px' }}>Note in the margin:</div>
        <textarea
          autoFocus
          value={pop.draft}
          onChange={(e) => setPop({ ...pop, draft: e.target.value })}
          placeholder="Scribble something…"
        />
        <div className="dialog-actions" style={{ marginTop: 6 }}>
          <button
            className="btn small default"
            onClick={() => {
              update(pop.hl.id, { note: pop.draft.trim() || undefined });
              setPop(null);
            }}
          >
            OK
          </button>
          <button className="btn small" onClick={() => setPop(null)}>
            Cancel
          </button>
        </div>
      </div>
    );
  }
  if (pop.kind === 'highlight') {
    return (
      <div className="popover" style={style}>
        {pop.hl.note && (
          <div style={{ padding: '4px 8px', maxWidth: 260, fontStyle: 'italic' }}>“{pop.hl.note}”</div>
        )}
        <button onClick={() => setPop({ kind: 'note', x: pop.x, y: pop.y, hl: pop.hl, draft: pop.hl.note ?? '' })}>
          ✎ {pop.hl.note ? 'Edit note' : 'Add note'}
        </button>
        <button
          onClick={() => {
            remove(pop.hl.id);
            setPop(null);
          }}
        >
          ✕ Erase highlight
        </button>
        <button onClick={() => setPop(null)}>Close</button>
      </div>
    );
  }
  const single = /^[A-Za-z'-]+$/.test(pop.text) && pop.text.length < 30;
  return (
    <div className="popover" style={style} onMouseUp={(e) => e.stopPropagation()}>
      <button onClick={() => makeHighlight(false)}>
        <span style={{ background: '#ffe600', width: 12, height: 12, display: 'inline-block' }} /> Highlight
      </button>
      <button onClick={() => makeHighlight(true)}>✎ Highlight + note…</button>
      {single && (
        <button
          onClick={() => {
            openers.define(pop.text.toLowerCase());
            setPop(null);
          }}
        >
          📕 Look up “{pop.text}”
        </button>
      )}
      <button
        onClick={() => {
          navigator.clipboard?.writeText(pop.text).catch(() => undefined);
          setPop(null);
        }}
      >
        ⎘ Copy
      </button>
    </div>
  );
}
