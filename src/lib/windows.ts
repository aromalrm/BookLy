import type { IconName } from '../components/common/Icon';
import { create } from 'zustand';

export type WindowKind =
  | 'search'
  | 'catalog'
  | 'card'
  | 'detail'
  | 'reader'
  | 'display'
  | 'stats'
  | 'tip'
  | 'marginalia'
  | 'about'
  | 'define';

export interface WinState {
  id: string;
  kind: WindowKind;
  title: string;
  props: Record<string, unknown>;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

interface OpenOpts {
  id?: string;
  title: string;
  props?: Record<string, unknown>;
  w?: number;
  h?: number;
  maximized?: boolean;
}

interface WindowsState {
  windows: WinState[];
  topZ: number;
  open: (kind: WindowKind, opts: OpenOpts) => string;
  close: (id: string) => void;
  focus: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, w: number, h: number) => void;
  toggleMin: (id: string) => void;
  toggleMax: (id: string) => void;
  setTitle: (id: string, title: string) => void;
}

let cascade = 0;

export const isNarrow = () => typeof window !== 'undefined' && window.innerWidth < 720;

export const useWindows = create<WindowsState>()((set, get) => ({
  windows: [],
  topZ: 10,

  open: (kind, opts) => {
    const id = opts.id ?? `${kind}-${Date.now()}`;
    const existing = get().windows.find((w) => w.id === id);
    if (existing) {
      set((s) => ({
        topZ: s.topZ + 1,
        windows: s.windows.map((w) =>
          w.id === id ? { ...w, z: s.topZ + 1, minimized: false, props: opts.props ?? w.props, title: opts.title } : w,
        ),
      }));
      return id;
    }
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight - 40 : 760;
    const w = Math.min(opts.w ?? 560, vw - 20);
    const h = Math.min(opts.h ?? 440, vh - 20);
    cascade = (cascade + 1) % 8;
    const x = Math.max(8, Math.min(vw - w - 8, 120 + cascade * 28));
    const y = Math.max(8, Math.min(vh - h - 8, 30 + cascade * 24));
    set((s) => ({
      topZ: s.topZ + 1,
      windows: [
        ...s.windows,
        {
          id,
          kind,
          title: opts.title,
          props: opts.props ?? {},
          x,
          y,
          w,
          h,
          z: s.topZ + 1,
          minimized: false,
          maximized: opts.maximized ?? isNarrow(),
        },
      ],
    }));
    return id;
  },

  close: (id) => set((s) => ({ windows: s.windows.filter((w) => w.id !== id) })),
  focus: (id) =>
    set((s) => {
      const w = s.windows.find((x) => x.id === id);
      if (!w || w.z === s.topZ) return {};
      return { topZ: s.topZ + 1, windows: s.windows.map((x) => (x.id === id ? { ...x, z: s.topZ + 1 } : x)) };
    }),
  move: (id, x, y) => set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, x, y } : w)) })),
  resize: (id, w, h) => set((s) => ({ windows: s.windows.map((x) => (x.id === id ? { ...x, w, h } : x)) })),
  toggleMin: (id) =>
    set((s) => ({
      topZ: s.topZ + 1,
      windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: !w.minimized, z: s.topZ + 1 } : w)),
    })),
  toggleMax: (id) => set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w)) })),
  setTitle: (id, title) => set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, title } : w)) })),
}));

/** Convenience openers used across the app. */
export const openers = {
  search: (props: Record<string, unknown> = {}) =>
    useWindows.getState().open('search', { id: 'search', title: 'Search the Stacks', props, w: 760, h: 560 }),
  catalog: (tab?: string) =>
    useWindows.getState().open('catalog', { id: 'catalog', title: 'Card Catalog', props: { tab }, w: 720, h: 520 }),
  card: () => useWindows.getState().open('card', { id: 'card', title: 'My Library Card', w: 520, h: 380 }),
  detail: (bookId: number, title: string) =>
    useWindows.getState().open('detail', { id: `detail-${bookId}`, title, props: { bookId }, w: 640, h: 500 }),
  reader: (bookId: number, title: string) =>
    useWindows.getState().open('reader', {
      id: `reader-${bookId}`,
      title,
      props: { bookId },
      w: 980,
      h: 700,
      maximized: true,
    }),
  display: () => useWindows.getState().open('display', { id: 'display', title: 'Display Properties', w: 420, h: 470 }),
  stats: () => useWindows.getState().open('stats', { id: 'stats', title: 'Reading Stats', w: 520, h: 420 }),
  tip: () => useWindows.getState().open('tip', { id: 'tip', title: 'Quote of the Day', w: 460, h: 300 }),
  marginalia: () => useWindows.getState().open('marginalia', { id: 'marginalia', title: 'Marginalia.txt - Notepad', w: 600, h: 480 }),
  about: () => useWindows.getState().open('about', { id: 'about', title: 'About BookLy 95', w: 420, h: 340 }),
  define: (word: string) =>
    useWindows.getState().open('define', { id: 'define', title: `Dictionary - ${word}`, props: { word }, w: 420, h: 360 }),
};

export const KIND_ICON: Record<WindowKind, IconName> = {
  search: 'search',
  catalog: 'catalog',
  card: 'card',
  detail: 'book',
  reader: 'book',
  display: 'monitor',
  stats: 'stats',
  tip: 'bulb',
  marginalia: 'notepad',
  about: 'logo',
  define: 'book',
};
