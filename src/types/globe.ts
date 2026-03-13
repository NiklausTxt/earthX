export interface GlobeConfig {
  radius: number;
  segments: number;
  texture: TextureConfig;
  atmosphere: AtmosphereConfig;
  rotation: RotationConfig;
}

export interface TextureConfig {
  diffuse?: string;
  bump?: string;
  specular?: string;
  night?: string;
  clouds?: string;
}

export interface AtmosphereConfig {
  enabled: boolean;
  color: string;
  intensity: number;
  scale: number;
}

export interface RotationConfig {
  autoRotate: boolean;
  autoRotateSpeed: number;
}

export interface CameraConfig {
  minDistance: number;
  maxDistance: number;
  enablePan: boolean;
  enableZoom: boolean;
  rotateSpeed: number;
  zoomSpeed: number;
  dampingFactor: number;
}

export interface InteractionState {
  isDragging: boolean;
  isRotating: boolean;
  isZooming: boolean;
  currentZoom: number;
  focusedPosition: [number, number] | null;
}
