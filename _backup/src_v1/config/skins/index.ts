import type { SkinConfig } from '../../types';

export const defaultSkin: SkinConfig = {
  id: 'default',
  name: '默认地球',
  description: '经典的蓝色地球风格',
  author: 'EarthX Team',
  version: '1.0.0',
  textures: {
    diffuse: '/textures/earth-blue-marble.jpg',
    bump: '/textures/earth-topology.png',
    specular: '/textures/earth-water.png',
    clouds: '/textures/earth-clouds.png',
  },
  atmosphere: {
    enabled: true,
    color: '#4da6ff',
    intensity: 0.8,
    scale: 1.05,
  },
  theme: {
    primary: '#4da6ff',
    secondary: '#2d5a87',
    background: '#0a0a1a',
    text: '#ffffff',
    accent: '#ff6b6b',
  },
  thumbnail: '/textures/thumbnails/default.jpg',
};

export const darkSkin: SkinConfig = {
  id: 'dark',
  name: '暗夜地球',
  description: '夜间灯光视角的地球',
  author: 'EarthX Team',
  version: '1.0.0',
  textures: {
    diffuse: '/textures/earth-night.jpg',
    night: '/textures/earth-night-lights.png',
  },
  atmosphere: {
    enabled: true,
    color: '#1a1a2e',
    intensity: 0.5,
    scale: 1.03,
  },
  theme: {
    primary: '#1a1a2e',
    secondary: '#16213e',
    background: '#000000',
    text: '#e0e0e0',
    accent: '#e94560',
  },
  thumbnail: '/textures/thumbnails/dark.jpg',
};

export const satelliteSkin: SkinConfig = {
  id: 'satellite',
  name: '卫星视图',
  description: '真实卫星影像风格',
  author: 'EarthX Team',
  version: '1.0.0',
  textures: {
    diffuse: '/textures/earth-satellite.jpg',
    bump: '/textures/earth-topology.png',
  },
  atmosphere: {
    enabled: true,
    color: '#87ceeb',
    intensity: 0.6,
    scale: 1.04,
  },
  theme: {
    primary: '#87ceeb',
    secondary: '#4682b4',
    background: '#1a1a2e',
    text: '#ffffff',
    accent: '#ffa500',
  },
  thumbnail: '/textures/thumbnails/satellite.jpg',
};

export const vintageSkin: SkinConfig = {
  id: 'vintage',
  name: '复古地图',
  description: '古典航海地图风格',
  author: 'EarthX Team',
  version: '1.0.0',
  textures: {
    diffuse: '/textures/earth-vintage.jpg',
  },
  atmosphere: {
    enabled: false,
    color: '#d4a574',
    intensity: 0,
    scale: 1,
  },
  theme: {
    primary: '#d4a574',
    secondary: '#8b4513',
    background: '#f5f5dc',
    text: '#3d2914',
    accent: '#8b0000',
  },
  thumbnail: '/textures/thumbnails/vintage.jpg',
};

export const allSkins: SkinConfig[] = [
  defaultSkin,
  darkSkin,
  satelliteSkin,
  vintageSkin,
];
