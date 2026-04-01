import { create } from 'zustand';
import type { ZoomLevel } from '../types';

const DEFAULT_LAT = 39.9042;
const DEFAULT_LNG = 116.4074;

interface GlobeState {
  cameraPosition: { lat: number; lng: number };
  targetPosition: { lat: number; lng: number; distance: number } | null;
  zoomLevel: ZoomLevel;
  isAnimating: boolean;
  autoRotateEnabled: boolean;

  flyTo: (lat: number, lng: number, distance?: number) => void;
  setZoomLevel: (level: ZoomLevel) => void;
  setAnimating: (isAnimating: boolean) => void;
  clearTargetPosition: () => void;
  resetToDefault: () => void;
  toggleAutoRotate: () => void;
}

export const useGlobeStore = create<GlobeState>()((set) => ({
  cameraPosition: { lat: DEFAULT_LAT, lng: DEFAULT_LNG },
  targetPosition: null,
  zoomLevel: 'continent',
  isAnimating: false,
  autoRotateEnabled: true,

  flyTo: (lat, lng, distance) =>
    set({
      targetPosition: { lat, lng, distance: distance ?? 5 },
      autoRotateEnabled: false,
    }),

  setZoomLevel: (level) => set({ zoomLevel: level }),

  setAnimating: (isAnimating) => set({ isAnimating }),

  clearTargetPosition: () =>
    set({
      targetPosition: null,
      isAnimating: false,
    }),

  resetToDefault: () =>
    set({
      cameraPosition: { lat: DEFAULT_LAT, lng: DEFAULT_LNG },
      targetPosition: null,
      zoomLevel: 'continent',
      isAnimating: false,
      autoRotateEnabled: true,
    }),

  toggleAutoRotate: () =>
    set((state) => ({ autoRotateEnabled: !state.autoRotateEnabled })),
}));
