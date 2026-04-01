import { useRef, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGlobeStore } from '../foundation/store/globeStore';
import { getZoomLevel } from '../foundation/types/geo';
import { eventBus } from '../foundation/events/EventBus';
import { latLngToVector3, vector3ToLatLng } from './coordinates';

const GLOBE_RADIUS = 1;
const FLY_DURATION = 1.5;

/**
 * Cubic ease-in-out function.
 */
function cubicEaseInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Camera control system with flyTo animation, zoom tracking, and raycasting.
 *
 * Integrates with the foundation globeStore for state management
 * and the event bus for emitting camera events.
 */
export function CameraSystem() {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const globeRef = useRef<THREE.Mesh>(null);

  const {
    targetPosition,
    isAnimating,
    autoRotateEnabled,
    setAnimating,
    setZoomLevel: storeSetZoomLevel,
    clearTargetPosition,
  } = useGlobeStore();

  const { camera, raycaster, pointer } = useThree();

  // Fly animation state
  const flyState = useRef<{
    startCameraPos: THREE.Vector3;
    targetCameraPos: THREE.Vector3;
    startTime: number;
  } | null>(null);

  // Initialize fly when targetPosition changes
  useFrame((state) => {
    const distance = camera.position.length();
    storeSetZoomLevel(getZoomLevel(distance));

    // Start a new fly animation
    if (targetPosition && !flyState.current && !isAnimating) {
      const targetPos = latLngToVector3(
        targetPosition.lat,
        targetPosition.lng,
        targetPosition.distance,
      );
      flyState.current = {
        startCameraPos: camera.position.clone(),
        targetCameraPos: targetPos,
        startTime: state.clock.elapsedTime,
      };
      setAnimating(true);
    }

    // Execute fly animation
    if (flyState.current) {
      const elapsed = state.clock.elapsedTime - flyState.current.startTime;
      const progress = Math.min(elapsed / FLY_DURATION, 1);
      const easedProgress = cubicEaseInOut(progress);

      const currentPos = new THREE.Vector3().lerpVectors(
        flyState.current.startCameraPos,
        flyState.current.targetCameraPos,
        easedProgress,
      );
      camera.position.copy(currentPos);
      camera.lookAt(0, 0, 0);

      if (progress >= 1) {
        const finalPos = flyState.current.targetCameraPos;
        const { lat, lng } = vector3ToLatLng(finalPos);
        flyState.current = null;
        clearTargetPosition();
        setAnimating(false);
        eventBus.emit('camera:flyComplete', {
          position: { lat, lng },
          zoomLevel: getZoomLevel(camera.position.length()),
        });
      }
    }
  });

  const handlePointerMove = useCallback(() => {
    if (!globeRef.current || isAnimating) return;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObject(globeRef.current);

    if (intersects.length > 0) {
      const point = intersects[0].point.clone();

      // Account for globe rotation via inverse quaternion
      const worldQuaternion = new THREE.Quaternion();
      globeRef.current.getWorldQuaternion(worldQuaternion);
      const inverseQuaternion = worldQuaternion.clone().invert();
      point.applyQuaternion(inverseQuaternion);

      const { lat, lng } = vector3ToLatLng(point);
      // Emit pointer position for any listeners
      eventBus.emit('marker:click', {
        markerId: '__pointer__',
        position: { lat, lng },
      });
    }
  }, [camera, pointer, raycaster, isAnimating]);

  return (
    <>
      <mesh ref={globeRef} visible={false}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      </mesh>
      <mesh onPointerMove={handlePointerMove} visible={false}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
      </mesh>
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        minDistance={1.5}
        maxDistance={10}
        enablePan={false}
        autoRotate={autoRotateEnabled}
        autoRotateSpeed={0.5}
        enableRotate={!isAnimating}
        enableZoom={!isAnimating}
      />
    </>
  );
}
