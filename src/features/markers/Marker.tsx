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
  const [hovered, setHovered] = useState(false);
  const { selectMarker, setHoveredMarker } = useMarkerStore();
  
  const position = latLngToVector3(marker.position);
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.scale.setScalar(hovered ? 1.3 : 1);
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
    <mesh
      ref={meshRef}
      position={position}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <sphereGeometry args={[0.02, 16, 16]} />
      <meshBasicMaterial color={hovered ? '#ffffff' : markerColor} />
      
      {hovered && (
        <Html distanceFactor={10} position={[0, 0.05, 0]}>
          <div className="bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
            {marker.data.name}
          </div>
        </Html>
      )}
    </mesh>
  );
}
