import { useRef, useEffect } from 'react';
import { Howl } from 'howler';
import { useAudioStore } from '../../stores';

import styles from './BirdGuide.module.css';

export function BirdAudioPlayer({ audioUrl }: { audioUrl: string | null }) {
  const { setDuration, setCurrentTime } = useAudioStore();
  const soundRef = useRef<Howl | null>(null);
  const intervalRef = useRef<number | null>(null);

  // 无音频状态
  if (!audioUrl) {
    return <div className={styles.noAudio}>暂无录音</div>;
  }

  useEffect(() => {
    const sound = new Howl({ src: audioUrl, html5: true });
    soundRef.current = sound;

    sound.on('load', () => {
      setDuration(sound.duration() || 0);
    });

    sound.on('play', () => {
      intervalRef.current = window.setInterval(() => {
        const seek = sound.seek();
        setCurrentTime(typeof seek === 'number' ? seek : 0);
      }, 100);
    });

    sound.on('pause', () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    });

    sound.on('end', () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setCurrentTime(0);
    });

    sound.on('loaderror', () => {
      console.error('Audio load error:', audioUrl);
    });

    return () => {
      sound.unload();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [audioUrl, setDuration, setCurrentTime]);

  const { isPlaying, currentTime, duration } = useAudioStore();
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={styles.audioPlayer}>
      <button onClick={() => soundRef.current?.play()} className={styles.playButton}>
        {isPlaying ? '⏸' : '▶'}
      </button>
      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${progress}%` }} />
      </div>
      <span className={styles.time}>{formatTime(currentTime)} / {formatTime(duration)}</span>
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
