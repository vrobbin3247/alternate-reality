import { MIN_PANEL_SIZE } from '../lib/imageUtils';
import {
  ASPECT_RATIO_OPTIONS,
  EXPORT_SCALE_OPTIONS,
  getAspectRatioValue,
  PANEL_PLACEMENT_OPTIONS,
  STYLE_PRESETS,
} from '../lib/presets';
import type {
  AspectRatioId,
  ExportScale,
  FilterSettings,
  GradientStop,
  PanelPlacementId,
  PanelRect,
  Size,
  StylePreset,
} from '../types';

type FilterControlsProps = {
  panel: PanelRect;
  filters: FilterSettings;
  activePresetId: string;
  aspectRatio: AspectRatioId;
  exportScale: ExportScale;
  stageSize: Size;
  disabled: boolean;
  onPanelChange: (panel: PanelRect) => void;
  onFiltersChange: (filters: FilterSettings) => void;
  onPresetSelect: (preset: StylePreset) => void;
  onAspectRatioChange: (aspectRatio: AspectRatioId) => void;
  onPlacementSelect: (placement: PanelPlacementId) => void;
  onExportScaleChange: (scale: ExportScale) => void;
};

export function FilterControls({
  panel,
  filters,
  activePresetId,
  aspectRatio,
  exportScale,
  stageSize,
  disabled,
  onPanelChange,
  onFiltersChange,
  onPresetSelect,
  onAspectRatioChange,
  onPlacementSelect,
  onExportScaleChange,
}: FilterControlsProps) {
  const maxCornerRadius = Math.floor(Math.min(panel.width, panel.height) / 2);
  const ratio = getAspectRatioValue(aspectRatio);

  return (
    <aside className="border-t border-white/10 bg-neutral-950 p-4 md:w-80 md:shrink-0 md:border-l md:border-t-0">
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-white">Styles</h2>
        <p className="mt-1 text-xs text-neutral-500">Preset color recipes</p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-2">
        {STYLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            className={activePresetId === preset.id ? 'preset-button preset-button-active' : 'preset-button'}
            disabled={disabled}
            onClick={() => onPresetSelect(preset)}
          >
            <span>{preset.name}</span>
            <ColorStrip stops={preset.filters.gradientStops} />
          </button>
        ))}
      </div>

      <div className="mb-5">
        <h2 className="text-sm font-semibold text-white">Panel</h2>
        <p className="mt-1 text-xs text-neutral-500">Position and mask geometry</p>
      </div>

      <div className="space-y-4">
        <div>
          <span className="mb-2 block text-xs font-medium text-neutral-300">Aspect Ratio</span>
          <div className="grid grid-cols-5 gap-1 rounded-md border border-white/10 bg-neutral-900 p-1">
            {ASPECT_RATIO_OPTIONS.map((option) => (
              <button
                key={option.id}
                className={aspectRatio === option.id ? 'ratio-button ratio-button-active' : 'ratio-button'}
                disabled={disabled}
                onClick={() => onAspectRatioChange(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="mb-2 block text-xs font-medium text-neutral-300">Placement</span>
          <div className="grid grid-cols-2 gap-2">
            {PANEL_PLACEMENT_OPTIONS.map((option) => (
              <button
                key={option.id}
                className="placement-button"
                disabled={disabled}
                onClick={() => onPlacementSelect(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <Control
          label="X"
          value={panel.x}
          min={0}
          max={Math.max(0, stageSize.width - panel.width)}
          step={1}
          disabled={disabled}
          onChange={(x) => onPanelChange({ ...panel, x })}
        />
        <Control
          label="Y"
          value={panel.y}
          min={0}
          max={Math.max(0, stageSize.height - panel.height)}
          step={1}
          disabled={disabled}
          onChange={(y) => onPanelChange({ ...panel, y })}
        />
        <Control
          label="Width"
          value={panel.width}
          min={MIN_PANEL_SIZE}
          max={Math.max(MIN_PANEL_SIZE, stageSize.width - panel.x)}
          step={1}
          disabled={disabled}
          onChange={(width) => onPanelChange({ ...panel, width, height: ratio ? Math.round(width / ratio) : panel.height })}
        />
        <Control
          label="Height"
          value={panel.height}
          min={MIN_PANEL_SIZE}
          max={Math.max(MIN_PANEL_SIZE, stageSize.height - panel.y)}
          step={1}
          disabled={disabled}
          onChange={(height) => onPanelChange({ ...panel, width: ratio ? Math.round(height * ratio) : panel.width, height })}
        />
        <Control
          label="Corner Radius"
          value={panel.cornerRadius}
          min={0}
          max={maxCornerRadius}
          step={1}
          disabled={disabled}
          onChange={(cornerRadius) => onPanelChange({ ...panel, cornerRadius })}
        />
      </div>

      <div className="mb-5 mt-8">
        <h2 className="text-sm font-semibold text-white">Filter</h2>
        <p className="mt-1 text-xs text-neutral-500">Poster color, print grain, and opacity</p>
      </div>

      <div className="space-y-4">
        <div>
          <span className="mb-2 block text-xs font-medium text-neutral-300">Export Scale</span>
          <div className="grid grid-cols-3 gap-1 rounded-md border border-white/10 bg-neutral-900 p-1">
            {EXPORT_SCALE_OPTIONS.map((option) => (
              <button
                key={option.value}
                className={exportScale === option.value ? 'ratio-button ratio-button-active' : 'ratio-button'}
                disabled={disabled}
                onClick={() => onExportScaleChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <Control
          label="Posterization"
          value={filters.posterizeLevels}
          min={2}
          max={8}
          step={1}
          disabled={disabled}
          onChange={(posterizeLevels) => onFiltersChange({ ...filters, posterizeLevels })}
        />
        <Control
          label="Grain"
          value={filters.grain}
          min={0}
          max={80}
          step={1}
          disabled={disabled}
          onChange={(grain) => onFiltersChange({ ...filters, grain })}
        />
        <Control
          label="Contrast"
          value={filters.contrast}
          min={0.7}
          max={2}
          step={0.05}
          disabled={disabled}
          onChange={(contrast) => onFiltersChange({ ...filters, contrast })}
        />
        <Control
          label="Saturation"
          value={filters.saturation}
          min={0}
          max={2}
          step={0.05}
          disabled={disabled}
          onChange={(saturation) => onFiltersChange({ ...filters, saturation })}
        />
        <Control
          label="Blur"
          value={filters.blur}
          min={0}
          max={2}
          step={0.1}
          disabled={disabled}
          onChange={(blur) => onFiltersChange({ ...filters, blur })}
        />
        <Control
          label="Overlay Opacity"
          value={filters.opacity}
          min={0.1}
          max={1}
          step={0.05}
          disabled={disabled}
          onChange={(opacity) => onFiltersChange({ ...filters, opacity })}
        />
      </div>
    </aside>
  );
}

function ColorStrip({ stops }: { stops: GradientStop[] }) {
  const gradient = `linear-gradient(90deg, ${stops
    .map((stop) => `rgb(${stop.color.join(' ')}) ${Math.round(stop.at * 100)}%`)
    .join(', ')})`;

  return <span aria-hidden="true" className="preset-strip" style={{ background: gradient }} />;
}

type ControlProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  onChange: (value: number) => void;
};

function Control({ label, value, min, max, step, disabled, onChange }: ControlProps) {
  const displayValue = Number.isInteger(step) ? Math.round(value) : Number(value.toFixed(2));

  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between gap-3 text-xs font-medium text-neutral-300">
        <span>{label}</span>
        <input
          className="h-8 w-20 rounded-md border border-white/10 bg-neutral-900 px-2 text-right text-xs text-white outline-none focus:border-orange-400 disabled:cursor-not-allowed disabled:opacity-45"
          type="number"
          min={min}
          max={max}
          step={step}
          value={displayValue}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </span>
      <input
        className="h-2 w-full accent-orange-400 disabled:cursor-not-allowed disabled:opacity-35"
        type="range"
        min={min}
        max={max}
        step={step}
        value={displayValue}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
