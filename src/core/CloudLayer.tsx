import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

interface CloudLayerProps {
  opacity?: number;
  speed?: number;
}

/**
 * Semi-transparent cloud sphere that slowly rotates.
 *
 * Renders at radius 1.01 (just above the globe surface).
 * If no cloud texture is available, uses a plain white material.
 */
export function CloudLayer({
  opacity = 0.4,
  speed = 0.0002,
}: CloudLayerProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += speed;
    }
  });

  return (
    <mesh ref={meshRef} scale={1.01}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial
        color="#ffffff"
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}
