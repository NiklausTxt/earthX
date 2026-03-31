import { useEffect, useState, useCallback } from 'react';
import type { Occurrence } from '../../../foundation/types/index.ts';
import { useSpeciesStore, useGlobeStore } from '../../../foundation/store/index.ts';
import { dataAdapterManager } from '../../../foundation/api/index.ts';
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
  const [loading, setLoading] = useState(true);
  const setSpeciesList = useSpeciesStore((s) => s.setSpeciesList);
  const zoomLevel = useGlobeStore((s) => s.zoomLevel);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const response = await dataAdapterManager.searchSpecies('', {});
        if (cancelled) return;

        const speciesList = response.data;
        setSpeciesList(speciesList);

        // Load occurrences for each species to get positions
        const allMarkers: MarkerEntry[] = [];

        // Batch load occurrences
        const occurrenceResults = await Promise.allSettled(
          speciesList.map((s) => dataAdapterManager.getOccurrences(s.id)),
        );

        speciesList.forEach((species, idx) => {
          const result = occurrenceResults[idx];
          const occurrences: Occurrence[] =
            result.status === 'fulfilled' ? result.value.data : [];

          const positions =
            occurrences.length > 0
              ? occurrences.map((o) => o.position)
              : [{ lat: 0, lng: 0 }]; // fallback if no occurrences

          const color = MARKER_COLORS[idx % MARKER_COLORS.length];

          // Limit markers per species to avoid too many on globe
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
  }, [setSpeciesList]);

  // Filter markers based on zoom level
  const visibleMarkers = useCallback(() => {
    if (!ZOOM_VISIBILITY[zoomLevel]) return [];
    // At continent zoom, show fewer markers; at city zoom, show more
    if (zoomLevel === 'continent') {
      // Show one marker per species (first position)
      const seen = new Set<string>();
      return markers.filter((m) => {
        if (seen.has(m.speciesId)) return false;
        seen.add(m.speciesId);
        return true;
      });
    }
    return markers;
  }, [markers, zoomLevel]);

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
