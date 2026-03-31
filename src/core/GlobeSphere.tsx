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
  const texture = useTexture(textureUrl ?? DEFAULT_TEXTURE);
  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={texture} roughness={0.8} metalness={0.1} />
    </mesh>
  );
}
