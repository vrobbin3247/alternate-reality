import { clampByte, cloneImageData } from './utils';

// Applies a lightweight box blur used for painterly smoothing and soft blur.
export function applyBoxBlur(imageData: ImageData, radius: number): ImageData {
  const safeRadius = Math.round(Math.max(0, radius));
  if (safeRadius === 0) {
    return imageData;
  }

  const source = cloneImageData(imageData);
  const sourceData = source.data;
  const target = imageData.data;
  const horizontal = new Uint8ClampedArray(sourceData.length);
  const { width, height } = imageData;

  // Two one-dimensional passes keep large export renders responsive.
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;

      for (let offsetX = -safeRadius; offsetX <= safeRadius; offsetX += 1) {
        const sampleX = Math.min(width - 1, Math.max(0, x + offsetX));
        const sampleIndex = (y * width + sampleX) * 4;
        red += sourceData[sampleIndex];
        green += sourceData[sampleIndex + 1];
        blue += sourceData[sampleIndex + 2];
        count += 1;
      }

      const index = (y * width + x) * 4;
      horizontal[index] = clampByte(red / count);
      horizontal[index + 1] = clampByte(green / count);
      horizontal[index + 2] = clampByte(blue / count);
      horizontal[index + 3] = sourceData[index + 3];
    }
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let count = 0;

      for (let offsetY = -safeRadius; offsetY <= safeRadius; offsetY += 1) {
        const sampleY = Math.min(height - 1, Math.max(0, y + offsetY));
        const sampleIndex = (sampleY * width + x) * 4;
        red += horizontal[sampleIndex];
        green += horizontal[sampleIndex + 1];
        blue += horizontal[sampleIndex + 2];
        count += 1;
      }

      const index = (y * width + x) * 4;
      target[index] = clampByte(red / count);
      target[index + 1] = clampByte(green / count);
      target[index + 2] = clampByte(blue / count);
    }
  }

  return imageData;
}

// Converts the 0..1 smoothing control into a small blur radius.
export function applySmoothing(imageData: ImageData, smoothing: number): ImageData {
  return applyBoxBlur(imageData, Math.round(Math.max(0, smoothing) * 3));
}
