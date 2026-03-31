import type {
  DataAdapter,
  ApiResponse,
  Species,
  SpeciesDetail,
  Occurrence,
  MediaItem,
  SpeciesFilter,
} from '../../../foundation/types/index.ts';
import type { GeoBounds } from '../../../foundation/types/api.ts';
import { httpClient } from '../../../foundation/api/httpClient.ts';

export class GBIFAdapter implements DataAdapter {
  id = 'gbif';
  priority = 1;
  private baseUrl = 'https://api.gbif.org/v1';

  async searchSpecies(query: string, filters?: SpeciesFilter): Promise<ApiResponse<Species[]>> {
    const params: Record<string, string> = { q: query, limit: '20' };
    if (filters?.conservationStatus) {
      params.status = filters.conservationStatus;
    }

    const response = await httpClient.get(`${this.baseUrl}/species/search`, { params });
    const results: Record<string, unknown>[] = response.data.results ?? [];

    const species: Species[] = results.map((r) => ({
      id: String(r.key),
      name: { zh: (r.vernacularName as string) || (r.scientificName as string), en: r.scientificName as string },
      scientificName: r.scientificName as string,
      conservationStatus: (r.iucnRedListCategory as Species['conservationStatus']) ?? 'DD',
      image: (r.imageUrl as string) || undefined,
    }));

    return { data: species, source: this.id, cached: false, timestamp: Date.now() };
  }

  async getSpeciesDetail(id: string): Promise<ApiResponse<SpeciesDetail>> {
    const [speciesRes, mediaRes] = await Promise.all([
      httpClient.get(`${this.baseUrl}/species/${id}`),
      httpClient.get(`${this.baseUrl}/species/${id}/media`),
    ]);

    const s = speciesRes.data as Record<string, unknown>;
    const mediaResults: Record<string, unknown>[] = (mediaRes.data.results as Record<string, unknown>[]) ?? [];

    const media: MediaItem[] = mediaResults.map((m) => ({
      url: (m.identifier as string) || (m.sourceUrl as string),
      type: ((m.format as string)?.startsWith('image') ? 'image' : 'video') as MediaItem['type'],
      title: m.title as string | undefined,
      license: m.license as string | undefined,
      creator: m.creator as string | undefined,
    }));

    const detail: SpeciesDetail = {
      id: String(s.key),
      name: {
        zh: (s.vernacularName as string) || (s.scientificName as string),
        en: s.scientificName as string,
      },
      scientificName: s.scientificName as string,
      conservationStatus: (s.iucnRedListCategory as SpeciesDetail['conservationStatus']) ?? 'DD',
      description: { zh: (s.description as string) ?? '', en: (s.description as string) ?? '' },
      taxonomy: {
        kingdom: s.kingdom as string | undefined,
        phylum: s.phylum as string | undefined,
        class: s.class_ as string | undefined,
        order: s.order as string | undefined,
        family: s.family as string | undefined,
        genus: s.genus as string | undefined,
      },
      media,
      audio: [],
    };

    return { data: detail, source: this.id, cached: false, timestamp: Date.now() };
  }

  async getOccurrences(speciesId: string, bounds?: GeoBounds): Promise<ApiResponse<Occurrence[]>> {
    const params: Record<string, string> = {
      speciesKey: speciesId,
      limit: '300',
      hasCoordinate: 'true',
    };
    if (bounds) {
      params.decimalLatitude = `${bounds.south},${bounds.north}`;
      params.decimalLongitude = `${bounds.west},${bounds.east}`;
    }

    const response = await httpClient.get(`${this.baseUrl}/occurrence/search`, { params });
    const results: Record<string, unknown>[] = response.data.results ?? [];

    const occurrences: Occurrence[] = results.map((r) => ({
      id: String(r.key),
      speciesId,
      position: { lat: r.decimalLatitude as number, lng: r.decimalLongitude as number },
      date: r.eventDate as string | undefined,
      source: this.id,
    }));

    return { data: occurrences, source: this.id, cached: false, timestamp: Date.now() };
  }

  async getMedia(speciesId: string): Promise<ApiResponse<MediaItem[]>> {
    const response = await httpClient.get(`${this.baseUrl}/species/${speciesId}/media`);
    const results: Record<string, unknown>[] = (response.data.results as Record<string, unknown>[]) ?? [];

    const media: MediaItem[] = results.map((m) => ({
      url: (m.identifier as string) || (m.sourceUrl as string),
      type: ((m.format as string)?.startsWith('image') ? 'image' : 'video') as MediaItem['type'],
      title: m.title as string | undefined,
      license: m.license as string | undefined,
      creator: m.creator as string | undefined,
    }));

    return { data: media, source: this.id, cached: false, timestamp: Date.now() };
  }

  async healthCheck(): Promise<boolean> {
    try {
      await httpClient.get(this.baseUrl, { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

export const gbifAdapter = new GBIFAdapter();
