export type StyleFamily =
  | 'poster'
  | 'duotone'
  | 'painterly'
  | 'ink'
  | 'watercolor'
  | 'comic'
  | 'pixel'
  | 'blueprint'
  | 'film';

export type TextureType = 'none' | 'grain' | 'paper' | 'halftone' | 'canvas' | 'speckle' | 'scanline';

export type OutlineMode = 'none' | 'soft' | 'ink' | 'comic' | 'sketch';

export type StylePreset = {
  id: string;
  name: string;
  family: StyleFamily;
  description: string;
  palette: string[];
  brightness: number;
  contrast: number;
  saturation: number;
  gamma: number;
  smoothing: number;
  posterizeLevels: number;
  colorQuantization: number;
  paletteStrength: number;
  preserveLuminance: boolean;
  outlineMode: OutlineMode;
  edgeStrength: number;
  edgeThreshold: number;
  texture: TextureType;
  textureAmount: number;
  grainAmount: number;
  blur: number;
  bloom: number;
  halftoneSize: number;
  pixelate: number;
  dithering: boolean;
  opacity: number;
};
