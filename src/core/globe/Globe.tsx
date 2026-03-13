import { useRef, useEffect, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGlobeStore } from '../../stores';
import type { GlobeConfig } from '../../types';

interface GlobeProps {
  config?: Partial<GlobeConfig>;
  textureUrl?: string;
  children?: React.ReactNode;
  onMouseMove?: (lat: number, lng: number) => void;
}

const DEFAULT_CONFIG: GlobeConfig = {
  radius: 1,
  segments: 64,
  texture: {},
  atmosphere: {
    enabled: true,
    color: '#4da6ff',
    intensity: 0.8,
    scale: 1.05,
  },
  rotation: {
    autoRotate: true,
    autoRotateSpeed: 0.001,
  },
};

export function Globe({ config, textureUrl, children, onMouseMove }: GlobeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);
  const textureRef = useRef<THREE.Texture | null>(null);
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  const { camera, raycaster, pointer } = useThree();
  
  const { 
    setCurrentZoom, 
    setDragging, 
    cameraConfig,
  } = useGlobeStore();

  useEffect(() => {
    camera.position.z = 5;
  }, [camera]);

  useEffect(() => {
    if (textureUrl) {
      const loader = new THREE.TextureLoader();
      loader.load(textureUrl, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        textureRef.current = texture;
        if (meshRef.current) {
          const material = meshRef.current.material as THREE.MeshStandardMaterial;
          material.map = texture;
          material.needsUpdate = true;
        }
      });
    }
  }, [textureUrl]);

  useFrame(() => {
    if (meshRef.current && mergedConfig.rotation.autoRotate) {
      meshRef.current.rotation.y += mergedConfig.rotation.autoRotateSpeed;
    }
    
    const distance = camera.position.length();
    setCurrentZoom(distance);
  });

  const handlePointerDown = () => {
    setDragging(true);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handlePointerMove = useCallback((e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    
    if (!meshRef.current || !onMouseMove) return;
    
    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObject(meshRef.current);
    
    if (intersects.length > 0) {
      const point = intersects[0].point.clone();
      
      const worldQuaternion = new THREE.Quaternion();
      meshRef.current.getWorldQuaternion(worldQuaternion);
      const inverseQuaternion = worldQuaternion.clone().invert();
      point.applyQuaternion(inverseQuaternion);
      
      const normalized = point.clone().normalize();
      const lat = 90 - Math.acos(THREE.MathUtils.clamp(normalized.y, -1, 1)) * (180 / Math.PI);
      const lng = Math.atan2(normalized.z, -normalized.x) * (180 / Math.PI);
      
      onMouseMove(lat, lng);
    }
  }, [camera, pointer, raycaster, onMouseMove]);

  return (
    <>
      <mesh
        ref={meshRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onPointerMove={handlePointerMove}
      >
        <sphereGeometry args={[mergedConfig.radius, mergedConfig.segments, mergedConfig.segments]} />
        <meshStandardMaterial
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {mergedConfig.atmosphere.enabled && (
        <mesh ref={atmosphereRef} scale={mergedConfig.atmosphere.scale}>
          <sphereGeometry args={[mergedConfig.radius, 64, 64]} />
          <meshBasicMaterial
            color={mergedConfig.atmosphere.color}
            transparent
            opacity={0.15}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      <OrbitControls
        enablePan={cameraConfig.enablePan}
        enableZoom={cameraConfig.enableZoom}
        minDistance={cameraConfig.minDistance}
        maxDistance={cameraConfig.maxDistance}
        rotateSpeed={cameraConfig.rotateSpeed}
        zoomSpeed={cameraConfig.zoomSpeed}
        dampingFactor={cameraConfig.dampingFactor}
        enableDamping
      />

      {children}
    </>
  );
}
