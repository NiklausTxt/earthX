import * as THREE from 'three';

/**
 * Convert latitude/longitude to a 3D vector on a sphere.
 *
 * Uses equirectangular projection. The globe radius defaults to 1.
 * Altitude lifts the point above the surface.
 */
export function latLngToVector3(
  lat: number,
  lng: number,
  radius: number = 1,
  altitude: number = 0,
): THREE.Vector3 {
  const r = radius + altitude;
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.cos(phi);
  const z = r * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

/**
 * Convert a 3D vector back to latitude/longitude/altitude.
 *
 * Assumes the sphere has radius 1. The altitude is the distance
 * beyond the unit sphere (clamped to >= 0).
 */
export function vector3ToLatLng(
  vector: THREE.Vector3,
): { lat: number; lng: number; altitude: number } {
  const normalized = vector.clone().normalize();
  const lat =
    90 -
    Math.acos(Math.max(-1, Math.min(1, normalized.y))) * (180 / Math.PI);
  const lng =
    Math.atan2(normalized.z, -normalized.x) * (180 / Math.PI);
  const altitude = vector.length() - 1;
  return { lat, lng, altitude: Math.max(0, altitude) };
}

/**
 * Project a 3D world-space vector to 2D screen coordinates.
 *
 * Returns pixel coordinates relative to the renderer's DOM element.
 */
export function projectToScreen(
  vector3: THREE.Vector3,
  camera: THREE.Camera,
  renderer: THREE.WebGLRenderer,
): { x: number; y: number } {
  const widthHalf = renderer.domElement.clientWidth / 2;
  const heightHalf = renderer.domElement.clientHeight / 2;
  const projected = vector3.clone().project(camera);
  return {
    x: projected.x * widthHalf + widthHalf,
    y: -(projected.y * heightHalf) + heightHalf,
  };
}
