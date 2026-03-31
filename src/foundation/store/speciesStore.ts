import { create } from 'zustand';
import type { Species, SpeciesFilter } from '../types';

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
