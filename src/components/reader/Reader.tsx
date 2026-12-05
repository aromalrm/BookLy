import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { authorName, getBook, shortTitle } from '../../lib/gutendex';
import { minutesLeftInChapter, parseBook, percentAt, type ParsedBook } from '../../lib/bookText';
import { loadText } from '../../lib/storage';
import { useLibrary, type Highlight } from '../../lib/store';
import { foodById } from '../../lib/menu';
import { href } from '../../lib/router';
import { useUi } from '../../lib/ui';
import { sfx } from '../../lib/sfx';
import { Cup } from '../Cup';
import { ReaderSettings } from './ReaderSettings';
import { comparePos, domToPos, segmentParagraph, type Pos } from './selection';

const GAP = 72;

type Popover =
  | { kind: 'selection'; x: number; y: number; start: Pos; end: Pos; text: string }
  | { kind: 'highlight'; x: number; y: number; hl: Highlight }
  | { kind: 'note'; x: number; y: number; hl: Highlight; draft: string };

const Paragraph = memo(function Paragraph({ text, index, highlights }: { text: string; index: number; highlights: Highlight[] }) {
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

export function Reader({ bookId }: { bookId: number }) {
  const meta = useLibrary((s) => s.books[bookId]);
  const prefs = useLibrary((s) => s.prefs);
  const order = useLibrary((s) => s.order);
  const allHighlights = useLibrary((s) => s.highlights);
  const { saveProgress, turnPage, addHighlight, updateHighlight, removeHighlight, remember, shelve } = useLibrary();
  const { toast, setOrderOpen, setMixerOpen, setDefine } = useUi();
  const modalOpen = useUi((s) => s.orderOpen || s.mixerOpen || !!s.define || s.bookSheet !== null);

  const [book, setBook] = useState<ParsedBook | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [chapter, setChapter] = useState(() => useLibrary.getState().progress[bookId]?.chapter ?? 0);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [winW, setWinW] = useState(window.innerWidth);
  const [showToc, setShowToc] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [pop, setPop] = useState<Popover | null>(null);
  const [anchorPara, setAnchorPara] = useState(0);

  const viewportRef = useRef<HTMLDivElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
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
        if (!useLibrary.getState().shelves[bookId]) shelve(m, 'reading');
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
  }, [bookId, attempt, remember, shelve]);

  useEffect(() => {
    if (meta) document.title = `${shortTitle(meta.title)} · bookly café`;
    return () => {
      document.title = 'bookly café';
    };
  }, [meta]);

  useEffect(() => {
    const on = () => setWinW(window.innerWidth);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  // ── Track the page area ──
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

  const spread = winW >= 1180;
  const cols = spread && size.w > prefs.width * 1.3 ? 2 : 1;
  const stride = size.w + GAP;

  const chapterHighlights = useMemo(
    () => allHighlights.filter((h) => h.bookId === bookId && h.chapter === chapter),
    [allHighlights, bookId, chapter],
  );

  const pageOfPara = useCallback(
    (para: number) => {
      const c = colsRef.current;
      const el = c?.querySelector<HTMLElement>(`p[data-p="${para}"]`);
      if (!c || !el || !stride) return 0;
      const rect = el.getClientRects()[0];
      if (!rect) return 0;
      return Math.max(0, Math.floor((rect.left - c.getBoundingClientRect().left + 2) / stride));
    },
    [stride],
  );

  const firstParaOnPage = useCallback(
    (pg: number) => {
      const c = colsRef.current;
      if (!c || !stride) return 0;
      const left = c.getBoundingClientRect().left;
      const lo = pg * stride - 2;
      const hi = (pg + 1) * stride - 2;
      for (const el of c.querySelectorAll<HTMLElement>('p[data-p]')) {
        for (const r of el.getClientRects()) {
          const rel = r.left - left;
          if (rel >= lo && rel < hi) return Number(el.dataset.p);
        }
      }
      return 0;
    },
    [stride],
  );

  // ── Paginate ──
  useLayoutEffect(() => {
    const c = colsRef.current;
    if (!book || !c || !size.w) return;
    const total = Math.max(1, Math.round((c.scrollWidth + GAP) / stride));
    setPageCount(total);
    const target = pending.current;
    pending.current = null;
    const pg = target === 'end' ? total - 1 : pageOfPara(target ?? anchor.current);
    setPage(Math.min(total - 1, pg));
  }, [book, chapter, size, cols, prefs.fontSize, prefs.lineHeight, prefs.font, stride, pageOfPara]);

  // ── Remember where we are ──
  useEffect(() => {
    if (!book || !size.w) return;
    const para = firstParaOnPage(page);
    anchor.current = para;
    setAnchorPara(para);
    const atEnd = chapter === book.chapters.length - 1 && page >= pageCount - 1;
    const prev = useLibrary.getState().progress[bookId];
    if (atEnd && !prev?.finished) {
      toast('you finished it!! main character behaviour', '🏆');
      sfx.ding();
    }
    saveProgress(bookId, { chapter, para, percent: atEnd ? 1 : percentAt(book, chapter, para), finished: prev?.finished || atEnd });
  }, [book, chapter, page, pageCount, size.w, bookId, firstParaOnPage, saveProgress, toast]);

  const flip = (dir: 1 | -1) => {
    colsRef.current?.animate([{ opacity: 0.35, transform: `translateX(${-page * stride + dir * -18}px)` }, {}], {
      duration: 260,
      easing: 'cubic-bezier(.2,.8,.2,1)',
    });
  };

  const sip = () => {
    if (turnPage()) toast('cup’s empty! tap your drink for a refill', '🫗');
  };

  const next = useCallback(() => {
    if (!book) return;
    setPop(null);
    if (page < pageCount - 1) setPage(page + 1);
    else if (chapter < book.chapters.length - 1) {
      pending.current = 0;
      anchor.current = 0;
      setChapter(chapter + 1);
    } else return;
    sfx.page();
    sip();
    flip(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, page, pageCount, chapter]);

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
    setShowToc(false);
  };

  useEffect(() => {
    if (modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key === 'Escape') {
        setPop(null);
        setShowToc(false);
        setShowSettings(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, next, prev]);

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
    const root = bookRef.current!.getBoundingClientRect();
    const x = Math.min(Math.max(8, r.left - root.left), root.width - 250);
    const below = r.bottom - root.top + 10;
    const y = below + 170 > root.height ? Math.max(8, r.top - root.top - 170) : below;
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
    sfx.pop();
    window.getSelection()?.removeAllRanges();
    setPop(withNote ? { kind: 'note', x: pop.x, y: pop.y, hl, draft: '' } : null);
  };

  const chap = book?.chapters[chapter];
  const isLast = book ? chapter === book.chapters.length - 1 : false;
  const percent = book ? (isLast && page >= pageCount - 1 ? 1 : percentAt(book, chapter, anchorPara)) : 0;
  const minsLeft = book ? minutesLeftInChapter(book, chapter, anchorPara) : 0;
  const food = foodById(order?.food);
  const bookWidth = spread ? prefs.width * 2 + GAP + 120 : prefs.width + 120;

  return (
    <main className={`reader theme-${prefs.theme} font-${prefs.font}`}>
      <header className="reader-bar">
        <a className="icon-btn" href={href({ page: 'cafe' })} aria-label="Back to the café">
          ←
        </a>
        <button className={`icon-btn ${showToc ? 'on' : ''}`} onClick={() => setShowToc((v) => !v)} aria-label="Contents" disabled={!book}>
          ☰
        </button>
        <div className="reader-title">
          <b>{meta ? shortTitle(meta.title) : 'loading…'}</b>
          <span>{chap?.title ?? (meta ? authorName(meta) : '')}</span>
        </div>
        <button className="icon-btn" onClick={() => setMixerOpen(true)} aria-label="Vibe mixer">
          🎧
        </button>
        <button className={`icon-btn ${showSettings ? 'on' : ''}`} onClick={() => setShowSettings((v) => !v)} aria-label="Reading settings">
          Aa
        </button>
      </header>

      {showSettings && <ReaderSettings onClose={() => setShowSettings(false)} />}

      {showToc && book && (
        <>
          <div className="drawer-scrim" onClick={() => setShowToc(false)} />
          <nav className="toc" aria-label="Table of contents">
            <p className="eyebrow">contents</p>
            <ul>
              {book.chapters.map((c, i) => (
                <li key={i}>
                  <button className={i === chapter ? 'on' : ''} onClick={() => goChapter(i)}>
                    <span className="toc-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="toc-t">{c.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}

      <div className="stage">
        <div className="book" ref={bookRef} style={{ maxWidth: bookWidth }}>
          {error ? (
            <div className="book-msg">
              <span className="big-emoji">🫖</span>
              <p>couldn’t get this one off the shelf.</p>
              <p className="muted small">{error}</p>
              <button className="btn" onClick={() => setAttempt((a) => a + 1)}>
                try again
              </button>
            </div>
          ) : !book || !chap ? (
            <div className="book-msg">
              <div className="pour" aria-hidden />
              <p>brewing your book…</p>
            </div>
          ) : (
            <>
              <div className="page-viewport" ref={viewportRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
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
                    ['--r-size' as string]: `${prefs.fontSize}px`,
                    ['--r-lh' as string]: prefs.lineHeight,
                  }}
                >
                  <h2 className={chapter === 0 && /^(Front Matter|Full Text|Part 1)$/.test(chap.title) ? 'plain' : undefined}>
                    {!/^(chapter|part|book|stave|letter|act|volume|section)\b/i.test(chap.title) && <small>chapter {chapter + 1}</small>}
                    {chap.title}
                  </h2>
                  {chap.paragraphs.map((p, i) => (
                    <Paragraph key={`${chapter}-${i}`} text={p} index={i} highlights={chapterHighlights} />
                  ))}
                  <div className="chapter-end">{isLast ? '♡ the end ♡' : '☕'}</div>
                </div>
              </div>
              <button className="turn prev" onClick={prev} aria-label="Previous page" disabled={chapter === 0 && page === 0}>
                ‹
              </button>
              <button className="turn next" onClick={next} aria-label="Next page" disabled={isLast && page >= pageCount - 1}>
                ›
              </button>
            </>
          )}
          {pop && (
            <PopoverView
              pop={pop}
              setPop={setPop}
              makeHighlight={makeHighlight}
              update={updateHighlight}
              remove={removeHighlight}
              define={(w) => {
                setDefine(w);
                setPop(null);
              }}
            />
          )}
        </div>
      </div>

      <footer className="table">
        <button className="table-cup" onClick={() => setOrderOpen(true)} aria-label={order ? 'Your drink, tap for a refill' : 'Order a drink'}>
          {order ? <Cup drink={order.drink} level={order.level} size={58} /> : <span className="empty-coaster">+ ☕</span>}
          {food && <span className="table-food">{food.emoji}</span>}
        </button>
        <div className="table-progress">
          <div className="bar">
            <i style={{ width: `${percent * 100}%` }} />
          </div>
          <div className="table-meta">
            <span>
              page {page + 1}/{pageCount} · ch {chapter + 1}
              {book ? `/${book.chapters.length}` : ''}
            </span>
            <span>{minsLeft} min left in chapter</span>
            <span>{Math.round(percent * 100)}%</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

function PopoverView({
  pop,
  setPop,
  makeHighlight,
  update,
  remove,
  define,
}: {
  pop: Popover;
  setPop: (p: Popover | null) => void;
  makeHighlight: (withNote: boolean) => void;
  update: (id: string, patch: Partial<Highlight>) => void;
  remove: (id: string) => void;
  define: (w: string) => void;
}) {
  const style = { left: pop.x, top: pop.y };
  if (pop.kind === 'note') {
    return (
      <div className="popover note-pop" style={style} onMouseUp={(e) => e.stopPropagation()}>
        <p className="eyebrow">margin note</p>
        <textarea autoFocus value={pop.draft} onChange={(e) => setPop({ ...pop, draft: e.target.value })} placeholder="this line ate…" />
        <div className="pop-actions">
          <button className="btn ghost small" onClick={() => setPop(null)}>
            cancel
          </button>
          <button
            className="btn primary small"
            onClick={() => {
              update(pop.hl.id, { note: pop.draft.trim() || undefined });
              setPop(null);
            }}
          >
            save
          </button>
        </div>
      </div>
    );
  }
  if (pop.kind === 'highlight') {
    return (
      <div className="popover" style={style}>
        {pop.hl.note && <p className="pop-note">✎ {pop.hl.note}</p>}
        <button onClick={() => setPop({ kind: 'note', x: pop.x, y: pop.y, hl: pop.hl, draft: pop.hl.note ?? '' })}>
          ✎ {pop.hl.note ? 'edit note' : 'add a note'}
        </button>
        <button
          onClick={() => {
            remove(pop.hl.id);
            setPop(null);
          }}
        >
          ✕ remove highlight
        </button>
      </div>
    );
  }
  const single = /^[A-Za-z'-]+$/.test(pop.text) && pop.text.length < 30;
  return (
    <div className="popover" style={style} onMouseUp={(e) => e.stopPropagation()}>
      <button onClick={() => makeHighlight(false)}>
        <span className="hl-dot" /> highlight
      </button>
      <button onClick={() => makeHighlight(true)}>✎ highlight + note</button>
      {single && <button onClick={() => define(pop.text.toLowerCase())}>📖 define “{pop.text}”</button>}
      <button
        onClick={() => {
          navigator.clipboard?.writeText(pop.text).catch(() => undefined);
          setPop(null);
        }}
      >
        ⧉ copy
      </button>
    </div>
  );
}
