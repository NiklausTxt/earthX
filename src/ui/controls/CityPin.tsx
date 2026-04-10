import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { DoubleSide, Vector3 } from 'three';
import type { Mesh } from 'three';
import { latLngToVector3 } from '../../core/coordinates.ts';
import { useUiStore, type CityPin as CityPinType } from '../../foundation/store/uiStore.ts';

const FADE_IN_SPEED = 4;
const FADE_OUT_SPEED = 3;
const AUTO_HIDE_MS = 4000;

export function CityPin() {
  const cityPin = useUiStore((s) => s.cityPin);
  const meshRef = useRef<Mesh>(null);
  const materialRef = useRef<{ opacity: number }>({ opacity: 0 });

  const [display, setDisplay] = useState<{ pin: CityPinType; fading: boolean } | null>(null);

  // Show new pin with fade in
  useEffect(() => {
    if (!cityPin) return;
    materialRef.current.opacity = 0;
    setDisplay({ pin: cityPin, fading: false });
    const timer = setTimeout(() => setDisplay((d) => d ? { ...d, fading: true } : null), AUTO_HIDE_MS);
    return () => clearTimeout(timer);
  }, [cityPin]);

  useFrame((_, delta) => {
    if (!display) return;
    const mat = materialRef.current;
    if (display.fading) {
      mat.opacity = Math.max(0, mat.opacity - FADE_OUT_SPEED * delta);
      if (mat.opacity <= 0) setDisplay(null);
    } else {
      mat.opacity = Math.min(1, mat.opacity + FADE_IN_SPEED * delta);
    }
    if (meshRef.current) {
      const pos = latLngToVector3(display.pin.lat, display.pin.lng, 1, 0.01);
      meshRef.current.position.copy(pos);
      meshRef.current.lookAt(new Vector3(0, 0, 0));
    }
  });

  if (!display) return null;

  const o = materialRef.current.opacity;

  return (
    <mesh ref={meshRef}>
      <circleGeometry args={[0.02, 16]} />
      <meshBasicMaterial color="#ff5252" side={DoubleSide} transparent opacity={o * 0.9} />
      {o > 0.05 && (
        <Html
          position={[0, 0.03, 0]}
          center
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            style={{
              background: `rgba(0,0,0,${0.7 * o})`,
              color: `rgba(255,255,255,${o})`,
              padding: '3px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              whiteSpace: 'nowrap',
              backdropFilter: 'blur(4px)',
              border: `1px solid rgba(255,82,82,${0.4 * o})`,
              transition: 'opacity 0.1s',
            }}
          >
            {display.pin.name}
          </div>
        </Html>
      )}
    </mesh>
  );
}
