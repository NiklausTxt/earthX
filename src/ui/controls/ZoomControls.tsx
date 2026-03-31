import { useCallback } from 'react';
import { useGlobeStore } from '../../foundation/store/index.ts';
import type { ZoomLevel } from '../../foundation/types/index.ts';
import styles from './ZoomControls.module.css';

const ZOOM_ORDER: ZoomLevel[] = ['continent', 'country', 'region', 'city'];

export function ZoomControls() {
  const zoomLevel = useGlobeStore((s) => s.zoomLevel);
  const cameraPosition = useGlobeStore((s) => s.cameraPosition);
  const flyTo = useGlobeStore((s) => s.flyTo);

  const currentIndex = ZOOM_ORDER.indexOf(zoomLevel);

  const handleZoomIn = useCallback(() => {
    if (currentIndex < ZOOM_ORDER.length - 1) {
      flyTo(cameraPosition.lat, cameraPosition.lng);
    }
  }, [currentIndex, flyTo, cameraPosition]);

  const handleZoomOut = useCallback(() => {
    if (currentIndex > 0) {
      flyTo(cameraPosition.lat, cameraPosition.lng);
    }
  }, [currentIndex, flyTo, cameraPosition]);

  return (
    <div className={styles.container}>
      <button className={styles.btn} onClick={handleZoomIn} aria-label="Zoom in">
        +
      </button>
      <button className={styles.btn} onClick={handleZoomOut} aria-label="Zoom out">
        &minus;
      </button>
    </div>
  );
}
