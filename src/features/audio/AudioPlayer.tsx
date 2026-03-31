import { useEffect, useRef, useCallback, useState } from 'react';
import { audioService } from './AudioService.ts';
import { useAudioStore } from '../../foundation/store/index.ts';
import { useTranslation } from '../../foundation/i18n/index.ts';
import styles from './AudioPlayer.module.css';

interface AudioPlayerProps {
  audioUrl?: string;
  title?: string;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function AudioPlayer({ audioUrl, title }: AudioPlayerProps) {
  const { t } = useTranslation();
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const volume = useAudioStore((s) => s.volume);
  const progressRef = useRef(0);
  const [duration, setDuration] = useState(1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Play when audioUrl changes
  useEffect(() => {
    if (!audioUrl) {
      audioService.stop();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    audioService.play(
      audioUrl,
      () => {
        // onEnd
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      },
      () => {
        // onPlay
        const dur = audioService.getDuration();
        if (dur > 0) setDuration(dur);
      },
    );

    // Progress polling
    intervalRef.current = setInterval(() => {
      progressRef.current = audioService.getCurrentTime();
      const progressBar = document.getElementById(
        'audio-progress-bar',
      ) as HTMLInputElement | null;
      if (progressBar) {
        progressBar.value = String(progressRef.current);
        const display = document.getElementById('audio-time-display');
        if (display) {
          display.textContent = `${formatTime(progressRef.current)} / ${formatTime(audioService.getDuration())}`;
        }
      }
    }, 100);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [audioUrl]);

  const handlePlayPause = useCallback(() => {
    if (!audioUrl) return;
    if (isPlaying) {
      audioService.pause();
    } else {
      audioService.resume();
    }
  }, [audioUrl, isPlaying]);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const time = parseFloat(e.target.value);
      audioService.seek(time);
      progressRef.current = time;
    },
    [],
  );

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const vol = parseFloat(e.target.value);
      audioService.setVolume(vol);
    },
    [],
  );

  if (!audioUrl) {
    return (
      <div className={styles.container}>
        <div className={styles.noAudio}>{t('species.noData')}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {title && <div className={styles.title}>{title}</div>}

      <div className={styles.controls}>
        <button
          className={styles.playBtn}
          onClick={handlePlayPause}
          aria-label={isPlaying ? t('audio.pause') : t('audio.play')}
        >
          {isPlaying ? '\u275A\u275A' : '\u25B6'}
        </button>

        <input
          id="audio-progress-bar"
          type="range"
          className={styles.progressBar}
          min={0}
          max={duration}
          step={0.1}
          defaultValue={0}
          onChange={handleSeek}
        />

        <span id="audio-time-display" className={styles.timeDisplay}>
          0:00 / 0:00
        </span>
      </div>

      <div className={styles.volumeRow}>
        <span className={styles.volumeLabel}>{t('audio.volume')}</span>
        <input
          type="range"
          className={styles.volumeSlider}
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={handleVolumeChange}
        />
      </div>
    </div>
  );
}
