import type Konva from 'konva';

export async function exportStageAsPng(stage: Konva.Stage | null, filename = 'alternate-reality.png') {
  if (!stage) {
    return;
  }

  const dataUrl = stage.toDataURL({
    mimeType: 'image/png',
    pixelRatio: 2,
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
