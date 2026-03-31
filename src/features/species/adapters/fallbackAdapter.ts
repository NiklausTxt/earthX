import type {
  DataAdapter,
  ApiResponse,
  Species,
  SpeciesDetail,
  Occurrence,
  MediaItem,
  SpeciesFilter,
  ConservationStatus,
} from '../../../foundation/types/index.ts';

interface LocalBird {
  id: string;
  name: string;
  englishName: string;
  scientificName: string;
  image: string;
  audioUrlLocal: string;
  description: string;
  conservationStatus: string;
  positions: { lat: number; lng: number }[];
  minZoomLevel: string;
}

export class FallbackAdapter implements DataAdapter {
  id = 'fallback';
  priority = 100;
  private birds: LocalBird[] | null = null;

  private async loadBirds(): Promise<LocalBird[]> {
    if (this.birds) return this.birds;
    const response = await fetch('/data/birds.json');
    this.birds = (await response.json()) as LocalBird[];
    return this.birds;
  }

  async searchSpecies(query: string, filters?: SpeciesFilter): Promise<ApiResponse<Species[]>> {
    const birds = await this.loadBirds();
    let results = birds;

    if (query) {
      const q = query.toLowerCase();
      results = birds.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.englishName.toLowerCase().includes(q) ||
          b.scientificName.toLowerCase().includes(q),
      );
    }

    if (filters?.conservationStatus) {
      results = results.filter((b) => b.conservationStatus === filters.conservationStatus);
    }

    const species: Species[] = results.map((b) => this.toSpecies(b));
    return { data: species, source: this.id, cached: true, timestamp: Date.now() };
  }

  async getSpeciesDetail(id: string): Promise<ApiResponse<SpeciesDetail>> {
    const birds = await this.loadBirds();
    const bird = birds.find((b) => b.id === id);
    if (!bird) throw new Error(`Bird ${id} not found`);

    const detail: SpeciesDetail = {
      ...this.toSpecies(bird),
      description: { zh: bird.description, en: bird.description },
      media: bird.image ? [{ url: bird.image, type: 'image' }] : [],
      audio: bird.audioUrlLocal ? [{ url: bird.audioUrlLocal }] : [],
    };

    return { data: detail, source: this.id, cached: true, timestamp: Date.now() };
  }

  async getOccurrences(speciesId: string): Promise<ApiResponse<Occurrence[]>> {
    const birds = await this.loadBirds();
    const bird = birds.find((b) => b.id === speciesId);
    if (!bird) {
      return { data: [], source: this.id, cached: true, timestamp: Date.now() };
    }

    const occurrences: Occurrence[] = bird.positions.map((pos, i) => ({
      id: `${speciesId}-occ-${i}`,
      speciesId,
      position: pos,
      source: this.id,
    }));

    return { data: occurrences, source: this.id, cached: true, timestamp: Date.now() };
  }

  async getMedia(speciesId: string): Promise<ApiResponse<MediaItem[]>> {
    const birds = await this.loadBirds();
    const bird = birds.find((b) => b.id === speciesId);
    const media: MediaItem[] = bird?.image ? [{ url: bird.image, type: 'image' }] : [];
    return { data: media, source: this.id, cached: true, timestamp: Date.now() };
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }

  private toSpecies(bird: LocalBird): Species {
    return {
      id: bird.id,
      name: { zh: bird.name, en: bird.englishName },
      scientificName: bird.scientificName,
      conservationStatus: bird.conservationStatus as ConservationStatus,
      image: bird.image || undefined,
    };
  }
}

export const fallbackAdapter = new FallbackAdapter();
