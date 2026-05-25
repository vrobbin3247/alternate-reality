import type { AspectRatioId, StylePreset } from '../types';

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'sunset-poster',
    name: 'Sunset Poster',
    filters: {
      posterizeLevels: 5,
      grain: 34,
      contrast: 1.38,
      saturation: 1.15,
      opacity: 0.9,
      blur: 0.7,
      gradientStops: [
        { at: 0, color: [22, 16, 32] },
        { at: 0.32, color: [116, 31, 76] },
        { at: 0.62, color: [217, 48, 57] },
        { at: 0.84, color: [248, 111, 31] },
        { at: 1, color: [255, 223, 88] },
      ],
    },
  },
  {
    id: 'thermal-purple',
    name: 'Thermal Purple',
    filters: {
      posterizeLevels: 4,
      grain: 24,
      contrast: 1.55,
      saturation: 1.55,
      opacity: 0.88,
      blur: 0.35,
      gradientStops: [
        { at: 0, color: [7, 9, 25] },
        { at: 0.28, color: [49, 31, 116] },
        { at: 0.56, color: [160, 45, 185] },
        { at: 0.78, color: [244, 68, 158] },
        { at: 1, color: [255, 186, 104] },
      ],
    },
  },
  {
    id: 'acid-yellow',
    name: 'Acid Yellow',
    filters: {
      posterizeLevels: 6,
      grain: 42,
      contrast: 1.75,
      saturation: 1.75,
      opacity: 0.84,
      blur: 0.25,
      gradientStops: [
        { at: 0, color: [15, 18, 18] },
        { at: 0.3, color: [29, 92, 72] },
        { at: 0.55, color: [146, 180, 45] },
        { at: 0.78, color: [238, 239, 64] },
        { at: 1, color: [255, 254, 180] },
      ],
    },
  },
  {
    id: 'magenta-print',
    name: 'Magenta Print',
    filters: {
      posterizeLevels: 5,
      grain: 52,
      contrast: 1.45,
      saturation: 1.35,
      opacity: 0.92,
      blur: 0.55,
      gradientStops: [
        { at: 0, color: [24, 12, 32] },
        { at: 0.34, color: [98, 26, 93] },
        { at: 0.6, color: [213, 39, 129] },
        { at: 0.82, color: [255, 100, 99] },
        { at: 1, color: [255, 211, 154] },
      ],
    },
  },
  {
    id: 'dark-film',
    name: 'Dark Film',
    filters: {
      posterizeLevels: 3,
      grain: 62,
      contrast: 1.8,
      saturation: 0.85,
      opacity: 0.78,
      blur: 1.15,
      gradientStops: [
        { at: 0, color: [5, 8, 10] },
        { at: 0.36, color: [28, 23, 37] },
        { at: 0.62, color: [75, 38, 50] },
        { at: 0.82, color: [142, 69, 49] },
        { at: 1, color: [216, 148, 91] },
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

export function getAspectRatioValue(aspectRatio: AspectRatioId): number | null {
  return ASPECT_RATIO_OPTIONS.find((option) => option.id === aspectRatio)?.ratio ?? null;
}
