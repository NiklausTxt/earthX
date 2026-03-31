import type { Species, SpeciesDetail, Occurrence, MediaItem, SpeciesFilter } from './species';

export type ApiErrorCategory = 'NETWORK_ERROR' | 'RATE_LIMITED' | 'INVALID_DATA' | 'NOT_FOUND';

export type CircuitBreakerState = 'closed' | 'open' | 'half-open';

export interface ApiError {
  category: ApiErrorCategory;
  message: string;
  statusCode?: number;
  originalError?: unknown;
}

export interface ApiResponse<T> {
  data: T;
  source: string;
  cached: boolean;
  timestamp: number;
}

export interface GeoBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface DataAdapter {
  id: string;
  priority: number;
  searchSpecies(query: string, filters?: SpeciesFilter): Promise<ApiResponse<Species[]>>;
  getSpeciesDetail(id: string): Promise<ApiResponse<SpeciesDetail>>;
  getOccurrences(speciesId: string, bounds?: GeoBounds): Promise<ApiResponse<Occurrence[]>>;
  getMedia(speciesId: string): Promise<ApiResponse<MediaItem[]>>;
  healthCheck(): Promise<boolean>;
}
