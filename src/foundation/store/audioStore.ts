import { create } from 'zustand';

interface AudioState {
  currentAudioUrl: string | null;
  isPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;

  setPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  setProgress: (progress: number) => void;
  setDuration: (duration: number) => void;
  setCurrentAudio: (url: string) => void;
  reset: () => void;
}

export const useAudioStore = create<AudioState>()((set) => ({
  currentAudioUrl: null,
  isPlaying: false,
  volume: 0.7,
  progress: 0,
  duration: 0,

  setPlaying: (isPlaying) => set({ isPlaying }),

  setVolume: (volume) => set({ volume }),

  setProgress: (progress) => set({ progress }),

  setDuration: (duration) => set({ duration }),

  setCurrentAudio: (url) =>
    set({
      currentAudioUrl: url,
      isPlaying: false,
      progress: 0,
      duration: 0,
    }),

  reset: () =>
    set({
      currentAudioUrl: null,
      isPlaying: false,
      volume: 0.7,
      progress: 0,
      duration: 0,
    }),
}));
