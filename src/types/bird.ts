// src/types/bird.ts

export type ZoomLevel = 'continent' | 'country' | 'region' | 'city';

export interface GeoPosition {
  lat: number;
  lng: number;
}

export interface Bird {
  id: string;
  name: string;
  englishName: string;
  scientificName: string;
  image: string;
  audioUrlLocal?: string;
  description?: string;
  conservationStatus: ConservationStatus;
  positions: GeoPosition[];
  minZoomLevel: ZoomLevel;
}

export type ConservationStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR';

export const CONSERVATION_STATUS: Record<ConservationStatus, { label: string; color: string }> = {
  LC: { label: '无危', color: '#4ecdc4' },
  NT: { label: '近危', color: '#ffd93d' },
  VU: { label: '易危', color: '#ff9f43' },
  EN: { label: '濒危', color: '#ee5a6f' },
  CR: { label: '极危', color: '#d63031' },
};
