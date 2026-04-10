import { useState, useEffect, useRef, useCallback } from 'react';
import type { SpeciesDetail, ConservationStatus } from '../../../foundation/types/index.ts';
import { useTranslation } from '../../../foundation/i18n/index.ts';
import styles from './BirdDetailPanel.module.css';

interface BirdDetailPanelProps {
  species: SpeciesDetail | null;
  loading?: boolean;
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

export function BirdDetailPanel({ species, loading, onClose }: BirdDetailPanelProps) {
  const { t } = useTranslation();
  const [showAllAudio, setShowAllAudio] = useState(false);
  const speciesIdRef = useRef(species?.id);

  // Reset when species changes
  if (species?.id !== speciesIdRef.current) {
    speciesIdRef.current = species?.id;
    setShowAllAudio(false);
  }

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

  const displayedAudio = showAllAudio
    ? species.audio
    : species.audio.slice(0, 1);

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
        {species.description.zh ? (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>{t('species.detail')}</h3>
            <p className={styles.description}>{species.description.zh}</p>
          </div>
        ) : species.taxonomy ? (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>{t('species.detail')}</h3>
            <p className={styles.description}>
              {species.taxonomy.order && `${species.taxonomy.order} · `}
              {species.taxonomy.family}
            </p>
          </div>
        ) : null}

        {/* Audio section */}
        {species.audio.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>{t('species.audio')}</h3>
            <div className={styles.audioSlot}>
              {displayedAudio.map((item, idx) => (
                <AudioPlayer key={item.url} item={item} index={idx} />
              ))}
            </div>
            {species.audio.length > 1 && !showAllAudio && (
              <button className={styles.expandBtn} onClick={() => setShowAllAudio(true)}>
                {t('species.showMore')} ({species.audio.length - 1})
              </button>
            )}
          </div>
        )}

        {/* Gallery */}
        {species.media.some((m) => m.type === 'image') ? (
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
        ) : null}

        {/* Loading indicator */}
        {loading && (
          <div className={styles.section}>
            <div className={styles.loading}>
              <span className={styles.spinner} />
              {t('common.loading')}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

// --- Audio Player Component ---

interface AudioPlayerProps {
  item: { url: string; title?: string; duration?: number };
  index: number;
}

function AudioPlayer({ item, index }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(item.duration ?? 0);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  }, [playing]);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || item.duration || 0);
    }
  }, [item.duration]);

  const handleEnded = useCallback(() => {
    setPlaying(false);
    setCurrentTime(0);
  }, []);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={styles.audioItem}>
      <button className={styles.playBtn} onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? '\u275A\u275A' : '\u25B6'}
      </button>
      <div className={styles.audioInfo}>
        <div className={styles.audioTitle}>
          {item.title ?? `Audio ${index + 1}`}
        </div>
        <div
          className={styles.progressBar}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - rect.left) / rect.width;
            if (audioRef.current && duration > 0) {
              audioRef.current.currentTime = ratio * duration;
            }
          }}
        >
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
      </div>
      <span className={styles.audioDuration}>
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>
      <audio
        ref={audioRef}
        src={item.url}
        preload="metadata"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
    </div>
  );
}
