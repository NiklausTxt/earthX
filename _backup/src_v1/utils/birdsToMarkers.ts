// src/utils/birdsToMarkers.ts

import type { Bird } from '../types/bird';
import type { BirdMarker } from '../types/marker';

export function birdsToMarkers(birds: Bird[]): BirdMarker[] {
  const markers: BirdMarker[] = [];

  birds.forEach(bird => {
    bird.positions.forEach((pos, index) => {
      markers.push({
        id: `bird-${bird.id}-${index}`,
        position: pos,
        type: 'bird',
        visible: true,
        minZoomLevel: bird.minZoomLevel,
        data: {
          name: bird.name,
          scientificName: bird.scientificName,
          image: bird.image,
          audioUrl: bird.audioUrlLocal || '',
          description: bird.description || '',
          region: inferRegionFromCoordinates(pos.lat, pos.lng),
          conservationStatus: bird.conservationStatus
        }
      });
    });
  });

  return markers;
}

function inferRegionFromCoordinates(lat: number, lng: number): string {
  if (lng >= 73 && lng <= 135 && lat >= 18 && lat <= 54) return '中国';
  if (lng >= 0 && lng <= 180 && lat >= 0 && lat <= 90) return '北半球';
  return '全球';
}
