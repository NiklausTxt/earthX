import { useCallback } from 'react';
import * as THREE from 'three';

export function useGeoPosition() {
  const vector3ToLatLng = useCallback((point: THREE.Vector3): { lat: number; lng: number } | null => {
    const normalized = point.clone().normalize();
    
    const lat = 90 - Math.acos(normalized.y) * (180 / Math.PI);
    const lng = Math.atan2(normalized.z, -normalized.x) * (180 / Math.PI);
    
    return { lat, lng };
  }, []);

  const latLngToVector3 = useCallback((lat: number, lng: number, radius: number = 1.01): THREE.Vector3 => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    
    const x = -radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.sin(theta);
    
    return new THREE.Vector3(x, y, z);
  }, []);

  return {
    vector3ToLatLng,
    latLngToVector3,
  };
}
