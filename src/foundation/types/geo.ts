export interface LatLng {
  lat: number;
  lng: number;
}

export interface GeoPosition extends LatLng {
  altitude?: number;
}

export interface GeoBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export type ZoomLevel = 'continent' | 'country' | 'region' | 'city';

export const ZOOM_LEVEL_RANGES: Record<ZoomLevel, { min: number; max: number }> = {
  continent: { min: 5, max: 10 },
  country: { min: 3, max: 5 },
  region: { min: 2, max: 3 },
  city: { min: 1.5, max: 2 },
};

export function getZoomLevel(distance: number): ZoomLevel {
  if (distance <= ZOOM_LEVEL_RANGES.city.max) return 'city';
  if (distance <= ZOOM_LEVEL_RANGES.region.max) return 'region';
  if (distance <= ZOOM_LEVEL_RANGES.country.max) return 'country';
  return 'continent';
}
