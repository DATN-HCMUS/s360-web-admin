import { create } from 'zustand';

interface LayoutStoreState {
  isDashboardDrawerOpened: boolean;
  setDashboardDrawerOpen: (isOpen: boolean) => void;
}

export const useLayoutStore = create<LayoutStoreState>((set) => ({
  isDashboardDrawerOpened: false,
  setDashboardDrawerOpen: (isDashboardDrawerOpened) => set({ isDashboardDrawerOpened })
}));

