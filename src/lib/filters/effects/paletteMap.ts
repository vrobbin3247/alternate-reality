import { clampByte, forEachPixel, lerp, luminance, parseHexColor, type RGB } from './utils';

// Maps pixel luminance through a gradient palette while optionally preserving original tonal structure.
export function applyGradientMap(
  imageData: ImageData,
  palette: string[],
  paletteStrength: number,
  preserveLuminance: boolean,
): ImageData {
  if (palette.length === 0 || paletteStrength <= 0) {
    return imageData;
  }

  const colors = palette.map(parseHexColor);
  const data = imageData.data;
  const strength = Math.min(Math.max(paletteStrength, 0), 1);

  forEachPixel(imageData, (index) => {
    const light = luminance(data[index], data[index + 1], data[index + 2]) / 255;
    let mapped = samplePalette(colors, light);

    if (preserveLuminance) {
      const mappedLuma = Math.max(1, luminance(mapped[0], mapped[1], mapped[2]));
      const scale = (light * 255) / mappedLuma;
      mapped = [clampByte(mapped[0] * scale), clampByte(mapped[1] * scale), clampByte(mapped[2] * scale)];
    }

    data[index] = clampByte(lerp(data[index], mapped[0], strength));
    data[index + 1] = clampByte(lerp(data[index + 1], mapped[1], strength));
    data[index + 2] = clampByte(lerp(data[index + 2], mapped[2], strength));
  });

  return imageData;
}

function samplePalette(colors: RGB[], value: number): RGB {
  if (colors.length === 1) {
    return colors[0];
  }

  const scaled = Math.min(Math.max(value, 0), 1) * (colors.length - 1);
  const startIndex = Math.floor(scaled);
  const endIndex = Math.min(colors.length - 1, startIndex + 1);
  const amount = scaled - startIndex;
  const start = colors[startIndex];
  const end = colors[endIndex];

  return [
    clampByte(lerp(start[0], end[0], amount)),
    clampByte(lerp(start[1], end[1], amount)),
    clampByte(lerp(start[2], end[2], amount)),
  ];
}
