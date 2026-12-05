import type { Highlight } from '../../lib/store';

export interface Pos {
  para: number;
  off: number;
}

/** Map a DOM point inside the reader to (paragraph index, character offset). */
export function domToPos(node: Node, offset: number): Pos | null {
  const el = (node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement)?.closest<HTMLElement>(
    'p[data-p]',
  );
  if (!el) return null;
  const r = document.createRange();
  r.setStart(el, 0);
  r.setEnd(node, offset);
  return { para: Number(el.dataset.p), off: r.toString().length };
}

export function comparePos(a: Pos, b: Pos) {
  return a.para - b.para || a.off - b.off;
}

export interface Segment {
  text: string;
  hl?: Highlight;
}

/** Split one paragraph into plain and highlighted runs. */
export function segmentParagraph(text: string, para: number, highlights: Highlight[]): Segment[] {
  const ranges = highlights
    .filter((h) => h.startPara <= para && h.endPara >= para)
    .map((h) => ({
      h,
      start: h.startPara === para ? h.startOff : 0,
      end: h.endPara === para ? h.endOff : text.length,
    }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start);

  const out: Segment[] = [];
  let at = 0;
  for (const r of ranges) {
    const start = Math.max(r.start, at);
    if (start >= r.end) continue; // fully overlapped by an earlier highlight
    if (start > at) out.push({ text: text.slice(at, start) });
    out.push({ text: text.slice(start, r.end), hl: r.h });
    at = r.end;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}
