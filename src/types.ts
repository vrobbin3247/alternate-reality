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

export type FilterSettings = {
  posterizeLevels: number;
  grain: number;
  contrast: number;
  saturation: number;
  opacity: number;
  blur: number;
};
