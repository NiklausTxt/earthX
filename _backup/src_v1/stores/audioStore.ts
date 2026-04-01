import { create } from 'zustand';

interface AudioState {
  currentAudioUrl: string | null;
  isPlaying: boolean;
  isLoading: boolean;
  volume: number;
  duration: number;
  currentTime: number;
  
  play: (url: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  setVolume: (volume: number) => void;
  setLoading: (loading: boolean) => void;
  setDuration: (duration: number) => void;
  setCurrentTime: (time: number) => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  currentAudioUrl: null,
  isPlaying: false,
  isLoading: false,
  volume: 0.7,
  duration: 0,
  currentTime: 0,
  
  play: (url: string) => {
    set({ currentAudioUrl: url, isPlaying: true, isLoading: true });
  },
  
  pause: () => {
    set({ isPlaying: false });
  },
  
  resume: () => {
    set({ isPlaying: true });
  },
  
  stop: () => {
    set({ currentAudioUrl: null, isPlaying: false, currentTime: 0 });
  },
  
  setVolume: (volume: number) => {
    set({ volume: Math.max(0, Math.min(1, volume)) });
  },
  
  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },
  
  setDuration: (duration: number) => {
    set({ duration });
  },
  
  setCurrentTime: (time: number) => {
    set({ currentTime: time });
  },
}));
