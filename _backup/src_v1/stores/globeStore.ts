import { create } from 'zustand';
import type { CameraConfig, InteractionState, ZoomLevel } from '../types';

interface GlobeState extends InteractionState {
  zoomLevel: ZoomLevel;
  cameraConfig: CameraConfig;
  targetPosition: { lat: number; lng: number; distance: number } | null;
  isAnimating: boolean;
  landmarkPosition: { lat: number; lng: number } | null;
  autoRotateEnabled: boolean;

  setZoomLevel: (level: ZoomLevel) => void;
  setCurrentZoom: (zoom: number) => void;
  setDragging: (dragging: boolean) => void;
  setRotating: (rotating: boolean) => void;
  setZooming: (zooming: boolean) => void;
  focusOnPosition: (position: [number, number] | null) => void;
  updateCameraConfig: (config: Partial<CameraConfig>) => void;
  flyTo: (lat: number, lng: number, distance?: number) => void;
  resetToDefault: () => void;
  setAnimating: (animating: boolean) => void;
  clearTargetPosition: () => void;
  setLandmarkPosition: (position: { lat: number; lng: number } | null) => void;
  setAutoRotateEnabled: (enabled: boolean) => void;
}

const DEFAULT_CAMERA_CONFIG: CameraConfig = {
  minDistance: 1.5,
  maxDistance: 10,
  enablePan: true,
  enableZoom: true,
  rotateSpeed: 0.5,
  zoomSpeed: 1,
  dampingFactor: 0.05,
};

const ZOOM_THRESHOLDS: Record<ZoomLevel, { min: number; max: number }> = {
  continent: { min: 5, max: 10 },
  country: { min: 3, max: 5 },
  region: { min: 2, max: 3 },
  city: { min: 1.5, max: 2 },
};

const DEFAULT_POSITION = { lat: 39.9042, lng: 116.4074, distance: 3 };

function determineZoomLevel(zoom: number): ZoomLevel {
  for (const [level, range] of Object.entries(ZOOM_THRESHOLDS)) {
    if (zoom >= range.min && zoom < range.max) {
      return level as ZoomLevel;
    }
  }
  return 'city';
}

export const useGlobeStore = create<GlobeState>((set, get) => ({
  isDragging: false,
  isRotating: false,
  isZooming: false,
  currentZoom: 5,
  zoomLevel: 'continent',
  focusedPosition: null,
  cameraConfig: DEFAULT_CAMERA_CONFIG,
  targetPosition: null,
  isAnimating: false,
  landmarkPosition: null,
  autoRotateEnabled: true,

  setZoomLevel: (level: ZoomLevel) => {
    set({ zoomLevel: level });
  },

  setCurrentZoom: (zoom: number) => {
    const zoomLevel = determineZoomLevel(zoom);
    set({ currentZoom: zoom, zoomLevel });
  },

  setDragging: (dragging: boolean) => {
    set({ isDragging: dragging });
  },

  setRotating: (rotating: boolean) => {
    set({ isRotating: rotating });
  },

  setZooming: (zooming: boolean) => {
    set({ isZooming: zooming });
  },

  focusOnPosition: (position: [number, number] | null) => {
    set({ focusedPosition: position });
  },

  updateCameraConfig: (config: Partial<CameraConfig>) => {
    const { cameraConfig } = get();
    set({ cameraConfig: { ...cameraConfig, ...config } });
  },

  flyTo: (lat: number, lng: number, distance: number = 2.5) => {
    set({ targetPosition: { lat, lng, distance }, isAnimating: true });
  },

  resetToDefault: () => {
    set({
      targetPosition: DEFAULT_POSITION,
      isAnimating: true,
    });
  },

  setAnimating: (animating: boolean) => {
    set({ isAnimating: animating });
  },

  clearTargetPosition: () => {
    set({ targetPosition: null });
  },

  setLandmarkPosition: (position: { lat: number; lng: number } | null) => {
    set({ landmarkPosition: position });
  },

  setAutoRotateEnabled: (enabled: boolean) => {
    set({ autoRotateEnabled: enabled });
  },
}));
