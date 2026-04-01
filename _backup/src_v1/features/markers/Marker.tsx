import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Marker as MarkerType, GeoPosition } from '../../types';
import { useMarkerStore } from '../../stores';

interface MarkerProps {
  marker: MarkerType;
  onClick?: (marker: MarkerType) => void;
}

function latLngToVector3(position: GeoPosition, radius: number = 1.01): THREE.Vector3 {
  const phi = (90 - position.lat) * (Math.PI / 180);
  const theta = (position.lng + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

export function Marker({ marker, onClick }: MarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { selectMarker, setHoveredMarker } = useMarkerStore();

  const position = latLngToVector3(marker.position);

  // Animate ring pulse
  useFrame((state) => {
    const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.5 + 0.5;

    if (ringRef.current) {
      const scale = 1 + pulse * 0.3;
      ringRef.current.scale.setScalar(scale);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.4;
    }

    if (meshRef.current) {
      meshRef.current.scale.setScalar(hovered ? 1.5 : 1);
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    selectMarker(marker);
    onClick?.(marker);
  };

  const handlePointerOver = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setHovered(true);
    setHoveredMarker(marker.id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    setHoveredMarker(null);
    document.body.style.cursor = 'default';
  };

  const markerColor = marker.type === 'bird' ? '#ff6b6b' : '#4ecdc4';

  return (
    <group position={position}>
      {/* Pulsing ring effect */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.015, 0.025, 32]} />
        <meshBasicMaterial
          color={markerColor}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Main marker dot */}
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[0.012, 16, 16]} />
        <meshBasicMaterial color={hovered ? '#ffffff' : markerColor} />
      </mesh>

      {/* Hover card - elegant floating tooltip */}
      {hovered && (
        <Html
          distanceFactor={8}
          position={[0, 0.08, 0]}
          center
          style={{ pointerEvents: 'none', opacity: hovered ? 1 : 0, transition: 'opacity 0.2s' }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(30,30,40,0.95) 0%, rgba(20,20,30,0.98) 100%)',
              borderRadius: '12px',
              padding: '0',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              overflow: 'hidden',
              minWidth: '160px',
              animation: 'fadeInUp 0.2s ease-out',
            }}
          >
            {/* Image section */}
            {marker.data.image && (
              <div
                style={{
                  height: '80px',
                  background: `linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.3) 100%), url(${marker.data.image}) center/cover`,
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: '8px 10px',
                }}
              >
                <span
                  style={{
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 600,
                    textShadow: '0 1px 3px rgba(0,0,0,0.8)',
                    letterSpacing: '0.3px',
                  }}
                >
                  {marker.data.scientificName}
                </span>
              </div>
            )}

            {/* Info section */}
            <div style={{ padding: '10px 12px' }}>
              <div
                style={{
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: 600,
                  marginBottom: '4px',
                }}
              >
                {marker.data.name}
              </div>

              {/* Conservation badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <div
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: markerColor,
                    boxShadow: `0 0 8px ${markerColor}`,
                  }}
                />
                <span
                  style={{
                    color: 'rgba(255,255,255,0.6)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {marker.type === 'bird' ? '鸟类' : '植物'}
                </span>
              </div>
            </div>

            {/* Click hint */}
            <div
              style={{
                borderTop: '1px solid rgba(255,255,255,0.08)',
                padding: '6px 12px',
                color: 'rgba(255,255,255,0.4)',
                fontSize: '9px',
                textAlign: 'center',
              }}
            >
              点击查看详情
            </div>
          </div>

          <style>{`
            @keyframes fadeInUp {
              from {
                opacity: 0;
                transform: translateY(8px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
          `}</style>
        </Html>
      )}
    </group>
  );
}
