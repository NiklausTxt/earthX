import { useTranslation } from '../../foundation/i18n/index.ts';
import { useGlobeStore } from '../../foundation/store/index.ts';
import { CoordDisplay } from '../overlays/CoordDisplay.tsx';
import styles from './BottomBar.module.css';

const ZOOM_LABEL_KEYS: Record<string, string> = {
  continent: 'zoom.continent',
  country: 'zoom.country',
  region: 'zoom.region',
  city: 'zoom.city',
};

export function BottomBar() {
  const { t } = useTranslation();
  const cameraPosition = useGlobeStore((s) => s.cameraPosition);
  const zoomLevel = useGlobeStore((s) => s.zoomLevel);

  return (
    <footer className={styles.bottomBar}>
      <div className={styles.coord}>
        <CoordDisplay lat={cameraPosition.lat} lng={cameraPosition.lng} />
      </div>
      <div className={styles.zoomLabel}>{t(ZOOM_LABEL_KEYS[zoomLevel] ?? zoomLevel)}</div>
    </footer>
  );
}
