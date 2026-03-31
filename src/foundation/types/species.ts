export type ConservationStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'EW' | 'EX' | 'DD';

export interface LocalizedText {
  zh: string;
  en: string;
}

export interface Species {
  id: string;
  name: LocalizedText;
  scientificName: string;
  taxonomy?: {
    kingdom?: string;
    phylum?: string;
    class?: string;
    order?: string;
    family?: string;
    genus?: string;
  };
  conservationStatus: ConservationStatus;
  image?: string;
}

export interface SpeciesDetail extends Species {
  description: LocalizedText;
  distribution?: string;
  media: MediaItem[];
  audio: AudioItem[];
}

export interface Occurrence {
  id: string;
  speciesId: string;
  position: { lat: number; lng: number };
  date?: string;
  source: string;
}

export interface MediaItem {
  url: string;
  type: 'image' | 'video';
  title?: string;
  license?: string;
  creator?: string;
}

export interface AudioItem {
  url: string;
  title?: string;
  recorder?: string;
  duration?: number;
}

export interface SpeciesFilter {
  conservationStatus?: ConservationStatus;
  family?: string;
  query?: string;
}

export type MarkerRenderMode = 'individual' | 'clustered' | 'heatmap' | 'density';

export interface MarkerStrategy {
  city: 'individual';
  region: 'clustered';
  country: 'heatmap';
  continent: 'density';
}

export const DEFAULT_MARKER_STRATEGY: MarkerStrategy = {
  city: 'individual',
  region: 'clustered',
  country: 'heatmap',
  continent: 'density',
};
