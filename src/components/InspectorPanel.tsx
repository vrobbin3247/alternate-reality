import { Download, FileVideo } from 'lucide-react';
import { useState } from 'react';
import { MIN_PANEL_SIZE } from '../lib/imageUtils';
import { ASPECT_RATIO_OPTIONS, EXPORT_SCALE_OPTIONS, getAspectRatioValue } from '../lib/presets';
import type { AspectRatioId, ExportScale, FilterSettings, PanelRect, Size } from '../types';

type InspectorPanelProps = {
  panel: PanelRect;
  filters: FilterSettings;
  aspectRatio: AspectRatioId;
  exportScale: ExportScale;
  stageSize: Size;
  disabled: boolean;
  hasVideo: boolean;
  isExportingVideo: boolean;
  videoExportProgress: number;
  onPanelChange: (panel: PanelRect) => void;
  onFiltersChange: (filters: FilterSettings) => void;
  onAspectRatioChange: (aspectRatio: AspectRatioId) => void;
  onExportScaleChange: (scale: ExportScale) => void;
  onExport: () => void;
  onExportVideo: () => void;
};

export function InspectorPanel({
  panel,
  filters,
  aspectRatio,
  exportScale,
  stageSize,
  disabled,
  hasVideo,
  isExportingVideo,
  videoExportProgress,
  onPanelChange,
  onFiltersChange,
  onAspectRatioChange,
  onExportScaleChange,
  onExport,
  onExportVideo,
}: InspectorPanelProps) {
  const ratio = getAspectRatioValue(aspectRatio);

  return (
    <aside className="app-sidebar app-sidebar-right">
      <InspectorSection title="Panel" defaultOpen>
        <div className="space-y-4">
          <NumberField
            label="X"
            value={panel.x}
            min={0}
            max={Math.max(0, stageSize.width - panel.width)}
            disabled={disabled}
            onChange={(x) => onPanelChange({ ...panel, x })}
          />
          <NumberField
            label="Y"
            value={panel.y}
            min={0}
            max={Math.max(0, stageSize.height - panel.height)}
            disabled={disabled}
            onChange={(y) => onPanelChange({ ...panel, y })}
          />
          <NumberField
            label="Width"
            value={panel.width}
            min={MIN_PANEL_SIZE}
            max={Math.max(MIN_PANEL_SIZE, stageSize.width - panel.x)}
            disabled={disabled}
            onChange={(width) => onPanelChange({ ...panel, width, height: ratio ? Math.round(width / ratio) : panel.height })}
          />
          <NumberField
            label="Height"
            value={panel.height}
            min={MIN_PANEL_SIZE}
            max={Math.max(MIN_PANEL_SIZE, stageSize.height - panel.y)}
            disabled={disabled}
            onChange={(height) => onPanelChange({ ...panel, width: ratio ? Math.round(height * ratio) : panel.width, height })}
          />
          <SelectField
            label="Aspect Ratio"
            value={aspectRatio}
            disabled={disabled}
            onChange={(value) => onAspectRatioChange(value as AspectRatioId)}
            options={ASPECT_RATIO_OPTIONS.map((option) => ({ value: option.id, label: option.label }))}
          />
        </div>
      </InspectorSection>

      <InspectorSection title="Filter" defaultOpen>
        <div className="space-y-4">
          <Control
            label="Intensity"
            value={filters.paletteStrength}
            min={0}
            max={1}
            step={0.02}
            disabled={disabled}
            onChange={(paletteStrength) => onFiltersChange({ ...filters, paletteStrength })}
          />
          <Control
            label="Texture Amount"
            value={filters.textureAmount}
            min={0}
            max={0.8}
            step={0.02}
            disabled={disabled}
            onChange={(textureAmount) =>
              onFiltersChange({
                ...filters,
                texture: filters.texture === 'none' && textureAmount > 0 ? 'grain' : filters.texture,
                textureAmount,
              })
            }
          />
          <Control
            label="Outline Amount"
            value={filters.edgeStrength}
            min={0}
            max={1}
            step={0.02}
            disabled={disabled}
            onChange={(edgeStrength) =>
              onFiltersChange({
                ...filters,
                outlineMode: filters.outlineMode === 'none' && edgeStrength > 0 ? 'soft' : filters.outlineMode,
                edgeStrength,
              })
            }
          />
        </div>
      </InspectorSection>

      <InspectorSection title="Export" defaultOpen>
        <div className="space-y-4">
          <div>
            <p className="control-label mb-2">Export Scale</p>
            <div className="segmented-control">
              {EXPORT_SCALE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  className={exportScale === option.value ? 'segment-button segment-button-active' : 'segment-button'}
                  disabled={disabled}
                  onClick={() => onExportScaleChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <button className="export-action" disabled={disabled} onClick={onExport}>
            <Download size={17} />
            Export PNG
          </button>
          {hasVideo ? (
            <>
              <button className="export-action export-action-secondary" disabled={disabled || isExportingVideo} onClick={onExportVideo}>
                <FileVideo size={17} />
                {isExportingVideo ? 'Exporting Video' : 'Export Video'}
              </button>
              {isExportingVideo ? (
                <div className="export-progress">
                  <span style={{ width: `${Math.round(videoExportProgress * 100)}%` }} />
                </div>
              ) : null}
              <p className="export-note">Video export downloads a WebM file.</p>
            </>
          ) : null}
        </div>
      </InspectorSection>

      <InspectorSection title="Advanced" defaultOpen={false}>
        <div className="space-y-4">
          <Control
            label="Posterization"
            value={filters.posterizeLevels}
            min={2}
            max={12}
            step={1}
            disabled={disabled}
            onChange={(posterizeLevels) => onFiltersChange({ ...filters, posterizeLevels })}
          />
          <Control
            label="Smoothing"
            value={filters.smoothing}
            min={0}
            max={1}
            step={0.02}
            disabled={disabled}
            onChange={(smoothing) => onFiltersChange({ ...filters, smoothing })}
          />
          <Control
            label="Edge Threshold"
            value={filters.edgeThreshold}
            min={0}
            max={0.8}
            step={0.02}
            disabled={disabled}
            onChange={(edgeThreshold) => onFiltersChange({ ...filters, edgeThreshold })}
          />
          <Control
            label="Contrast"
            value={filters.contrast}
            min={0.5}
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
            max={1.2}
            step={0.02}
            disabled={disabled}
            onChange={(blur) => onFiltersChange({ ...filters, blur })}
          />
          <Control
            label="Opacity"
            value={filters.opacity}
            min={0.1}
            max={1}
            step={0.02}
            disabled={disabled}
            onChange={(opacity) => onFiltersChange({ ...filters, opacity })}
          />
          <Control
            label="Gamma"
            value={filters.gamma}
            min={0.6}
            max={1.6}
            step={0.02}
            disabled={disabled}
            onChange={(gamma) => onFiltersChange({ ...filters, gamma })}
          />
          <Control
            label="Bloom"
            value={filters.bloom}
            min={0}
            max={0.5}
            step={0.02}
            disabled={disabled}
            onChange={(bloom) => onFiltersChange({ ...filters, bloom })}
          />
          <Control
            label="Halftone Size"
            value={filters.halftoneSize}
            min={0}
            max={14}
            step={1}
            disabled={disabled}
            onChange={(halftoneSize) =>
              onFiltersChange({
                ...filters,
                texture: halftoneSize > 0 ? 'halftone' : filters.texture,
                halftoneSize,
              })
            }
          />
          <Control
            label="Pixelate"
            value={filters.pixelate}
            min={0}
            max={18}
            step={1}
            disabled={disabled}
            onChange={(pixelate) => onFiltersChange({ ...filters, pixelate })}
          />
        </div>
      </InspectorSection>
    </aside>
  );
}

function InspectorSection({
  title,
  defaultOpen,
  children,
}: {
  title: string;
  defaultOpen: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="inspector-section">
      <button className="inspector-section-header" onClick={() => setOpen((value) => !value)}>
        <span>{title}</span>
        <span className={open ? 'section-chevron section-chevron-open' : 'section-chevron'}>⌄</span>
      </button>
      {open ? <div className="inspector-section-body">{children}</div> : null}
    </section>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className="number-row">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={Math.round(value)}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  disabled,
  options,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="number-row">
      <span>{label}</span>
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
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
    <label className="slider-row">
      <span className="slider-label">
        <span>{label}</span>
        <input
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
        className="slider-input"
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
