import type { TextureType } from '../types';
import { clampByte, forEachPixel, stableNoise } from './utils';

// Adds procedural texture without external image assets.
export function applyTexture(
  imageData: ImageData,
  texture: TextureType,
  textureAmount: number,
  grainAmount: number,
): ImageData {
  if (texture === 'none' || (textureAmount <= 0 && grainAmount <= 0)) {
    return imageData;
  }

  const data = imageData.data;
  const amount = Math.max(0, textureAmount);
  const grain = Math.max(0, grainAmount);

  forEachPixel(imageData, (index, x, y) => {
    const baseNoise = stableNoise(x, y, 3) - 0.5;
    let adjustment = baseNoise * 80 * grain;

    if (texture === 'paper') {
      adjustment += (stableNoise(Math.floor(x / 3), Math.floor(y / 3), 5) - 0.5) * 44 * amount;
    } else if (texture === 'canvas') {
      adjustment += ((x % 6 === 0 ? -1 : 0.35) + (y % 6 === 0 ? -1 : 0.35)) * 12 * amount;
    } else if (texture === 'speckle') {
      adjustment += stableNoise(x, y, 9) > 1 - amount * 0.18 ? -95 * amount : 0;
    } else if (texture === 'scanline') {
      adjustment += y % 4 === 0 ? -55 * amount : 8 * amount;
    } else if (texture === 'halftone') {
      adjustment += (Math.sin(x * 0.7) + Math.sin(y * 0.7)) * 8 * amount;
    }

    data[index] = clampByte(data[index] + adjustment);
    data[index + 1] = clampByte(data[index + 1] + adjustment);
    data[index + 2] = clampByte(data[index + 2] + adjustment);
  });

  return imageData;
}
