import type Konva from 'konva';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EditorCanvas } from './components/EditorCanvas';
import { FloatingCanvasToolbar } from './components/FloatingCanvasToolbar';
import { InspectorPanel } from './components/InspectorPanel';
import { StylePanel } from './components/StylePanel';
import { Toolbar } from './components/Toolbar';
import { exportStageAsPng } from './lib/exportCanvas';
import {
  clampPanelWithAspectRatio,
  getDefaultPanel,
  getPlacedPanel,
  getPreferredResizeDimension,
  loadImageFromFile,
} from './lib/imageUtils';
import { INITIAL_PRESET } from './lib/presets';
import type {
  AspectRatioId,
  ExportScale,
  FilterSettings,
  LoadedImage,
  PanelPlacementId,
  PanelRect,
  Size,
  StylePreset,
} from './types';

const INITIAL_STAGE_SIZE: Size = { width: 0, height: 0 };
const INITIAL_PANEL: PanelRect = { x: 0, y: 0, width: 240, height: 340, cornerRadius: 22 };
const INITIAL_FILTERS: FilterSettings = cloneFilters(INITIAL_PRESET.filters);

function App() {
  const stageRef = useRef<Konva.Stage | null>(null);
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [imageRevision, setImageRevision] = useState(0);
  const [stageSize, setStageSize] = useState<Size>(INITIAL_STAGE_SIZE);
  const [panel, setPanel] = useState<PanelRect>(INITIAL_PANEL);
  const [filters, setFilters] = useState<FilterSettings>(INITIAL_FILTERS);
  const [activePresetId, setActivePresetId] = useState(INITIAL_PRESET.id);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>('free');
  const [exportScale, setExportScale] = useState<ExportScale>(2);
  const [isPanelSelected, setIsPanelSelected] = useState(true);
  const [showEditorChrome, setShowEditorChrome] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const updatePanel = useCallback(
    (nextPanel: PanelRect) => {
      setPanel((previousPanel) => {
        if (stageSize.width === 0 || stageSize.height === 0) {
          return nextPanel;
        }

        return clampPanelWithAspectRatio(
          nextPanel,
          stageSize,
          aspectRatio,
          getPreferredResizeDimension(previousPanel, nextPanel),
        );
      });
    },
    [aspectRatio, stageSize],
  );

  const movePanelBy = useCallback(
    (deltaX: number, deltaY: number) => {
      if (stageSize.width === 0 || stageSize.height === 0) {
        return;
      }

      setPanel((currentPanel) =>
        clampPanelWithAspectRatio(
          { ...currentPanel, x: currentPanel.x + deltaX, y: currentPanel.y + deltaY },
          stageSize,
          aspectRatio,
        ),
      );
    },
    [aspectRatio, stageSize],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!image || !isPanelSelected || isTypingTarget(event.target)) {
        return;
      }

      const delta = event.shiftKey ? 10 : 1;
      const moves: Record<string, { x: number; y: number }> = {
        ArrowUp: { x: 0, y: -delta },
        ArrowDown: { x: 0, y: delta },
        ArrowLeft: { x: -delta, y: 0 },
        ArrowRight: { x: delta, y: 0 },
      };

      if (event.key === 'Escape') {
        event.preventDefault();
        setIsPanelSelected(false);
        return;
      }

      const move = moves[event.key];
      if (!move) {
        return;
      }

      event.preventDefault();
      movePanelBy(move.x, move.y);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [image, isPanelSelected, movePanelBy]);

  const handleUpload = useCallback(async (file: File) => {
    try {
      setError(null);
      const loadedImage = await loadImageFromFile(file);
      setImage(loadedImage);
      setImageRevision((revision) => revision + 1);
      setIsPanelSelected(true);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Could not load that image.');
    }
  }, []);

  const handleResetPanel = useCallback(() => {
    if (stageSize.width > 0 && stageSize.height > 0) {
      setPanel(clampPanelWithAspectRatio(getDefaultPanel(stageSize), stageSize, aspectRatio));
    }
  }, [aspectRatio, stageSize]);

  const handleExport = useCallback(async () => {
    setShowEditorChrome(false);

    try {
      await nextFrame();
      await exportStageAsPng(stageRef.current, 'alternate-reality.png', exportScale);
    } finally {
      setShowEditorChrome(true);
    }
  }, [exportScale]);

  const handlePresetSelect = useCallback((preset: StylePreset) => {
    setFilters(cloneFilters(preset.filters));
    setActivePresetId(preset.id);
  }, []);

  const handleAspectRatioChange = useCallback(
    (nextAspectRatio: AspectRatioId) => {
      setAspectRatio(nextAspectRatio);

      if (stageSize.width > 0 && stageSize.height > 0) {
        setPanel((currentPanel) => clampPanelWithAspectRatio(currentPanel, stageSize, nextAspectRatio));
      }
    },
    [stageSize],
  );

  const handlePlacementSelect = useCallback(
    (placement: PanelPlacementId) => {
      if (stageSize.width > 0 && stageSize.height > 0) {
        setPanel((currentPanel) => getPlacedPanel(placement, currentPanel, stageSize, aspectRatio));
      }
    },
    [aspectRatio, stageSize],
  );

  return (
    <main className="flex min-h-screen flex-col bg-[#101010] text-neutral-50">
      <Toolbar
        imageName={image?.name}
        hasImage={Boolean(image)}
        onUpload={handleUpload}
        onResetPanel={handleResetPanel}
        onExport={handleExport}
      />

      {error ? (
        <div className="border-b border-red-500/20 bg-red-950/50 px-4 py-2 text-sm text-red-100">{error}</div>
      ) : null}

      <div className="editor-shell">
        <StylePanel
          activePresetId={activePresetId}
          grain={filters.grain}
          disabled={!image}
          onPresetSelect={handlePresetSelect}
          onGrainChange={(grain) => setFilters((currentFilters) => ({ ...currentFilters, grain }))}
        />

        <section className="canvas-column">
          <FloatingCanvasToolbar
            aspectRatio={aspectRatio}
            disabled={!image}
            onAspectRatioChange={handleAspectRatioChange}
            onPlacementSelect={handlePlacementSelect}
            onResetPanel={handleResetPanel}
          />
          <EditorCanvas
            image={image}
            imageRevision={imageRevision}
            panel={panel}
            filters={filters}
            aspectRatio={aspectRatio}
            showEditorChrome={showEditorChrome && isPanelSelected}
            enablePanelInteraction={showEditorChrome}
            stageRef={stageRef}
            onPanelChange={updatePanel}
            onPanelSelect={() => setIsPanelSelected(true)}
            onStageSizeChange={setStageSize}
          />
          <p className="canvas-hint">Drag to move. Drag corners or edges to resize. Use arrow keys for nudges.</p>
        </section>

        <InspectorPanel
          panel={panel}
          filters={filters}
          aspectRatio={aspectRatio}
          exportScale={exportScale}
          stageSize={stageSize}
          disabled={!image}
          onPanelChange={updatePanel}
          onFiltersChange={setFilters}
          onAspectRatioChange={handleAspectRatioChange}
          onExportScaleChange={setExportScale}
          onExport={handleExport}
        />
      </div>
    </main>
  );
}

export default App;

function cloneFilters(filters: FilterSettings): FilterSettings {
  return {
    ...filters,
    gradientStops: filters.gradientStops.map((stop) => ({ ...stop, color: [...stop.color] })),
  };
}

function nextFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
}
