import { useRef, useEffect } from 'react';
import * as THREE from 'three';

interface StarFieldProps {
  count?: number;
  size?: number;
}

function generateStarPositions(count: number): Float32Array {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 50;
    arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    arr[i * 3 + 2] = r * Math.cos(phi);
  }
  return arr;
}

/**
 * Particle-based star field surrounding the globe.
 *
 * Positions are randomly distributed on a sphere of radius 50.
 */
export function StarField({ count = 5000, size = 0.5 }: StarFieldProps) {
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const positionsRef = useRef<Float32Array | null>(null);

  useEffect(() => {
    positionsRef.current = generateStarPositions(count);
    if (geometryRef.current) {
      geometryRef.current.setAttribute(
        'position',
        new THREE.BufferAttribute(positionsRef.current, 3),
      );
    }
  }, [count]);

  return (
    <points>
      <bufferGeometry ref={geometryRef} />
      <pointsMaterial
        color="#ffffff"
        size={size}
        sizeAttenuation
      />
    </points>
  );
}
