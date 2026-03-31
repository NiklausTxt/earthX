import { Howl } from 'howler';
import { useAudioStore } from '../../foundation/store/index.ts';

class AudioServiceClass {
  private currentHowl: Howl | null = null;

  play(url: string, onEnd?: () => void, onPlay?: () => void): void {
    this.stop();
    this.currentHowl = new Howl({
      src: [url],
      volume: useAudioStore.getState().volume,
      onplay: onPlay,
      onend: onEnd,
      onstop: () => useAudioStore.getState().setPlaying(false),
    });
    this.currentHowl.play();
    useAudioStore.getState().setCurrentAudio(url);
    useAudioStore.getState().setPlaying(true);
  }

  stop(): void {
    this.currentHowl?.stop();
    this.currentHowl = null;
    useAudioStore.getState().setPlaying(false);
  }

  pause(): void {
    this.currentHowl?.pause();
    useAudioStore.getState().setPlaying(false);
  }

  resume(): void {
    this.currentHowl?.play();
    useAudioStore.getState().setPlaying(true);
  }

  setVolume(volume: number): void {
    this.currentHowl?.volume(volume);
    useAudioStore.getState().setVolume(volume);
  }

  seek(time: number): void {
    this.currentHowl?.seek(time);
  }

  getDuration(): number {
    return this.currentHowl?.duration() ?? 0;
  }

  getCurrentTime(): number {
    return this.currentHowl?.seek() ?? 0;
  }
}

export const audioService = new AudioServiceClass();
