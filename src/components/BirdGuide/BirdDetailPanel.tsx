import type { Bird } from '../../types/bird';
import { BirdAudioPlayer } from './BirdAudioPlayer';
import { CONSERVATION_STATUS } from '../../types/bird';
import type { ConservationStatus } from '../../types/bird';
import styles from './BirdGuide.module.css';

interface BirdDetailPanelProps {
  bird: Bird | null;
  onClose: () => void;
}

export function BirdDetailPanel({ bird, onClose }: BirdDetailPanelProps) {
  if (!bird) return null;

  const conservationInfo = CONSERVATION_STATUS[bird.conservationStatus];

  return (
    <div className={styles.detailPanel}>
      <button className={styles.closeButton} onClick={onClose}>
        ✕
      </button>

      <div className={styles.imageContainer}>
        <img
          src={bird.image}
          alt={bird.name}
          className={styles.birdImage}
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/images/bird-icon.svg';
          }}
        />
        <div className={styles.conservationBadge}>
          <div
            className={styles.conservationColor}
            style={{ background: conservationInfo.color }}
          />
          <span>{conservationInfo.label}</span>
        </div>
      </div>

      <div className={styles.birdInfo}>
        <h2 className={styles.birdName}>{bird.name}</h2>
        <h3 className={styles.englishName}>{bird.englishName}</h3>
        <p className={styles.scientificName}>{bird.scientificName}</p>

        {bird.description && (
          <div className={styles.description}>
            <h4>简介</h4>
            <p>{bird.description}</p>
          </div>
        )}

        <div className={styles.locations}>
          <h4>分布位置</h4>
          <div className={styles.locationList}>
            {bird.positions.map((pos, index) => (
              <div key={index} className={styles.locationItem}>
                <span className={styles.locationText}>
                  {pos.lat.toFixed(2)}°N, {pos.lng.toFixed(2)}°E
                </span>
                <span className={styles.zoomLevel}>
                  最低缩放: {bird.minZoomLevel}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.audioSection}>
          <h4>叫声录音</h4>
          <BirdAudioPlayer audioUrl={bird.audioUrlLocal || null} />
        </div>
      </div>
    </div>
  );
}
