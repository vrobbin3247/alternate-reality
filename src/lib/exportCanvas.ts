import type Konva from 'konva';
import { createFilteredCropCanvas } from './filters';
import type { ExportScale, FilterSettings, LoadedMedia, PanelRect, Size } from '../types';

export async function exportStageAsPng(
  stage: Konva.Stage | null,
  filename = 'alternate-reality.png',
  pixelRatio: ExportScale = 2,
) {
  if (!stage) {
    return;
  }

  const dataUrl = stage.toDataURL({
    mimeType: 'image/png',
    pixelRatio,
  });

  const blob = await fetch(dataUrl).then((response) => response.blob());
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

type VideoExportRequest = {
  media: LoadedMedia;
  panel: PanelRect;
  stageSize: Size;
  filters: FilterSettings;
  exportScale: ExportScale;
  filename?: string;
  fps?: number;
  onProgress?: (progress: number) => void;
};

export async function exportVideoAsWebm({
  media,
  panel,
  stageSize,
  filters,
  exportScale,
  filename = 'alternate-reality.webm',
  fps = 12,
  onProgress,
}: VideoExportRequest) {
  if (media.kind !== 'video' || !(media.element instanceof HTMLVideoElement)) {
    return;
  }

  if (!('MediaRecorder' in window)) {
    throw new Error('Video export is not supported in this browser.');
  }

  const mimeType = getSupportedVideoMimeType();
  if (!mimeType) {
    throw new Error('This browser cannot encode WebM video from canvas.');
  }

  const video = media.element;
  const outputWidth = Math.max(1, Math.round(stageSize.width * exportScale));
  const outputHeight = Math.max(1, Math.round(stageSize.height * exportScale));
  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const context = canvas.getContext('2d');
  if (!context || outputWidth === 0 || outputHeight === 0) {
    return;
  }

  const stream = canvas.captureStream(fps);
  const track = stream.getVideoTracks()[0];
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 8_000_000,
  });
  const chunks: BlobPart[] = [];
  const duration = Number.isFinite(video.duration) ? video.duration : 0;
  const previousTime = video.currentTime;
  const wasPaused = video.paused;

  recorder.addEventListener('dataavailable', (event) => {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  });

  const finished = new Promise<Blob>((resolve, reject) => {
    recorder.addEventListener(
      'stop',
      () => {
        resolve(new Blob(chunks, { type: mimeType }));
      },
      { once: true },
    );
    recorder.addEventListener('error', () => reject(new Error('Video export failed.')), { once: true });
  });

  try {
    video.pause();
    await seekVideo(video, 0);
    drawVideoFrame({ context, media, panel, stageSize, filters, exportScale, frame: 0 });
    recorder.start();
    await recordPlaybackFrames({
      video,
      fps,
      duration,
      drawFrame: (frame) => drawVideoFrame({ context, media, panel, stageSize, filters, exportScale, frame }),
      onProgress,
    });
    recorder.stop();
    const blob = await finished;
    downloadBlob(blob, filename);
  } finally {
    track?.stop();
    await seekVideo(video, previousTime);
    if (!wasPaused) {
      await video.play();
    }
    onProgress?.(0);
  }
}

async function recordPlaybackFrames({
  video,
  fps,
  duration,
  drawFrame,
  onProgress,
}: {
  video: HTMLVideoElement;
  fps: number;
  duration: number;
  drawFrame: (frame: number) => void;
  onProgress?: (progress: number) => void;
}) {
  let animationFrame = 0;
  let lastDrawnAt = 0;
  let frame = 0;
  const frameInterval = 1000 / fps;

  const playbackEnded = new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
    };
    const handleEnded = () => {
      cleanup();
      resolve();
    };
    const handleError = () => {
      cleanup();
      reject(new Error('Video playback failed during export.'));
    };

    video.addEventListener('ended', handleEnded, { once: true });
    video.addEventListener('error', handleError, { once: true });
  });

  const tick = (time: number) => {
    if (time - lastDrawnAt >= frameInterval || frame === 0) {
      drawFrame(frame);
      onProgress?.(duration > 0 ? Math.min(1, video.currentTime / duration) : 0);
      frame += 1;
      lastDrawnAt = time;
    }

    animationFrame = requestAnimationFrame(tick);
  };

  animationFrame = requestAnimationFrame(tick);
  await video.play();
  await playbackEnded;
  drawFrame(frame);
  onProgress?.(1);
  cancelAnimationFrame(animationFrame);
}

function drawVideoFrame({
  context,
  media,
  panel,
  stageSize,
  filters,
  exportScale,
  frame,
}: {
  context: CanvasRenderingContext2D;
  media: LoadedMedia;
  panel: PanelRect;
  stageSize: Size;
  filters: FilterSettings;
  exportScale: ExportScale;
  frame: number;
}) {
  const outputWidth = Math.round(stageSize.width * exportScale);
  const outputHeight = Math.round(stageSize.height * exportScale);
  const outputPanel = {
    x: panel.x * exportScale,
    y: panel.y * exportScale,
    width: panel.width * exportScale,
    height: panel.height * exportScale,
    cornerRadius: panel.cornerRadius * exportScale,
  };

  context.clearRect(0, 0, outputWidth, outputHeight);
  context.drawImage(media.element, 0, 0, outputWidth, outputHeight);

  const filteredCrop = createFilteredCropCanvas({
    image: media,
    panel,
    stageSize,
    preset: filters,
    renderScale: exportScale,
    frameKey: frame,
  });

  if (!filteredCrop) {
    return;
  }

  context.save();
  roundedRectPath(context, outputPanel.x, outputPanel.y, outputPanel.width, outputPanel.height, outputPanel.cornerRadius);
  context.clip();
  context.globalAlpha = filters.opacity;
  context.drawImage(filteredCrop, outputPanel.x, outputPanel.y, outputPanel.width, outputPanel.height);
  context.restore();
}

function getSupportedVideoMimeType() {
  return [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ].find((mimeType) => MediaRecorder.isTypeSupported(mimeType));
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function seekVideo(video: HTMLVideoElement, time: number) {
  if (Math.abs(video.currentTime - time) < 0.001) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      video.removeEventListener('seeked', handleSeeked);
      video.removeEventListener('error', handleError);
    };
    const handleSeeked = () => {
      cleanup();
      resolve();
    };
    const handleError = () => {
      cleanup();
      reject(new Error('Could not seek video during export.'));
    };

    video.addEventListener('seeked', handleSeeked, { once: true });
    video.addEventListener('error', handleError, { once: true });
    video.currentTime = time;
  });
}

function roundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.lineTo(x + width - safeRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  context.lineTo(x + width, y + height - safeRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  context.lineTo(x + safeRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  context.lineTo(x, y + safeRadius);
  context.quadraticCurveTo(x, y, x + safeRadius, y);
  context.closePath();
}
