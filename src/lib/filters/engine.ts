import type { StylePreset } from './types';
import { applyBloom } from './effects/bloom';
import { applyBrightnessContrast, applySaturation } from './effects/color';
import { applyDithering } from './effects/dithering';
import { blendEdges, generateEdgeMap, getEdgeSource } from './effects/edges';
import { applyHalftone } from './effects/halftone';
import { applyGradientMap } from './effects/paletteMap';
import { applyPixelate } from './effects/pixelate';
import { applyColorQuantization, applyPosterize } from './effects/posterize';
import { applyBoxBlur, applySmoothing } from './effects/smoothing';
import { applyTexture } from './effects/texture';
import { cloneImageData } from './effects/utils';

// Main style pipeline. Each stage mutates the working copy and returns it for composition.
export function applyStylePreset(imageData: ImageData, preset: StylePreset): ImageData {
  const output = cloneImageData(imageData);

  applyBrightnessContrast(output, preset.brightness, preset.contrast, preset.gamma);
  applySaturation(output, preset.saturation);
  applySmoothing(output, preset.smoothing);
  applyBoxBlur(output, preset.blur * 2);
  applyPosterize(output, preset.posterizeLevels);
  applyColorQuantization(output, preset.colorQuantization);
  applyGradientMap(output, preset.palette, preset.paletteStrength, preset.preserveLuminance);

  if (preset.outlineMode !== 'none' && preset.edgeStrength > 0) {
    const edgeSource = getEdgeSource(output);
    const edgeMap = generateEdgeMap(edgeSource, preset.edgeThreshold);
    blendEdges(output, edgeMap, preset.outlineMode, preset.edgeStrength);
  }

  applyHalftone(output, preset.halftoneSize);
  applyPixelate(output, preset.pixelate);

  if (preset.dithering) {
    applyDithering(output);
  }

  applyTexture(output, preset.texture, preset.textureAmount, preset.grainAmount);
  applyBloom(output, preset.bloom);

  return output;
}
