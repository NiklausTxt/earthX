import { Suspense, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { GlobeSphere } from './GlobeSphere';
import { Atmosphere } from './Atmosphere';
import { StarField } from './StarField';
import { CloudLayer } from './CloudLayer';
import { CameraSystem } from './CameraSystem';
import { PluginHost } from './PluginHost';

interface GlobeSceneProps {
  children?: ReactNode;
  textureUrl?: string;
}

/**
 * Main scene composition for the EarthX 3D globe.
 *
 * Wraps all core visual elements in an R3F Canvas and provides
 * a plugin host for feature-layer extensions.
 */
export function GlobeScene({ children, textureUrl }: GlobeSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 1000 }}
      style={{ background: '#000000' }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 3, 5]} intensity={0.8} />
        <GlobeSphere textureUrl={textureUrl} />
        <Atmosphere />
        <StarField />
        <CloudLayer />
        <CameraSystem />
        <PluginHost>{children}</PluginHost>
      </Suspense>
    </Canvas>
  );
}

export default GlobeScene;
