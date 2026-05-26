import type { OutlineMode } from '../types';
import { clampByte, cloneImageData, luminance } from './utils';

// Creates a grayscale Sobel edge map.
export function generateEdgeMap(imageData: ImageData, threshold: number): Uint8ClampedArray {
  const { width, height } = imageData;
  const source = imageData.data;
  const edgeMap = new Uint8ClampedArray(width * height);
  const thresholdValue = Math.max(0, Math.min(1, threshold)) * 255;

  const getGray = (x: number, y: number) => {
    const safeX = Math.min(width - 1, Math.max(0, x));
    const safeY = Math.min(height - 1, Math.max(0, y));
    const index = (safeY * width + safeX) * 4;
    return luminance(source[index], source[index + 1], source[index + 2]);
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const gx =
        -getGray(x - 1, y - 1) +
        getGray(x + 1, y - 1) +
        -2 * getGray(x - 1, y) +
        2 * getGray(x + 1, y) +
        -getGray(x - 1, y + 1) +
        getGray(x + 1, y + 1);
      const gy =
        -getGray(x - 1, y - 1) +
        -2 * getGray(x, y - 1) +
        -getGray(x + 1, y - 1) +
        getGray(x - 1, y + 1) +
        2 * getGray(x, y + 1) +
        getGray(x + 1, y + 1);
      const magnitude = Math.sqrt(gx * gx + gy * gy);
      edgeMap[y * width + x] = magnitude > thresholdValue ? clampByte(magnitude) : 0;
    }
  }

  return edgeMap;
}

// Blends dark edge strokes back into the image.
export function blendEdges(
  imageData: ImageData,
  edgeMap: Uint8ClampedArray,
  mode: OutlineMode,
  strength: number,
): ImageData {
  if (mode === 'none' || strength <= 0) {
    return imageData;
  }

  const data = imageData.data;
  const multiplier = mode === 'comic' ? 1.35 : mode === 'ink' ? 1.6 : mode === 'sketch' ? 0.8 : 1;
  const tint = mode === 'sketch' ? 44 : 0;

  for (let pixel = 0; pixel < edgeMap.length; pixel += 1) {
    const amount = Math.min(1, (edgeMap[pixel] / 255) * strength * multiplier);
    const index = pixel * 4;
    data[index] = clampByte(data[index] * (1 - amount) + tint * amount);
    data[index + 1] = clampByte(data[index + 1] * (1 - amount) + tint * amount);
    data[index + 2] = clampByte(data[index + 2] * (1 - amount) + tint * amount);
  }

  return imageData;
}

export function getEdgeSource(imageData: ImageData): ImageData {
  return cloneImageData(imageData);
}
