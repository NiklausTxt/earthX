import { create } from 'zustand';

interface ErrorState {
  message?: string;
  retryFn?: () => void;
}

export interface CityPin {
  name: string;
  lat: number;
  lng: number;
}

interface UiState {
  isMobile: boolean;
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  searchOpen: boolean;
  error: ErrorState | null;
  cityPin: CityPin | null;

  detectMobile: () => void;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  toggleSearch: () => void;
  setError: (message?: string, retryFn?: () => void) => void;
  clearError: () => void;
  setCityPin: (pin: CityPin | null) => void;
}

export const useUiStore = create<UiState>()((set) => {
  const detectMobile = () => {
    const isMobile = window.innerWidth < 768;
    set({ isMobile });

    const handleResize = () => {
      set({ isMobile: window.innerWidth < 768 });
    };
    window.addEventListener('resize', handleResize);
  };

  return {
    isMobile: false,
    leftPanelOpen: true,
    rightPanelOpen: false,
    searchOpen: false,
    error: null,
    cityPin: null,

    detectMobile,

    toggleLeftPanel: () =>
      set((state) => ({ leftPanelOpen: !state.leftPanelOpen })),

    toggleRightPanel: () =>
      set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),

    toggleSearch: () =>
      set((state) => ({ searchOpen: !state.searchOpen })),

    setError: (message, retryFn) =>
      set({ error: message ? { message, retryFn } : null }),

    clearError: () => set({ error: null }),

    setCityPin: (pin) => set({ cityPin: pin }),
  };
});
