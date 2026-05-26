export type LoadedMedia = {
  kind: 'image' | 'video';
  element: HTMLImageElement | HTMLVideoElement;
  name: string;
  width: number;
  height: number;
  objectUrl?: string;
};

export type LoadedImage = LoadedMedia;

export type Size = {
  width: number;
  height: number;
};

export type PanelRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  cornerRadius: number;
};

export type { OutlineMode, StyleFamily, StylePreset, TextureType } from './lib/filters/types';
export type { StylePreset as FilterSettings } from './lib/filters/types';

export type AspectRatioId = 'free' | '4:5' | '3:4' | '9:16' | '1:1';

export type PanelPlacementId = 'center' | 'left' | 'right' | 'full-height' | 'portrait-poster' | 'square';

export type ExportScale = 1 | 2 | 4;
