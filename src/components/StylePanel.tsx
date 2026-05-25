import { CheckCircle2 } from 'lucide-react';
import { STYLE_PRESETS } from '../lib/presets';
import type { GradientStop, StylePreset } from '../types';

type StylePanelProps = {
  activePresetId: string;
  grain: number;
  disabled: boolean;
  onPresetSelect: (preset: StylePreset) => void;
  onGrainChange: (grain: number) => void;
};

const TEXTURE_OPTIONS = [
  { label: 'Soft', value: 18 },
  { label: 'Medium', value: 42 },
  { label: 'Heavy', value: 68 },
];

export function StylePanel({
  activePresetId,
  grain,
  disabled,
  onPresetSelect,
  onGrainChange,
}: StylePanelProps) {
  return (
    <aside className="app-sidebar app-sidebar-left">
      <SidebarSection title="Styles" index="1">
        <div className="space-y-3">
          {STYLE_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;

            return (
              <button
                key={preset.id}
                className={isActive ? 'preset-card preset-card-active' : 'preset-card'}
                disabled={disabled}
                onClick={() => onPresetSelect(preset)}
              >
                <span className="preset-thumb" aria-hidden="true">
                  <span />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-neutral-100">{preset.name}</span>
                  <ColorStrip stops={preset.filters.gradientStops} />
                </span>
                {isActive ? <CheckCircle2 className="shrink-0 text-orange-400" size={18} /> : null}
              </button>
            );
          })}
        </div>
      </SidebarSection>

      <SidebarSection title="Quick Look" index="2">
        <div className="space-y-5">
          <div>
            <p className="control-label mb-2">Texture Intensity</p>
            <div className="segmented-control">
              {TEXTURE_OPTIONS.map((option) => (
                <button
                  key={option.label}
                  className={Math.abs(grain - option.value) <= 12 ? 'segment-button segment-button-active' : 'segment-button'}
                  disabled={disabled}
                  onClick={() => onGrainChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="control-label mb-2">Palette Preview</p>
            <div className="palette-preview">
              {STYLE_PRESETS.map((preset) => (
                <ColorStrip key={preset.id} stops={preset.filters.gradientStops} />
              ))}
            </div>
          </div>
        </div>
      </SidebarSection>
    </aside>
  );
}

function SidebarSection({
  title,
  index,
  children,
}: {
  title: string;
  index: string;
  children: React.ReactNode;
}) {
  return (
    <section className="sidebar-section">
      <div className="sidebar-section-title">
        <span className="section-index">{index}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function ColorStrip({ stops }: { stops: GradientStop[] }) {
  const gradient = `linear-gradient(90deg, ${stops
    .map((stop) => `rgb(${stop.color.join(' ')}) ${Math.round(stop.at * 100)}%`)
    .join(', ')})`;

  return <span aria-hidden="true" className="color-strip" style={{ background: gradient }} />;
}
