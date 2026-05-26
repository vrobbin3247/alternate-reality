import { clampByte, forEachPixel, luminance } from './utils';

// Adjusts RGB brightness, contrast, and gamma in a single pass.
export function applyBrightnessContrast(
  imageData: ImageData,
  brightness: number,
  contrast: number,
  gamma: number,
): ImageData {
  const data = imageData.data;
  const gammaValue = Math.max(0.1, gamma);
  const brightnessOffset = brightness * 255;

  forEachPixel(imageData, (index) => {
    for (let channel = 0; channel < 3; channel += 1) {
      const normalized = Math.max(0, Math.min(1, ((data[index + channel] - 128) * contrast + 128 + brightnessOffset) / 255));
      data[index + channel] = clampByte(255 * normalized ** (1 / gammaValue));
    }
  });

  return imageData;
}

// Moves colors toward or away from grayscale luminance.
export function applySaturation(imageData: ImageData, saturation: number): ImageData {
  const data = imageData.data;

  forEachPixel(imageData, (index) => {
    const gray = luminance(data[index], data[index + 1], data[index + 2]);
    data[index] = clampByte(gray + (data[index] - gray) * saturation);
    data[index + 1] = clampByte(gray + (data[index + 1] - gray) * saturation);
    data[index + 2] = clampByte(gray + (data[index + 2] - gray) * saturation);
  });

  return imageData;
}
