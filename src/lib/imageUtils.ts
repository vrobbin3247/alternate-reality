import type { AspectRatioId, LoadedImage, LoadedMedia, PanelPlacementId, PanelRect, Size } from '../types';
import { getAspectRatioValue } from './presets';

export const MIN_PANEL_SIZE = 72;

export function loadImageFromFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        resolve({
          kind: 'image',
          element: image,
          name: file.name,
          width: image.naturalWidth,
          height: image.naturalHeight,
        });
      };
      image.onerror = () => reject(new Error('Could not load the selected image.'));
      image.src = String(reader.result);
    };

    reader.readAsDataURL(file);
  });
}

export function loadMediaFromFile(file: File): Promise<LoadedMedia> {
  if (file.type.startsWith('video/')) {
    return loadVideoFromFile(file);
  }

  return loadImageFromFile(file);
}

export function loadVideoFromFile(file: File): Promise<LoadedMedia> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const objectUrl = URL.createObjectURL(file);

    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';

    video.onloadedmetadata = () => {
      resolve({
        kind: 'video',
        element: video,
        name: file.name,
        width: video.videoWidth,
        height: video.videoHeight,
        objectUrl,
      });
    };

    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not load the selected video.'));
    };

    video.src = objectUrl;
  });
}

export function fitImageToBounds(image: Size, bounds: Size): Size {
  if (image.width === 0 || image.height === 0 || bounds.width === 0 || bounds.height === 0) {
    return { width: 0, height: 0 };
  }

  const scale = Math.min(bounds.width / image.width, bounds.height / image.height, 1);
  return {
    width: Math.round(image.width * scale),
    height: Math.round(image.height * scale),
  };
}

export function getDefaultPanel(stage: Size): PanelRect {
  const width = Math.max(MIN_PANEL_SIZE, Math.round(stage.width * 0.52));
  const height = Math.max(MIN_PANEL_SIZE, Math.round(stage.height * 0.58));

  return clampPanelToBounds(
    {
      x: Math.round((stage.width - width) / 2),
      y: Math.round(stage.height * 0.18),
      width,
      height,
      cornerRadius: 22,
    },
    stage,
  );
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function clampPanelToBounds(panel: PanelRect, bounds: Size): PanelRect {
  const width = clamp(Math.round(panel.width), MIN_PANEL_SIZE, Math.max(MIN_PANEL_SIZE, bounds.width));
  const height = clamp(Math.round(panel.height), MIN_PANEL_SIZE, Math.max(MIN_PANEL_SIZE, bounds.height));
  const x = clamp(Math.round(panel.x), 0, Math.max(0, bounds.width - width));
  const y = clamp(Math.round(panel.y), 0, Math.max(0, bounds.height - height));
  const cornerRadius = clamp(
    Math.round(panel.cornerRadius),
    0,
    Math.floor(Math.min(width, height) / 2),
  );

  return { x, y, width, height, cornerRadius };
}

export function clampPanelWithAspectRatio(
  panel: PanelRect,
  bounds: Size,
  aspectRatio: AspectRatioId,
  preferredDimension: 'width' | 'height' = 'width',
): PanelRect {
  const ratio = getAspectRatioValue(aspectRatio);

  if (!ratio) {
    return clampPanelToBounds(panel, bounds);
  }

  const maxWidth = Math.max(MIN_PANEL_SIZE, bounds.width - Math.max(0, panel.x));
  const maxHeight = Math.max(MIN_PANEL_SIZE, bounds.height - Math.max(0, panel.y));
  let width = Math.round(panel.width);
  let height = Math.round(panel.height);

  if (preferredDimension === 'height') {
    width = Math.round(height * ratio);
  } else {
    height = Math.round(width / ratio);
  }

  if (width > maxWidth) {
    width = maxWidth;
    height = Math.round(width / ratio);
  }

  if (height > maxHeight) {
    height = maxHeight;
    width = Math.round(height * ratio);
  }

  return clampPanelToBounds({ ...panel, width, height }, bounds);
}

export function getPreferredResizeDimension(previous: PanelRect, next: PanelRect): 'width' | 'height' {
  return Math.abs(next.height - previous.height) > Math.abs(next.width - previous.width) ? 'height' : 'width';
}

export function getPlacedPanel(
  placement: PanelPlacementId,
  currentPanel: PanelRect,
  bounds: Size,
  aspectRatio: AspectRatioId,
): PanelRect {
  const margin = Math.max(16, Math.round(Math.min(bounds.width, bounds.height) * 0.06));
  const baseWidth = Math.max(MIN_PANEL_SIZE, Math.round(bounds.width * 0.52));
  const baseHeight = Math.max(MIN_PANEL_SIZE, Math.round(bounds.height * 0.62));

  let nextPanel: PanelRect;
  let preferredDimension: 'width' | 'height' = 'width';

  switch (placement) {
    case 'left':
      nextPanel = {
        ...currentPanel,
        x: margin,
        y: Math.round((bounds.height - currentPanel.height) / 2),
      };
      break;
    case 'right':
      nextPanel = {
        ...currentPanel,
        x: bounds.width - currentPanel.width - margin,
        y: Math.round((bounds.height - currentPanel.height) / 2),
      };
      break;
    case 'full-height':
      preferredDimension = 'height';
      nextPanel = {
        ...currentPanel,
        height: bounds.height - margin * 2,
        width: currentPanel.width,
        x: Math.round((bounds.width - currentPanel.width) / 2),
        y: margin,
      };
      break;
    case 'portrait-poster':
      nextPanel = {
        ...currentPanel,
        width: Math.round(bounds.width * 0.48),
        height: Math.round(bounds.height * 0.68),
        x: Math.round(bounds.width * 0.5 - baseWidth * 0.24),
        y: Math.round(bounds.height * 0.16),
      };
      break;
    case 'square': {
      const size = Math.max(MIN_PANEL_SIZE, Math.round(Math.min(bounds.width, bounds.height) * 0.56));
      nextPanel = {
        ...currentPanel,
        width: size,
        height: size,
        x: Math.round((bounds.width - size) / 2),
        y: Math.round((bounds.height - size) / 2),
      };
      break;
    }
    case 'center':
    default:
      nextPanel = {
        ...currentPanel,
        width: baseWidth,
        height: baseHeight,
        x: Math.round((bounds.width - baseWidth) / 2),
        y: Math.round((bounds.height - baseHeight) / 2),
      };
      break;
  }

  return clampPanelWithAspectRatio(nextPanel, bounds, placement === 'square' ? '1:1' : aspectRatio, preferredDimension);
}

export function scalePanel(panel: PanelRect, from: Size, to: Size): PanelRect {
  if (from.width === 0 || from.height === 0) {
    return getDefaultPanel(to);
  }

  return clampPanelToBounds(
    {
      x: Math.round((panel.x / from.width) * to.width),
      y: Math.round((panel.y / from.height) * to.height),
      width: Math.round((panel.width / from.width) * to.width),
      height: Math.round((panel.height / from.height) * to.height),
      cornerRadius: Math.round(
        (panel.cornerRadius / Math.min(from.width, from.height)) * Math.min(to.width, to.height),
      ),
    },
    to,
  );
}
