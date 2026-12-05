import { create } from 'zustand';

export interface Toast {
  id: number;
  text: string;
  emoji?: string;
}

interface UiState {
  bookSheet: number | null;
  orderOpen: boolean;
  mixerOpen: boolean;
  define: string | null;
  toasts: Toast[];
  openBook: (id: number | null) => void;
  setOrderOpen: (v: boolean) => void;
  setMixerOpen: (v: boolean) => void;
  setDefine: (w: string | null) => void;
  toast: (text: string, emoji?: string) => void;
}

let n = 0;

export const useUi = create<UiState>()((set) => ({
  bookSheet: null,
  orderOpen: false,
  mixerOpen: false,
  define: null,
  toasts: [],
  openBook: (bookSheet) => set({ bookSheet }),
  setOrderOpen: (orderOpen) => set({ orderOpen }),
  setMixerOpen: (mixerOpen) => set({ mixerOpen }),
  setDefine: (define) => set({ define }),
  toast: (text, emoji) => {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, emoji }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200);
  },
}));
