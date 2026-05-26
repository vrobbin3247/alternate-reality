import { clampByte, luminance } from './utils';

const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Adds ordered Bayer dithering for print and pixel presets.
export function applyDithering(imageData: ImageData): ImageData {
  const { width, height, data } = imageData;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const threshold = (BAYER_4[y % 4][x % 4] / 16 - 0.5) * 44;
      const light = luminance(data[index], data[index + 1], data[index + 2]);
      const direction = light > 128 ? 1 : -1;
      data[index] = clampByte(data[index] + threshold * direction);
      data[index + 1] = clampByte(data[index + 1] + threshold * direction);
      data[index + 2] = clampByte(data[index + 2] + threshold * direction);
    }
  }

  return imageData;
}
