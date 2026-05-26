import { clampByte, forEachPixel } from './utils';

// Reduces each RGB channel to a small number of tonal steps.
export function applyPosterize(imageData: ImageData, levels: number): ImageData {
  const data = imageData.data;
  const safeLevels = Math.max(2, Math.round(levels));
  const scale = 255 / (safeLevels - 1);

  forEachPixel(imageData, (index) => {
    data[index] = clampByte(Math.round(data[index] / scale) * scale);
    data[index + 1] = clampByte(Math.round(data[index + 1] / scale) * scale);
    data[index + 2] = clampByte(Math.round(data[index + 2] / scale) * scale);
  });

  return imageData;
}

// Quantizes the overall RGB cube to reduce subtle color variation.
export function applyColorQuantization(imageData: ImageData, levels: number): ImageData {
  return levels > 1 ? applyPosterize(imageData, levels) : imageData;
}
