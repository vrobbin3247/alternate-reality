import type Konva from 'konva';
import { useCallback, useRef, useState } from 'react';
import { EditorCanvas } from './components/EditorCanvas';
import { FilterControls } from './components/FilterControls';
import { Toolbar } from './components/Toolbar';
import { exportStageAsPng } from './lib/exportCanvas';
import { clampPanelToBounds, getDefaultPanel, loadImageFromFile } from './lib/imageUtils';
import type { FilterSettings, LoadedImage, PanelRect, Size } from './types';

const INITIAL_STAGE_SIZE: Size = { width: 0, height: 0 };
const INITIAL_PANEL: PanelRect = { x: 0, y: 0, width: 240, height: 340, cornerRadius: 22 };
const INITIAL_FILTERS: FilterSettings = {
  posterizeLevels: 5,
  grain: 32,
  contrast: 1.35,
  saturation: 1.1,
  opacity: 0.9,
  blur: 0.7,
};

function App() {
  const stageRef = useRef<Konva.Stage | null>(null);
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [imageRevision, setImageRevision] = useState(0);
  const [stageSize, setStageSize] = useState<Size>(INITIAL_STAGE_SIZE);
  const [panel, setPanel] = useState<PanelRect>(INITIAL_PANEL);
  const [filters, setFilters] = useState<FilterSettings>(INITIAL_FILTERS);
  const [error, setError] = useState<string | null>(null);

  const updatePanel = useCallback(
    (nextPanel: PanelRect) => {
      setPanel(stageSize.width > 0 && stageSize.height > 0 ? clampPanelToBounds(nextPanel, stageSize) : nextPanel);
    },
    [stageSize],
  );

  const handleUpload = useCallback(async (file: File) => {
    try {
      setError(null);
      const loadedImage = await loadImageFromFile(file);
      setImage(loadedImage);
      setImageRevision((revision) => revision + 1);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Could not load that image.');
    }
  }, []);

  const handleResetPanel = useCallback(() => {
    if (stageSize.width > 0 && stageSize.height > 0) {
      setPanel(getDefaultPanel(stageSize));
    }
  }, [stageSize]);

  const handleExport = useCallback(() => {
    void exportStageAsPng(stageRef.current, 'alternate-reality.png');
  }, []);

  return (
    <main className="flex min-h-screen flex-col bg-neutral-950 text-neutral-50">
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

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <EditorCanvas
          image={image}
          imageRevision={imageRevision}
          panel={panel}
          filters={filters}
          stageRef={stageRef}
          onPanelChange={updatePanel}
          onStageSizeChange={setStageSize}
        />
        <FilterControls
          panel={panel}
          filters={filters}
          stageSize={stageSize}
          disabled={!image}
          onPanelChange={updatePanel}
          onFiltersChange={setFilters}
        />
      </div>
    </main>
  );
}

export default App;
