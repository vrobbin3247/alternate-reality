export type LoadedImage = {
  element: HTMLImageElement;
  name: string;
  width: number;
  height: number;
};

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

export type RGB = [number, number, number];

export type GradientStop = {
  at: number;
  color: RGB;
};

export type FilterSettings = {
  posterizeLevels: number;
  grain: number;
  contrast: number;
  saturation: number;
  opacity: number;
  blur: number;
  gradientStops: GradientStop[];
};

export type StylePreset = {
  id: string;
  name: string;
  filters: FilterSettings;
};

export type AspectRatioId = 'free' | '4:5' | '3:4' | '9:16' | '1:1';

export type PanelPlacementId = 'center' | 'left' | 'right' | 'full-height' | 'portrait-poster' | 'square';

export type ExportScale = 1 | 2 | 4;
