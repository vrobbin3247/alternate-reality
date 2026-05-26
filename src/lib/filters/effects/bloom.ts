import { applyBoxBlur } from './smoothing';
import { clampByte, cloneImageData, luminance } from './utils';

// Creates a simple highlight glow by blurring bright pixels and adding them back.
export function applyBloom(imageData: ImageData, amount: number): ImageData {
  if (amount <= 0) {
    return imageData;
  }

  const glow = cloneImageData(imageData);
  const glowData = glow.data;

  for (let index = 0; index < glowData.length; index += 4) {
    const light = luminance(glowData[index], glowData[index + 1], glowData[index + 2]) / 255;
    const keep = Math.max(0, (light - 0.62) / 0.38);
    glowData[index] *= keep;
    glowData[index + 1] *= keep;
    glowData[index + 2] *= keep;
  }

  applyBoxBlur(glow, 3);

  const data = imageData.data;
  for (let index = 0; index < data.length; index += 4) {
    data[index] = clampByte(data[index] + glowData[index] * amount);
    data[index + 1] = clampByte(data[index + 1] + glowData[index + 1] * amount);
    data[index + 2] = clampByte(data[index + 2] + glowData[index + 2] * amount);
  }

  return imageData;
}
