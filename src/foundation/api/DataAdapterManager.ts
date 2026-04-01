import type { DataAdapter, ApiResponse } from '../types/index.ts';
import type { SpeciesFilter, Species, SpeciesDetail, Occurrence, MediaItem } from '../types/index.ts';
import type { GeoBounds } from '../types/api.ts';
import { CircuitBreaker } from './circuitBreaker.ts';

export class DataAdapterManager {
  private adapters: Map<string, { adapter: DataAdapter; breaker: CircuitBreaker }> = new Map();

  registerAdapter(adapter: DataAdapter): void {
    const breaker = new CircuitBreaker();
    this.adapters.set(adapter.id, { adapter, breaker });
  }

  private async executeWithFallback<T>(
    method: keyof DataAdapter,
    ...args: unknown[]
  ): Promise<ApiResponse<T>> {
    const sorted = [...this.adapters.values()]
      .sort((a, b) => a.adapter.priority - b.adapter.priority);

    for (const { adapter, breaker } of sorted) {
      if (!breaker.canExecute()) continue;

      try {
        const fn = adapter[method] as (...a: unknown[]) => Promise<ApiResponse<T>>;
        const result = await fn.call(adapter, ...args);
        breaker.recordSuccess();
        return result;
      } catch (error) {
        breaker.recordFailure();
        console.warn(`Adapter ${adapter.id} failed:`, error);
      }
    }

    throw new Error('All data adapters failed');
  }

  async searchSpecies(query: string, filters?: SpeciesFilter): Promise<ApiResponse<Species[]>> {
    return this.executeWithFallback('searchSpecies', query, filters);
  }

  async getSpeciesDetail(id: string): Promise<ApiResponse<SpeciesDetail>> {
    return this.executeWithFallback('getSpeciesDetail', id);
  }

  async getOccurrences(speciesId: string, bounds?: GeoBounds): Promise<ApiResponse<Occurrence[]>> {
    return this.executeWithFallback('getOccurrences', speciesId, bounds);
  }

  async getMedia(speciesId: string): Promise<ApiResponse<MediaItem[]>> {
    return this.executeWithFallback('getMedia', speciesId);
  }
}

export const dataAdapterManager = new DataAdapterManager();
