import { create } from 'zustand';

export const useShutdown = create<{ off: boolean; set: (off: boolean) => void }>()((set) => ({
  off: false,
  set: (off) => set({ off }),
}));
