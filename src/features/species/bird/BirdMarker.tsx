import { useRef, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { DoubleSide, MeshBasicMaterial, Vector3 } from 'three';
import type { Mesh, Group } from 'three';
import { latLngToVector3 } from '../../../core/coordinates.ts';
import { eventBus } from '../../../foundation/events/index.ts';
import { useTranslation } from '../../../foundation/i18n/index.ts';

interface BirdMarkerProps {
  speciesId: string;
  name: string;
  position: { lat: number; lng: number };
  color?: string;
  scientificName?: string;
  image?: string;
  conservationStatus?: string;
}

const CONSERVATION_COLORS: Record<string, string> = {
  LC: '#4caf50',
  NT: '#ff9800',
  VU: '#ff5722',
  EN: '#f44336',
  CR: '#9c27b0',
  EW: '#795548',
  EX: '#795548',
  DD: '#9e9e9e',
};

const CONSERVATION_LABELS: Record<string, string> = {
  LC: 'LC',
  NT: 'NT',
  VU: 'VU',
  EN: 'EN',
  CR: 'CR',
  EW: 'EW',
  EX: 'EX',
  DD: 'DD',
};

export function BirdMarker({
  speciesId,
  name,
  position,
  color = '#4caf50',
  scientificName,
  image,
  conservationStatus,
}: BirdMarkerProps) {
  const ringRef = useRef<Mesh>(null);
  const dotRef = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);

  const pos = latLngToVector3(position.lat, position.lng, 1.01);

  const { t } = useTranslation();

  const handleClick = useCallback(() => {
    eventBus.emit('marker:click', {
      markerId: `${speciesId}-marker`,
      speciesId,
      position: { lat: position.lat, lng: position.lng },
    });
  }, [speciesId, position.lat, position.lng]);

  const handlePointerOver = useCallback(
    (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = 'pointer';
    },
    [],
  );

  const handlePointerOut = useCallback(() => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  }, []);

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const elapsed = clock.getElapsedTime();
      const pulse = (Math.sin(elapsed * Math.PI) + 1) / 2; // 2s cycle
      (ringRef.current.material as MeshBasicMaterial).opacity = 0.15 + pulse * 0.35;
      const scale = 1 + pulse * 0.4;
      ringRef.current.scale.set(scale, scale, scale);
    }
    if (dotRef.current) {
      const targetScale = hovered ? 1.8 : 1;
      dotRef.current.scale.lerp(
        new Vector3(targetScale, targetScale, targetScale),
        0.15,
      );
    }
    // Make the group face outward from center
    if (groupRef.current) {
      groupRef.current.lookAt(0, 0, 0);
    }
  });

  const statusColor = conservationStatus
    ? CONSERVATION_COLORS[conservationStatus] ?? '#9e9e9e'
    : '#9e9e9e';
  const statusLabel = conservationStatus
    ? CONSERVATION_LABELS[conservationStatus] ?? ''
    : '';

  return (
    <group ref={groupRef} position={[pos.x, pos.y, pos.z]}>
      {/* Pulsing ring */}
      <mesh ref={ringRef} rotation={[0, 0, Math.PI / 2]}>
        <ringGeometry args={[0.015, 0.025, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.3}
          side={DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Main dot */}
      <mesh
        ref={dotRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[0.012, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Hover tooltip */}
      {hovered && (
        <Html
          center
          distanceFactor={5}
          style={{ pointerEvents: 'none' }}
          position={[0, 0.06, 0]}
        >
          <div style={tooltipStyle}>
            {image && (
              <img
                src={image}
                alt={name}
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '13px', color: '#fff', lineHeight: 1.3 }}>
                {name}
              </div>
              {scientificName && (
                <div
                  style={{
                    fontSize: '11px',
                    color: 'rgba(255,255,255,0.6)',
                    fontStyle: 'italic',
                    lineHeight: 1.3,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {scientificName}
                </div>
              )}
              {statusLabel && (
                <span
                  style={{
                    display: 'inline-block',
                    marginTop: '4px',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 600,
                    color: '#fff',
                    backgroundColor: statusColor,
                  }}
                >
                  {statusLabel}
                </span>
              )}
            </div>
            <div
              style={{
                fontSize: '10px',
                color: 'rgba(255,255,255,0.5)',
                marginTop: '4px',
                textAlign: 'center',
              }}
            >
              {t('common.clickForDetail')}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

const tooltipStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  padding: '10px 14px',
  borderRadius: '10px',
  background: 'rgba(20, 20, 30, 0.85)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.1)',
  boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
  minWidth: '140px',
  maxWidth: '220px',
  userSelect: 'none',
};
