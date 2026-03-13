import { create } from 'zustand';
import type { Marker, MarkerType, ZoomLevel } from '../types';

interface MarkerState {
  markers: Marker[];
  visibleMarkers: Marker[];
  selectedMarker: Marker | null;
  hoveredMarkerId: string | null;
  filterType: MarkerType | 'all';
  
  setMarkers: (markers: Marker[]) => void;
  addMarker: (marker: Marker) => void;
  removeMarker: (id: string) => void;
  selectMarker: (marker: Marker | null) => void;
  setHoveredMarker: (id: string | null) => void;
  filterByType: (type: MarkerType | 'all') => void;
  updateVisibleMarkers: (zoomLevel: ZoomLevel) => void;
}

const ZOOM_LEVEL_ORDER: ZoomLevel[] = ['continent', 'country', 'region', 'city'];

function isMarkerVisibleAtZoom(marker: Marker, zoomLevel: ZoomLevel): boolean {
  const minIndex = ZOOM_LEVEL_ORDER.indexOf(marker.minZoomLevel);
  const maxIndex = marker.maxZoomLevel 
    ? ZOOM_LEVEL_ORDER.indexOf(marker.maxZoomLevel) 
    : ZOOM_LEVEL_ORDER.length - 1;
  const currentIndex = ZOOM_LEVEL_ORDER.indexOf(zoomLevel);
  
  return currentIndex >= minIndex && currentIndex <= maxIndex;
}

export const useMarkerStore = create<MarkerState>((set, get) => ({
  markers: [],
  visibleMarkers: [],
  selectedMarker: null,
  hoveredMarkerId: null,
  filterType: 'all',
  
  setMarkers: (markers: Marker[]) => {
    set({ markers, visibleMarkers: markers.filter(m => m.visible) });
  },
  
  addMarker: (marker: Marker) => {
    const { markers } = get();
    set({ markers: [...markers, marker] });
  },
  
  removeMarker: (id: string) => {
    const { markers } = get();
    set({ markers: markers.filter(m => m.id !== id) });
  },
  
  selectMarker: (marker: Marker | null) => {
    set({ selectedMarker: marker });
  },
  
  setHoveredMarker: (id: string | null) => {
    set({ hoveredMarkerId: id });
  },
  
  filterByType: (type: MarkerType | 'all') => {
    const { markers } = get();
    set({ 
      filterType: type,
      visibleMarkers: type === 'all' 
        ? markers.filter(m => m.visible)
        : markers.filter(m => m.visible && m.type === type)
    });
  },
  
  updateVisibleMarkers: (zoomLevel: ZoomLevel) => {
    const { markers, filterType } = get();
    const filtered = markers.filter(m => {
      if (!m.visible) return false;
      if (!isMarkerVisibleAtZoom(m, zoomLevel)) return false;
      if (filterType !== 'all' && m.type !== filterType) return false;
      return true;
    });
    set({ visibleMarkers: filtered });
  },
}));
