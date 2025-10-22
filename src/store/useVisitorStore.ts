import { create } from 'zustand';
interface VisitorStore { pushEnabled: boolean; setPushEnabled: (v: boolean) => void; }
export const useVisitorStore = create<VisitorStore>((set) => ({
  pushEnabled: localStorage.getItem('pushEnabled') === 'true',
  setPushEnabled: (v) => { localStorage.setItem('pushEnabled', String(v)); set({ pushEnabled: v }); }
}));
