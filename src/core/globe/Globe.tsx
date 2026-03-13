import { useRef, useEffect, useCallback } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { useGlobeStore, useMarkerStore } from '../../stores';
import { Marker } from '../../features/markers/Marker';
import type { GlobeConfig } from '../../types';

// 单独的地标标记组件
interface LandmarkMarkerProps {
  position: THREE.Vector3;
}

function LandmarkMarker({ position }: LandmarkMarkerProps) {
  const markerRef = useRef<THREE.Group>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const startTimeRef = useRef<number>(0);

  // 动画初始化
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.scale.setScalar(0);
    }
    startTimeRef.current = performance.now() / 1000;
  }, []);

  useFrame((state) => {
    if (markerRef.current) {
      const elapsed = state.clock.elapsedTime - startTimeRef.current;
      // 前0.4秒的弹性动画
      const progress = Math.min(elapsed / 0.4, 1);
      const easeOutElastic = (t: number) => {
        const c4 = (2 * Math.PI) / 3;
        return t === 0
          ? 0
          : t === 1
          ? 1
          : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
      };

      markerRef.current.scale.setScalar(easeOutElastic(progress));
    }

    // 脉冲波纹动画
    const cycle = (state.clock.elapsedTime % 1.5) / 1.5;
    const scale = 1 + cycle * 0.8;
    const opacity = 1 - cycle * 0.7;

    if (rippleRef.current) {
      rippleRef.current.scale.setScalar(scale);
      (rippleRef.current.material as THREE.MeshBasicMaterial).opacity = opacity * 0.5;
    }
  });

  return (
    <group ref={markerRef} position={position}>
      {/* 脉冲波纹 */}
      <mesh ref={rippleRef}>
        <ringGeometry args={[0.01, 0.012, 32]} />
        <meshBasicMaterial
          color="#ff6b6b"
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 地标图标 - 使用纯 emoji */}
      <Html position={[0, 0.018, 0]} center distanceFactor={12}>
        <div style={{
          animation: 'pinDrop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
          transformOrigin: 'bottom center',
          fontSize: '6px',
          lineHeight: 1,
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))',
        }}>
          📍
        </div>
        <style>{`
          @keyframes pinDrop {
            0% { transform: translateY(-6px) scale(0.2); opacity: 0; }
            65% { transform: translateY(2px) scale(1.08); opacity: 1; }
            100% { transform: translateY(0) scale(1); opacity: 1; }
          }
        `}</style>
      </Html>
    </group>
  );
}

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

function latLngToVector3(lat: number, lng: number, radius: number = 1): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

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
    targetPosition,
    isAnimating,
    setAnimating,
    updateCameraConfig,
    clearTargetPosition,
    landmarkPosition,
    autoRotateEnabled,
    setLandmarkPosition,
    setAutoRotateEnabled,
    zoomLevel,
  } = useGlobeStore();

  const { visibleMarkers, updateVisibleMarkers } = useMarkerStore();

  const targetCameraPos = useRef<THREE.Vector3 | null>(null);
  const animationStartTime = useRef<number>(0);
  const startCameraPos = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    // 初始位置设置到北京
    const initialPos = latLngToVector3(39.9042, 116.4074, 3);
    camera.position.copy(initialPos);
    camera.lookAt(0, 0, 0);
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

  useFrame((state) => {
    // 只有在自动旋转启用且没有动画目标时才旋转
    if (meshRef.current && autoRotateEnabled && mergedConfig.rotation.autoRotate && !targetPosition) {
      meshRef.current.rotation.y += mergedConfig.rotation.autoRotateSpeed;
    }

    const distance = camera.position.length();
    setCurrentZoom(distance);

    // Update visible markers based on zoom level
    updateVisibleMarkers(zoomLevel);

    // 初始化飞行动画
    if (targetPosition && !targetCameraPos.current) {
      const targetPos = latLngToVector3(targetPosition.lat, targetPosition.lng, targetPosition.distance);
      targetCameraPos.current = targetPos;
      startCameraPos.current = camera.position.clone();
      animationStartTime.current = state.clock.elapsedTime;
      setAnimating(true);
    }

    // 执行飞行动画
    if (targetCameraPos.current && startCameraPos.current) {
      const duration = 1.5;
      const elapsed = state.clock.elapsedTime - animationStartTime.current;
      const progress = Math.min(elapsed / duration, 1);

      // Cubic easing out
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      const currentPos = new THREE.Vector3().lerpVectors(
        startCameraPos.current,
        targetCameraPos.current,
        easeProgress
      );

      camera.position.copy(currentPos);
      camera.lookAt(0, 0, 0);

      if (progress >= 1) {
        // 动画完成，设置地标并停止自动旋转
        if (targetPosition) {
          setLandmarkPosition({ lat: targetPosition.lat, lng: targetPosition.lng });
          setAutoRotateEnabled(false);
        }
        targetCameraPos.current = null;
        startCameraPos.current = null;
        setAnimating(false);
        clearTargetPosition(); // 清理目标位置，允许下次飞行
      }
    }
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
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {landmarkPosition && <LandmarkMarker position={latLngToVector3(landmarkPosition.lat, landmarkPosition.lng, mergedConfig.radius)} />}

      {/* Render bird/plant markers */}
      {visibleMarkers.map((marker) => (
        <Marker key={marker.id} marker={marker} />
      ))}

      <OrbitControls
        enablePan={cameraConfig.enablePan && !isAnimating}
        enableZoom={cameraConfig.enableZoom && !isAnimating}
        enableRotate={!isAnimating}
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
