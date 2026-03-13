export type MarkerType = 'bird' | 'plant';

export type ZoomLevel = 'continent' | 'country' | 'region' | 'city';

export interface GeoPosition {
  lng: number;
  lat: number;
}

export interface BaseMarker {
  id: string;
  position: GeoPosition;
  type: MarkerType;
  visible: boolean;
  minZoomLevel: ZoomLevel;
  maxZoomLevel?: ZoomLevel;
}

export interface BirdData {
  name: string;
  scientificName: string;
  image: string;
  audioUrl: string;
  description: string;
  region: string;
  conservationStatus?: 'LC' | 'NT' | 'VU' | 'EN' | 'CR';
}

export interface BirdMarker extends BaseMarker {
  type: 'bird';
  data: BirdData;
}

export interface PlantData {
  name: string;
  scientificName: string;
  image: string;
  description: string;
  region: string;
  bloomSeason?: string;
}

export interface PlantMarker extends BaseMarker {
  type: 'plant';
  data: PlantData;
}

export type Marker = BirdMarker | PlantMarker;

export interface MarkerCluster {
  id: string;
  position: GeoPosition;
  markers: Marker[];
  count: number;
}
