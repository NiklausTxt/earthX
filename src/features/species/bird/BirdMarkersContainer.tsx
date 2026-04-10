import { useEffect, useState, useCallback } from 'react';
import type { Occurrence } from '../../../foundation/types/index.ts';
import { useSpeciesStore, useGlobeStore } from '../../../foundation/store/index.ts';
import { dataAdapterManager } from '../../../foundation/api/DataAdapterManager.ts';
import { fallbackAdapter } from '../adapters/fallbackAdapter.ts';
import { BirdMarker } from './BirdMarker.tsx';

interface MarkerEntry {
  key: string;
  speciesId: string;
  name: string;
  position: { lat: number; lng: number };
  color: string;
  scientificName: string;
  image?: string;
  conservationStatus: string;
}

const MARKER_COLORS = [
  '#4caf50',
  '#29b6f6',
  '#ff7043',
  '#ab47bc',
  '#26c6da',
  '#ffa726',
  '#66bb6a',
  '#ef5350',
  '#5c6bc0',
  '#ec407a',
];

const ZOOM_VISIBILITY: Record<string, boolean> = {
  continent: true,
  country: true,
  region: true,
  city: true,
};

export function BirdMarkersContainer() {
  const [markers, setMarkers] = useState<MarkerEntry[]>([]);
  const [dynamicMarkers, setDynamicMarkers] = useState<MarkerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [localIds, setLocalIds] = useState<Set<string>>(new Set());
  const speciesList = useSpeciesStore((s) => s.speciesList);
  const zoomLevel = useGlobeStore((s) => s.zoomLevel);
  const selectedSpeciesId = useSpeciesStore((s) => s.selectedSpeciesId);

  // Load local species markers on mount
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const response = await fallbackAdapter.searchSpecies('', {});
        if (cancelled) return;

        const localSpecies = response.data;
        setLocalIds(new Set(localSpecies.map((s) => s.id)));

        const allMarkers: MarkerEntry[] = [];

        const occurrenceResults = await Promise.allSettled(
          localSpecies.map((s) => fallbackAdapter.getOccurrences(s.id)),
        );

        localSpecies.forEach((species, idx) => {
          const result = occurrenceResults[idx];
          const occurrences: Occurrence[] =
            result.status === 'fulfilled' ? result.value.data : [];

          const positions =
            occurrences.length > 0
              ? occurrences.map((o) => o.position)
              : [{ lat: 0, lng: 0 }];

          const color = MARKER_COLORS[idx % MARKER_COLORS.length];
          const maxPositions = positions.slice(0, 10);

          maxPositions.forEach((pos, posIdx) => {
            allMarkers.push({
              key: `${species.id}-${posIdx}`,
              speciesId: species.id,
              name: species.name.zh,
              position: pos,
              color,
              scientificName: species.scientificName,
              image: species.image,
              conservationStatus: species.conservationStatus,
            });
          });
        });

        if (!cancelled) {
          setMarkers(allMarkers);
        }
      } catch (err) {
        console.error('[BirdMarkersContainer] Failed to load species:', err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch occurrences for newly discovered non-local species
  useEffect(() => {
    if (localIds.size === 0 || loading) return;

    const newSpecies = speciesList.filter(
      (s) => !localIds.has(s.id) && !markers.some((m) => m.speciesId === s.id),
    );
    if (newSpecies.length === 0) return;

    let cancelled = false;

    Promise.allSettled(
      newSpecies.map(async (species) => {
        const res = await dataAdapterManager.getOccurrences(species.id);
        return { species, occurrences: res.data };
      }),
    ).then((results) => {
      if (cancelled) return;
      const newMarkers: MarkerEntry[] = [];
      results.forEach((r, idx) => {
        if (r.status !== 'fulfilled') return;
        const { species, occurrences } = r.value;
        if (occurrences.length === 0) return;
        const color = MARKER_COLORS[(markers.length + idx) % MARKER_COLORS.length];
        occurrences.slice(0, 10).forEach((occ, posIdx) => {
          newMarkers.push({
            key: `${species.id}-${posIdx}`,
            speciesId: species.id,
            name: species.name.zh,
            position: occ.position,
            color,
            scientificName: species.scientificName,
            image: species.image,
            conservationStatus: species.conservationStatus,
          });
        });
      });
      if (newMarkers.length > 0) {
        setMarkers((prev) => [...prev, ...newMarkers]);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [speciesList, localIds, markers, loading]);

  const visibleMarkers = useCallback(() => {
    if (selectedSpeciesId) {
      const local = markers.filter((m) => m.speciesId === selectedSpeciesId);
      return local.length > 0 ? local : dynamicMarkers;
    }

    if (!ZOOM_VISIBILITY[zoomLevel]) return [];
    if (zoomLevel === 'continent') {
      const seen = new Set<string>();
      return markers.filter((m) => {
        if (seen.has(m.speciesId)) return false;
        seen.add(m.speciesId);
        return true;
      });
    }
    return markers;
  }, [markers, zoomLevel, selectedSpeciesId, dynamicMarkers]);

  if (loading) return null;

  const displayed = visibleMarkers();

  return (
    <group>
      {displayed.map((m) => (
        <BirdMarker
          key={m.key}
          speciesId={m.speciesId}
          name={m.name}
          position={m.position}
          color={m.color}
          scientificName={m.scientificName}
          image={m.image}
          conservationStatus={m.conservationStatus}
        />
      ))}
    </group>
  );
}
