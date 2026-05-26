import { applyStylePreset } from './engine';
import type { StylePreset } from './types';
import type { LoadedImage, PanelRect, Size } from '../../types';

type CropRequest = {
  image: LoadedImage;
  panel: PanelRect;
  stageSize: Size;
  preset: StylePreset;
  renderScale?: number;
  frameKey?: number;
};

let lastCropKey = '';
let lastSourceCrop: ImageData | null = null;

export function createFilteredCropCanvas({
  image,
  panel,
  stageSize,
  preset,
  renderScale = 1,
  frameKey = 0,
}: CropRequest): HTMLCanvasElement | null {
  if (stageSize.width === 0 || stageSize.height === 0 || panel.width <= 0 || panel.height <= 0) {
    return null;
  }

  const safeRenderScale = Math.max(1, renderScale);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(panel.width * safeRenderScale));
  canvas.height = Math.max(1, Math.round(panel.height * safeRenderScale));

  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) {
    return null;
  }

  const sourceX = (panel.x / stageSize.width) * image.width;
  const sourceY = (panel.y / stageSize.height) * image.height;
  const sourceWidth = (panel.width / stageSize.width) * image.width;
  const sourceHeight = (panel.height / stageSize.height) * image.height;
  const cropKey = [
    image.name,
    image.width,
    image.height,
    roundForKey(sourceX),
    roundForKey(sourceY),
    roundForKey(sourceWidth),
    roundForKey(sourceHeight),
    canvas.width,
    canvas.height,
    image.kind,
    image.kind === 'video' ? frameKey : 0,
  ].join(':');

  if (lastCropKey !== cropKey || !lastSourceCrop) {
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

    lastSourceCrop = context.getImageData(0, 0, canvas.width, canvas.height);
    lastCropKey = cropKey;
  }

  // Reuse the unfiltered crop while sliders change; every filter stage mutates its own clone.
  const filtered = applyStylePreset(lastSourceCrop, preset);
  context.putImageData(filtered, 0, 0);

  return canvas;
}

export { applyStylePreset } from './engine';
export type { OutlineMode, StyleFamily, StylePreset, TextureType } from './types';

function roundForKey(value: number) {
  return Math.round(value * 100) / 100;
}
