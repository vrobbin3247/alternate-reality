import { Fullscreen, RotateCcw, Square, StretchHorizontal } from 'lucide-react';
import { ASPECT_RATIO_OPTIONS } from '../lib/presets';
import type { AspectRatioId, PanelPlacementId } from '../types';

type FloatingCanvasToolbarProps = {
  aspectRatio: AspectRatioId;
  disabled: boolean;
  onAspectRatioChange: (aspectRatio: AspectRatioId) => void;
  onPlacementSelect: (placement: PanelPlacementId) => void;
  onResetPanel: () => void;
};

export function FloatingCanvasToolbar({
  aspectRatio,
  disabled,
  onAspectRatioChange,
  onPlacementSelect,
  onResetPanel,
}: FloatingCanvasToolbarProps) {
  return (
    <div className="floating-toolbar">
      <label className="floating-select-label">
        <select
          className="floating-select"
          value={aspectRatio}
          disabled={disabled}
          onChange={(event) => onAspectRatioChange(event.target.value as AspectRatioId)}
        >
          {ASPECT_RATIO_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <ToolbarButton label="Center" disabled={disabled} onClick={() => onPlacementSelect('center')}>
        <Fullscreen size={16} />
      </ToolbarButton>
      <ToolbarButton label="Fit Height" disabled={disabled} onClick={() => onPlacementSelect('full-height')}>
        <StretchHorizontal size={16} />
      </ToolbarButton>
      <ToolbarButton label="Square" disabled={disabled} onClick={() => onPlacementSelect('square')}>
        <Square size={15} />
      </ToolbarButton>
      <ToolbarButton label="Reset" disabled={disabled} onClick={onResetPanel}>
        <RotateCcw size={16} />
      </ToolbarButton>
    </div>
  );
}

function ToolbarButton({
  label,
  disabled,
  children,
  onClick,
}: {
  label: string;
  disabled: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="floating-tool-button" disabled={disabled} onClick={onClick}>
      {children}
      <span>{label}</span>
    </button>
  );
}
