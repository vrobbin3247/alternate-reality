import { Download } from 'lucide-react';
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
  onPanelChange: (panel: PanelRect) => void;
  onFiltersChange: (filters: FilterSettings) => void;
  onAspectRatioChange: (aspectRatio: AspectRatioId) => void;
  onExportScaleChange: (scale: ExportScale) => void;
  onExport: () => void;
};

export function InspectorPanel({
  panel,
  filters,
  aspectRatio,
  exportScale,
  stageSize,
  disabled,
  onPanelChange,
  onFiltersChange,
  onAspectRatioChange,
  onExportScaleChange,
  onExport,
}: InspectorPanelProps) {
  const ratio = getAspectRatioValue(aspectRatio);
  const maxCornerRadius = Math.floor(Math.min(panel.width, panel.height) / 2);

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
        </div>
      </InspectorSection>

      <InspectorSection title="Advanced" defaultOpen={false}>
        <Control
          label="Corner Radius"
          value={panel.cornerRadius}
          min={0}
          max={maxCornerRadius}
          step={1}
          disabled={disabled}
          onChange={(cornerRadius) => onPanelChange({ ...panel, cornerRadius })}
        />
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
