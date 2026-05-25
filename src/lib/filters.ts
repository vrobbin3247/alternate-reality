import type { FilterSettings, LoadedImage, PanelRect, Size } from '../types';

type RGB = [number, number, number];

type CropRequest = {
  image: LoadedImage;
  panel: PanelRect;
  stageSize: Size;
  filters: FilterSettings;
};

const GRADIENT_STOPS: Array<{ at: number; color: RGB }> = [
  { at: 0, color: [22, 16, 32] },
  { at: 0.32, color: [116, 31, 76] },
  { at: 0.62, color: [217, 48, 57] },
  { at: 0.84, color: [248, 111, 31] },
  { at: 1, color: [255, 223, 88] },
];

export function createFilteredCropCanvas({
  image,
  panel,
  stageSize,
  filters,
}: CropRequest): HTMLCanvasElement | null {
  if (stageSize.width === 0 || stageSize.height === 0 || panel.width <= 0 || panel.height <= 0) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(panel.width));
  canvas.height = Math.max(1, Math.round(panel.height));

  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    return null;
  }

  const sourceX = (panel.x / stageSize.width) * image.width;
  const sourceY = (panel.y / stageSize.height) * image.height;
  const sourceWidth = (panel.width / stageSize.width) * image.width;
  const sourceHeight = (panel.height / stageSize.height) * image.height;

  context.save();
  context.filter = filters.blur > 0 ? `blur(${filters.blur}px)` : 'none';
  context.drawImage(
    image.element,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  context.restore();

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  applyPosterFilter(imageData, filters);
  context.putImageData(imageData, 0, 0);

  return canvas;
}

function applyPosterFilter(imageData: ImageData, filters: FilterSettings) {
  const data = imageData.data;
  const levels = Math.max(2, Math.round(filters.posterizeLevels));
  const contrast = filters.contrast;
  const saturation = filters.saturation;
  const grainStrength = filters.grain;

  for (let index = 0; index < data.length; index += 4) {
    let red = data[index];
    let green = data[index + 1];
    let blue = data[index + 2];

    [red, green, blue] = applyContrast(red, green, blue, contrast);
    [red, green, blue] = applySaturation(red, green, blue, saturation);

    const luma = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 255;
    const stepped = Math.round(luma * (levels - 1)) / (levels - 1);
    const mapped = gradientMap(stepped);
    const noise = stableNoise(index, imageData.width) * grainStrength;

    data[index] = clampByte(mapped[0] + noise);
    data[index + 1] = clampByte(mapped[1] + noise * 0.72);
    data[index + 2] = clampByte(mapped[2] + noise * 0.52);
  }
}

function applyContrast(red: number, green: number, blue: number, contrast: number): RGB {
  return [
    clampByte((red - 128) * contrast + 128),
    clampByte((green - 128) * contrast + 128),
    clampByte((blue - 128) * contrast + 128),
  ];
}

function applySaturation(red: number, green: number, blue: number, saturation: number): RGB {
  const gray = red * 0.2126 + green * 0.7152 + blue * 0.0722;

  return [
    clampByte(gray + (red - gray) * saturation),
    clampByte(gray + (green - gray) * saturation),
    clampByte(gray + (blue - gray) * saturation),
  ];
}

function gradientMap(value: number): RGB {
  const t = Math.min(Math.max(value, 0), 1);
  const nextStopIndex = GRADIENT_STOPS.findIndex((stop) => stop.at >= t);
  const nextStop = GRADIENT_STOPS[nextStopIndex] ?? GRADIENT_STOPS[GRADIENT_STOPS.length - 1];
  const previousStop = GRADIENT_STOPS[Math.max(0, nextStopIndex - 1)] ?? GRADIENT_STOPS[0];
  const span = Math.max(0.0001, nextStop.at - previousStop.at);
  const localT = (t - previousStop.at) / span;

  return [
    lerp(previousStop.color[0], nextStop.color[0], localT),
    lerp(previousStop.color[1], nextStop.color[1], localT),
    lerp(previousStop.color[2], nextStop.color[2], localT),
  ];
}

function stableNoise(index: number, width: number): number {
  const pixel = index / 4;
  const x = pixel % width;
  const y = Math.floor(pixel / width);
  const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return (hash - Math.floor(hash) - 0.5) * 2;
}

function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}
