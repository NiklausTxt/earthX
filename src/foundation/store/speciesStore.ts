import { create } from 'zustand';
import type { Species, SpeciesFilter } from '../types';

const DISCOVERED_KEY = 'earthx_discovered_species';

function loadDiscoveredSpecies(): Species[] {
  try {
    const raw = localStorage.getItem(DISCOVERED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveDiscoveredSpecies(species: Species): void {
  try {
    const list = loadDiscoveredSpecies();
    const idx = list.findIndex((s) => s.scientificName === species.scientificName);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...species };
    } else {
      list.push(species);
    }
    localStorage.setItem(DISCOVERED_KEY, JSON.stringify(list));
  } catch {
    // localStorage unavailable
  }
}

export function mergeDiscoveredSpecies(local: Species[]): Species[] {
  const discovered = loadDiscoveredSpecies();
  const seen = new Set(local.map((s) => s.scientificName));
  const merged = [...local];
  for (const sp of discovered) {
    if (!seen.has(sp.scientificName)) {
      seen.add(sp.scientificName);
      merged.push(sp);
    }
  }
  return merged;
}

interface SpeciesState {
  selectedSpeciesId: string | null;
  selectedMarkerId: string | null;
  speciesList: Species[];
  isLoading: boolean;
  activeFilters: SpeciesFilter;

  selectSpecies: (id?: string) => void;
  selectMarker: (id?: string) => void;
  setSpeciesList: (list: Species[]) => void;
  setLoading: (isLoading: boolean) => void;
  setFilters: (filters: SpeciesFilter) => void;
}

export const useSpeciesStore = create<SpeciesState>()((set) => ({
  selectedSpeciesId: null,
  selectedMarkerId: null,
  speciesList: [],
  isLoading: false,
  activeFilters: {},

  selectSpecies: (id) => set({ selectedSpeciesId: id ?? null }),

  selectMarker: (id) => set({ selectedMarkerId: id ?? null }),

  setSpeciesList: (list) => set({ speciesList: list }),

  setLoading: (isLoading) => set({ isLoading }),

  setFilters: (filters) => set({ activeFilters: filters }),
}));
