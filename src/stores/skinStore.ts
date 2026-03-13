import { create } from 'zustand';
import type { SkinConfig, SkinId } from '../types';

interface SkinState {
  currentSkinId: SkinId;
  currentSkin: SkinConfig | null;
  isLoading: boolean;
  availableSkins: SkinConfig[];
  setSkin: (skinId: SkinId) => void;
  loadSkin: (skin: SkinConfig) => void;
  setLoading: (loading: boolean) => void;
  registerSkin: (skin: SkinConfig) => void;
}

export const useSkinStore = create<SkinState>((set, get) => ({
  currentSkinId: 'default',
  currentSkin: null,
  isLoading: false,
  availableSkins: [],
  
  setSkin: (skinId: SkinId) => {
    const { availableSkins } = get();
    const skin = availableSkins.find(s => s.id === skinId);
    if (skin) {
      set({ currentSkinId: skinId, currentSkin: skin });
    }
  },
  
  loadSkin: (skin: SkinConfig) => {
    set({ currentSkin: skin, isLoading: false });
  },
  
  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },
  
  registerSkin: (skin: SkinConfig) => {
    const { availableSkins } = get();
    if (!availableSkins.find(s => s.id === skin.id)) {
      set({ availableSkins: [...availableSkins, skin] });
    }
  },
}));
