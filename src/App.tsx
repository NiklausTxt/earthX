import { Canvas } from '@react-three/fiber';
import { Globe } from './core/globe';
import { SearchPanel } from './components/SearchPanel';
import { BirdGuide } from './components/BirdGuide';
import { useSkinStore, useGlobeStore, useMarkerStore } from './stores';
import { allSkins } from './config/skins';
import { useEffect, useState, useCallback } from 'react';

function Scene({ onMouseMove }: { onMouseMove?: (lat: number, lng: number) => void }) {
  const { currentSkin, setSkin } = useSkinStore();
  const { zoomLevel } = useGlobeStore();
  const { updateVisibleMarkers } = useMarkerStore();

  useEffect(() => {
    allSkins.forEach(skin => {
      useSkinStore.getState().registerSkin(skin);
    });
    setSkin('default');
  }, [setSkin]);

  useEffect(() => {
    updateVisibleMarkers(zoomLevel);
  }, [zoomLevel, updateVisibleMarkers]);

  return (
    <Globe 
      textureUrl="/textures/earth-day.jpg"
      config={currentSkin ? {
        atmosphere: currentSkin.atmosphere,
      } : undefined}
      onMouseMove={onMouseMove}
    >
    </Globe>
  );
}

function formatCoordinate(value: number, isLat: boolean): string {
  const abs = Math.abs(value);
  const degrees = Math.floor(abs);
  const minutes = Math.floor((abs - degrees) * 60);
  const seconds = ((abs - degrees - minutes / 60) * 3600).toFixed(1);
  
  let direction: string;
  if (isLat) {
    direction = value >= 0 ? 'N' : 'S';
  } else {
    direction = value >= 0 ? 'E' : 'W';
  }
  
  return `${degrees}°${minutes}'${seconds}"${direction}`;
}

function App() {
  const [cursorPosition, setCursorPosition] = useState<{ lat: number; lng: number } | null>(null);

  const handleMouseMove = useCallback((lat: number, lng: number) => {
    setCursorPosition({ lat, lng });
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a1a' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 3, 5]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <Scene onMouseMove={handleMouseMove} />
      </Canvas>
      
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        color: 'white',
        fontFamily: 'system-ui, sans-serif',
      }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>🌍 EarthX</h1>
        <p style={{ margin: '8px 0 0', fontSize: 14, opacity: 0.7 }}>
          全球生物图鉴平台
        </p>
      </div>

      <SearchPanel />
      <BirdGuide />

      <div style={{
        position: 'absolute',
        top: 20,
        right: 20,
        color: 'white',
        fontFamily: 'monospace',
        fontSize: 14,
        background: 'rgba(0, 0, 0, 0.6)',
        padding: '12px 16px',
        borderRadius: 8,
        backdropFilter: 'blur(10px)',
        minWidth: 180,
      }}>
        <div style={{ 
          fontSize: 12, 
          opacity: 0.6, 
          marginBottom: 8,
          textTransform: 'uppercase',
          letterSpacing: 1,
        }}>
          鼠标位置
        </div>
        {cursorPosition ? (
          <>
            <div style={{ marginBottom: 4 }}>
              <span style={{ opacity: 0.6, marginRight: 8 }}>纬度</span>
              <span style={{ fontWeight: 'bold' }}>
                {formatCoordinate(cursorPosition.lat, true)}
              </span>
            </div>
            <div>
              <span style={{ opacity: 0.6, marginRight: 8 }}>经度</span>
              <span style={{ fontWeight: 'bold' }}>
                {formatCoordinate(cursorPosition.lng, false)}
              </span>
            </div>
          </>
        ) : (
          <div style={{ opacity: 0.5 }}>
            将鼠标移到地球上
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
