import { useEffect, useState } from 'react';
import { BirdDetailPanel } from './BirdDetailPanel';
import { birdService } from '../../services/birdService';
import { birdsToMarkers } from '../../utils/birdsToMarkers';
import { useMarkerStore } from '../../stores';
import type { Bird } from '../../types/bird';

export function BirdGuide() {
  const [birds, setBirds] = useState<Bird[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBird, setSelectedBird] = useState<Bird | null>(null);

  const { selectedMarker, selectMarker, setMarkers } = useMarkerStore();

  // Load bird data on mount
  useEffect(() => {
    async function loadBirds() {
      try {
        setLoading(true);
        setError(null);
        const data = await birdService.loadLocalBirds();
        setBirds(data);

        // Convert birds to markers and set in store
        const markers = birdsToMarkers(data);
        setMarkers(markers);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load bird data');
        console.error('BirdGuide: Failed to load birds', err);
      } finally {
        setLoading(false);
      }
    }

    loadBirds();
  }, [setMarkers]);

  // Handle marker selection from the store
  useEffect(() => {
    if (!selectedMarker) {
      setSelectedBird(null);
      return;
    }

    // Find the bird data from the selected marker
    // Marker ID format: "bird-{birdId}-{index}"
    const foundBird = birds.find(b =>
      selectedMarker.id.startsWith(`bird-${b.id}-`)
    );

    setSelectedBird(foundBird || null);
  }, [selectedMarker, birds]);

  // Handle close button
  const handleClose = () => {
    selectMarker(null);
    setSelectedBird(null);
  };

  // Loading state
  if (loading) {
    return null; // Silent loading - no UI needed
  }

  // Error state
  if (error) {
    console.error('BirdGuide error:', error);
    return null; // Silent error - app continues to work
  }

  // Render detail panel when a bird is selected
  return (
    <BirdDetailPanel
      bird={selectedBird}
      onClose={handleClose}
    />
  );
}
