import { create } from 'zustand';

interface ThemeState {
  currentThemeId: string;
  isTransitioning: boolean;

  setTheme: (id: string) => void;
  setTransitioning: (isTransitioning: boolean) => void;
}

export const useThemeStore = create<ThemeState>()((set) => ({
  currentThemeId: 'scientific',
  isTransitioning: false,

  setTheme: (id) => set({ currentThemeId: id }),

  setTransitioning: (isTransitioning) => set({ isTransitioning }),
}));
