import type { TextureConfig, AtmosphereConfig } from './globe';

export interface ThemeConfig {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
}

export interface SkinConfig {
  id: string;
  name: string;
  description: string;
  author?: string;
  version: string;
  textures: TextureConfig;
  atmosphere: AtmosphereConfig;
  theme: ThemeConfig;
  thumbnail?: string;
}

export interface SkinPreset {
  id: string;
  name: string;
  config: SkinConfig;
}

export type SkinId = 'default' | 'dark' | 'satellite' | 'vintage' | 'custom';
