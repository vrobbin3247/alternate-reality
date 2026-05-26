import { clampByte, forEachPixel, luminance } from './utils';

// Approximates a dot-screen print by darkening pixels outside luminance-sized dot radii.
export function applyHalftone(imageData: ImageData, size: number): ImageData {
  const cellSize = Math.round(size);
  if (cellSize < 2) {
    return imageData;
  }

  const data = imageData.data;

  forEachPixel(imageData, (index, x, y) => {
    const centerX = Math.floor(x / cellSize) * cellSize + cellSize / 2;
    const centerY = Math.floor(y / cellSize) * cellSize + cellSize / 2;
    const distance = Math.hypot(x - centerX, y - centerY);
    const light = luminance(data[index], data[index + 1], data[index + 2]) / 255;
    const radius = (1 - light) * (cellSize / 1.6);

    if (distance < radius) {
      data[index] = clampByte(data[index] * 0.42);
      data[index + 1] = clampByte(data[index + 1] * 0.42);
      data[index + 2] = clampByte(data[index + 2] * 0.42);
    }
  });

  return imageData;
}
