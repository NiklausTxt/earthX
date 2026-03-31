import { useEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

const DEFAULT_TEXTURE = '/textures/earth-day.jpg';

interface GlobeSphereProps {
  textureUrl?: string;
}

/**
 * The earth sphere mesh with a diffuse texture.
 *
 * Renders a unit sphere (radius=1) with 64 segments.
 * Uses Suspense internally to handle texture loading.
 */
export function GlobeSphere({ textureUrl }: GlobeSphereProps) {
  const rawTexture = useTexture(textureUrl ?? DEFAULT_TEXTURE);

  const texture = useMemo(() => {
    const cloned = rawTexture.clone();
    cloned.colorSpace = THREE.SRGBColorSpace;
    cloned.needsUpdate = true;
    return cloned;
  }, [rawTexture]);

  // Dispose cloned texture on unmount or change
  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={texture} roughness={0.8} metalness={0.1} />
    </mesh>
  );
}
