import { useEffect } from 'react';
import type { SpeciesDetail, ConservationStatus } from '../../../foundation/types/index.ts';
import { useTranslation } from '../../../foundation/i18n/index.ts';
import styles from './BirdDetailPanel.module.css';

interface BirdDetailPanelProps {
  species: SpeciesDetail | null;
  onClose: () => void;
}

const CONSERVATION_COLORS: Record<ConservationStatus, string> = {
  LC: '#4caf50',
  NT: '#ff9800',
  VU: '#ff5722',
  EN: '#f44336',
  CR: '#9c27b0',
  EW: '#795548',
  EX: '#795548',
  DD: '#9e9e9e',
};

const CONSERVATION_LABELS: Record<ConservationStatus, string> = {
  LC: 'LC',
  NT: 'NT',
  VU: 'VU',
  EN: 'EN',
  CR: 'CR',
  EW: 'EW',
  EX: 'EX',
  DD: 'DD',
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function BirdDetailPanel({ species, onClose }: BirdDetailPanelProps) {
  const { t } = useTranslation();

  // Handle escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (species) {
      document.addEventListener('keydown', handler);
    }
    return () => document.removeEventListener('keydown', handler);
  }, [species, onClose]);

  if (!species) return null;

  const statusColor = CONSERVATION_COLORS[species.conservationStatus];
  const statusLabel = CONSERVATION_LABELS[species.conservationStatus];

  const bannerImage =
    species.media.find((m) => m.type === 'image')?.url ?? species.image ?? '';

  return (
    <aside className={`${styles.panel} ${species ? styles.open : ''}`}>
      {/* Close button */}
      <button className={styles.closeBtn} onClick={onClose} aria-label={t('common.close')}>
        &times;
      </button>

      {/* Banner image */}
      {bannerImage && (
        <div className={styles.banner}>
          <img src={bannerImage} alt={species.name.zh} className={styles.bannerImg} />
          <div className={styles.bannerOverlay}>
            <span className={styles.scientificName}>{species.scientificName}</span>
          </div>
        </div>
      )}

      {/* Content */}
      <div className={styles.content}>
        {/* Name and status */}
        <div className={styles.header}>
          <h2 className={styles.nameZh}>{species.name.zh}</h2>
          <p className={styles.nameEn}>{species.name.en}</p>
          <span
            className={styles.statusBadge}
            style={{ backgroundColor: statusColor }}
          >
            {statusLabel}
          </span>
        </div>

        {/* Conservation status */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('species.conservation')}</h3>
          <div className={styles.statusRow}>
            <span
              className={styles.statusDot}
              style={{ backgroundColor: statusColor }}
            />
            <span>{statusLabel}</span>
          </div>
        </div>

        {/* Description */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>{t('species.detail')}</h3>
          <p className={styles.description}>{species.description.zh}</p>
        </div>

        {/* Audio section */}
        {species.audio.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>{t('species.audio')}</h3>
            <div id="audio-player-slot" className={styles.audioSlot}>
              {species.audio.map((item, idx) => (
                <div key={idx} className={styles.audioItem}>
                  <span className={styles.audioTitle}>
                    {item.title ?? `Audio ${idx + 1}`}
                  </span>
                  {item.duration != null && (
                    <span className={styles.audioDuration}>
                      {formatTime(item.duration)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gallery */}
        {species.media.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>{t('species.gallery')}</h3>
            <div className={styles.gallery}>
              {species.media
                .filter((m) => m.type === 'image')
                .map((m, idx) => (
                  <div key={idx} className={styles.galleryItem}>
                    <img src={m.url} alt={m.title ?? `Media ${idx + 1}`} />
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
