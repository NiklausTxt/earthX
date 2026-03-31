export interface ThemeGlobe {
  texture: string;
  atmosphere: { color: string; power: number };
  stars: { count: number; size: number };
  clouds: { opacity: number; speed: number };
  postProcessing: { bloom: number; ssao: boolean };
  lighting: {
    ambient: { intensity: number; color: string };
    directional: { intensity: number; position: [number, number, number]; color: string };
  };
  fog: { near: number; far: number; color: string };
}

export interface DesignTokens {
  colors: {
    background: string;
    surface: string;
    primary: string;
    text: string;
    accent: string;
  };
  fonts: { heading: string; body: string };
  radius: { card: number; button: number };
  spacing: { xs: number; sm: number; md: number; lg: number };
}

export interface MarkerStyle {
  color: string;
  glow: boolean;
}

export interface ThemeMarker {
  bird: MarkerStyle;
  plant: MarkerStyle;
  pulse: { duration: number; scale: number };
}

export interface Theme {
  id: string;
  name: { zh: string; en: string };
  globe: ThemeGlobe;
  tokens: DesignTokens;
  marker: ThemeMarker;
}
