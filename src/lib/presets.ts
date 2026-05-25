import type { AspectRatioId, ExportScale, PanelPlacementId, StylePreset } from '../types';

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'sunset-poster',
    name: 'Sunset Poster',
    filters: {
      posterizeLevels: 5,
      grain: 36,
      contrast: 1.42,
      saturation: 1.2,
      opacity: 0.92,
      blur: 0.65,
      gradientStops: [
        { at: 0, color: [24, 13, 43] },
        { at: 0.34, color: [151, 24, 54] },
        { at: 0.68, color: [235, 78, 32] },
        { at: 1, color: [255, 220, 87] },
      ],
    },
  },
  {
    id: 'thermal-purple',
    name: 'Thermal Purple',
    filters: {
      posterizeLevels: 5,
      grain: 28,
      contrast: 1.62,
      saturation: 1.65,
      opacity: 0.9,
      blur: 0.3,
      gradientStops: [
        { at: 0, color: [3, 3, 10] },
        { at: 0.36, color: [54, 18, 108] },
        { at: 0.72, color: [219, 42, 171] },
        { at: 1, color: [255, 236, 167] },
      ],
    },
  },
  {
    id: 'acid-yellow',
    name: 'Acid Yellow',
    filters: {
      posterizeLevels: 4,
      grain: 46,
      contrast: 1.82,
      saturation: 1.8,
      opacity: 0.86,
      blur: 0.2,
      gradientStops: [
        { at: 0, color: [5, 7, 5] },
        { at: 0.35, color: [78, 91, 24] },
        { at: 0.76, color: [231, 243, 32] },
        { at: 1, color: [250, 248, 218] },
      ],
    },
  },
  {
    id: 'magenta-print',
    name: 'Magenta Print',
    filters: {
      posterizeLevels: 6,
      grain: 54,
      contrast: 1.5,
      saturation: 1.45,
      opacity: 0.9,
      blur: 0.5,
      gradientStops: [
        { at: 0, color: [8, 18, 45] },
        { at: 0.34, color: [78, 38, 127] },
        { at: 0.7, color: [224, 34, 144] },
        { at: 1, color: [255, 190, 159] },
      ],
    },
  },
  {
    id: 'dark-film',
    name: 'Dark Film',
    filters: {
      posterizeLevels: 4,
      grain: 58,
      contrast: 1.72,
      saturation: 0.8,
      opacity: 0.8,
      blur: 1.1,
      gradientStops: [
        { at: 0, color: [3, 3, 3] },
        { at: 0.4, color: [65, 39, 28] },
        { at: 0.76, color: [181, 82, 35] },
        { at: 1, color: [218, 198, 153] },
      ],
    },
  },
];

export const INITIAL_PRESET = STYLE_PRESETS[0];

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
