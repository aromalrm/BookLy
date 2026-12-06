import { create } from 'zustand';

interface Toast {
  id: number;
  text: string;
  icon?: string;
}

export const useToasts = create<{ toasts: Toast[]; toast: (text: string, icon?: string) => void }>((set) => ({
  toasts: [],
  toast: (text, icon) => {
    const id = Date.now() + Math.random();
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, icon }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2600);
  },
}));

export const toast = (text: string, icon?: string) => useToasts.getState().toast(text, icon);
