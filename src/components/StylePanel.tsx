import { CheckCircle2 } from 'lucide-react';
import { STYLE_PRESETS } from '../lib/presets';
import type { FilterSettings, StylePreset } from '../types';

type StylePanelProps = {
  activePresetId: string;
  filters: FilterSettings;
  disabled: boolean;
  onPresetSelect: (preset: StylePreset) => void;
  onFiltersChange: (filters: FilterSettings) => void;
};

const TEXTURE_OPTIONS = [
  { label: 'Soft', textureAmount: 0.16, grainAmount: 0.1 },
  { label: 'Medium', textureAmount: 0.34, grainAmount: 0.26 },
  { label: 'Heavy', textureAmount: 0.62, grainAmount: 0.48 },
];

export function StylePanel({
  activePresetId,
  filters,
  disabled,
  onPresetSelect,
  onFiltersChange,
}: StylePanelProps) {
  return (
    <aside className="app-sidebar app-sidebar-left">
      <SidebarSection title="Styles">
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
                  <span className="preset-title-row">
                    <span className="truncate font-semibold text-neutral-100">{preset.name}</span>
                    <span className="family-badge">{formatFamily(preset.family)}</span>
                  </span>
                  <span className="preset-description">{preset.description}</span>
                  <ColorStrip palette={preset.palette} />
                </span>
                {isActive ? <CheckCircle2 className="shrink-0 text-orange-400" size={18} /> : null}
              </button>
            );
          })}
        </div>
      </SidebarSection>

      <SidebarSection title="Quick Look">
        <div className="space-y-5">
          <div>
            <p className="control-label mb-2">Texture Intensity</p>
            <div className="segmented-control">
              {TEXTURE_OPTIONS.map((option) => {
                const isActive = Math.abs(filters.textureAmount - option.textureAmount) <= 0.12;

                return (
                  <button
                    key={option.label}
                    className={isActive ? 'segment-button segment-button-active' : 'segment-button'}
                    disabled={disabled}
                    onClick={() =>
                      onFiltersChange({
                        ...filters,
                        textureAmount: option.textureAmount,
                        grainAmount: option.grainAmount,
                      })
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="control-label mb-2">Palette Preview</p>
            <div className="palette-preview">
              {STYLE_PRESETS.map((preset) => (
                <ColorStrip key={preset.id} palette={preset.palette} />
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
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="sidebar-section">
      <div className="sidebar-section-title">
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function ColorStrip({ palette }: { palette: string[] }) {
  const percentageStep = palette.length > 1 ? 100 / (palette.length - 1) : 100;
  const gradient = `linear-gradient(90deg, ${palette
    .map((color, index) => `${color} ${Math.round(index * percentageStep)}%`)
    .join(', ')})`;

  return <span aria-hidden="true" className="color-strip" style={{ background: gradient }} />;
}

function formatFamily(family: StylePreset['family']) {
  return family
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
