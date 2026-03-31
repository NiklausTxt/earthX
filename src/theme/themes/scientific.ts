import type { Theme } from '../../foundation/types/index.ts';

export const scientificTheme: Theme = {
  id: 'scientific',
  name: { zh: '写实科技', en: 'Scientific' },
  globe: {
    texture: '/textures/earth-day.jpg',
    atmosphere: { color: '#4fc3f7', power: 3 },
    stars: { count: 5000, size: 0.5 },
    clouds: { opacity: 0.4, speed: 0.02 },
    postProcessing: { bloom: 0.3, ssao: true },
    lighting: {
      ambient: { intensity: 0.4, color: '#404060' },
      directional: { intensity: 1.0, position: [5, 3, 5], color: '#ffffff' },
    },
    fog: { near: 10, far: 100, color: '#0a0a1a' },
  },
  tokens: {
    colors: {
      background: '#0a0a1a',
      surface: '#1a1a2e',
      primary: '#4fc3f7',
      text: '#e0e0e0',
      accent: '#ff6f00',
    },
    fonts: { heading: 'Inter, system-ui, sans-serif', body: 'Inter, system-ui, sans-serif' },
    radius: { card: 12, button: 8 },
    spacing: { xs: 4, sm: 8, md: 16, lg: 24 },
  },
  marker: {
    bird: { color: '#ff6f00', glow: true },
    plant: { color: '#4caf50', glow: false },
    pulse: { duration: 2, scale: 1.5 },
  },
};
