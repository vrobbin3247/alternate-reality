import type { AspectRatioId, ExportScale, PanelPlacementId } from '../types';
export { INITIAL_PRESET, STYLE_PRESETS } from './filters/presets';

export const ASPECT_RATIO_OPTIONS: Array<{ id: AspectRatioId; label: string; ratio: number | null }> = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
  { id: '1:1', label: '1:1', ratio: 1 },
];

export const PANEL_PLACEMENT_OPTIONS: Array<{ id: PanelPlacementId; label: string }> = [
  { id: 'center', label: 'Center' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'full-height', label: 'Full Height' },
  { id: 'portrait-poster', label: 'Portrait Poster' },
  { id: 'square', label: 'Square' },
];

export const EXPORT_SCALE_OPTIONS: Array<{ value: ExportScale; label: string }> = [
  { value: 1, label: 'Original' },
  { value: 2, label: '2x' },
  { value: 4, label: '4x' },
];

export function getAspectRatioValue(aspectRatio: AspectRatioId): number | null {
  return ASPECT_RATIO_OPTIONS.find((option) => option.id === aspectRatio)?.ratio ?? null;
}
