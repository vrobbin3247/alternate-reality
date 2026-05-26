// Downsamples visual detail into nearest-neighbor blocks.
export function applyPixelate(imageData: ImageData, blockSize: number): ImageData {
  const size = Math.round(blockSize);
  if (size < 2) {
    return imageData;
  }

  const { width, height, data } = imageData;

  for (let y = 0; y < height; y += size) {
    for (let x = 0; x < width; x += size) {
      const sampleIndex = (y * width + x) * 4;
      const red = data[sampleIndex];
      const green = data[sampleIndex + 1];
      const blue = data[sampleIndex + 2];

      for (let blockY = y; blockY < Math.min(height, y + size); blockY += 1) {
        for (let blockX = x; blockX < Math.min(width, x + size); blockX += 1) {
          const index = (blockY * width + blockX) * 4;
          data[index] = red;
          data[index + 1] = green;
          data[index + 2] = blue;
        }
      }
    }
  }

  return imageData;
}
