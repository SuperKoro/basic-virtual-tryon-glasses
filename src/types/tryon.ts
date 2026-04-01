export type Theme = 'light' | 'dark';

export interface GlassesSKU {
  id: string;
  name: string;
  glbPath: string;
  thumbnail?: string;
}

export interface PoseState {
  translation: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  pdMm: number;
  confidence: number;
}

export interface TryOnSnapshot {
  id: string;
  skuId: string;
  imageData: string;
  timestamp: number;
}
