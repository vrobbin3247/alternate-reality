export type RGB = [number, number, number];

export function clamp(value: number, min = 0, max = 255): number {
  return Math.min(Math.max(value, min), max);
}

export function clampByte(value: number): number {
  return Math.round(clamp(value));
}

export function luminance(red: number, green: number, blue: number): number {
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

export function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

export function mixChannel(source: number, target: number, amount: number): number {
  return clampByte(lerp(source, target, amount));
}

export function cloneImageData(imageData: ImageData): ImageData {
  return new ImageData(new Uint8ClampedArray(imageData.data), imageData.width, imageData.height);
}

export function parseHexColor(hex: string): RGB {
  const normalized = hex.replace('#', '');
  const value = Number.parseInt(normalized.length === 3 ? normalized.replace(/(.)/g, '$1$1') : normalized, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function stableNoise(x: number, y: number, seed = 0): number {
  const hash = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return hash - Math.floor(hash);
}

export function forEachPixel(imageData: ImageData, callback: (index: number, x: number, y: number) => void) {
  for (let y = 0; y < imageData.height; y += 1) {
    for (let x = 0; x < imageData.width; x += 1) {
      callback((y * imageData.width + x) * 4, x, y);
    }
  }
}
