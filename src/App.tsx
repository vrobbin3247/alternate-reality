import type Konva from 'konva';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EditorCanvas } from './components/EditorCanvas';
import { FloatingCanvasToolbar } from './components/FloatingCanvasToolbar';
import { InspectorPanel } from './components/InspectorPanel';
import { StylePanel } from './components/StylePanel';
import { Toolbar } from './components/Toolbar';
import { exportStageAsPng, exportVideoAsWebm } from './lib/exportCanvas';
import {
  clampPanelWithAspectRatio,
  getDefaultPanel,
  getPlacedPanel,
  getPreferredResizeDimension,
  loadMediaFromFile,
} from './lib/imageUtils';
import { INITIAL_PRESET } from './lib/presets';
import type {
  AspectRatioId,
  ExportScale,
  FilterSettings,
  LoadedMedia,
  PanelPlacementId,
  PanelRect,
  Size,
  StylePreset,
} from './types';

const INITIAL_STAGE_SIZE: Size = { width: 0, height: 0 };
const INITIAL_PANEL: PanelRect = { x: 0, y: 0, width: 240, height: 340, cornerRadius: 22 };
const INITIAL_FILTERS: FilterSettings = clonePreset(INITIAL_PRESET);

function App() {
  const stageRef = useRef<Konva.Stage | null>(null);
  const [image, setImage] = useState<LoadedMedia | null>(null);
  const [imageRevision, setImageRevision] = useState(0);
  const [stageSize, setStageSize] = useState<Size>(INITIAL_STAGE_SIZE);
  const [panel, setPanel] = useState<PanelRect>(INITIAL_PANEL);
  const [filters, setFilters] = useState<FilterSettings>(INITIAL_FILTERS);
  const [activePresetId, setActivePresetId] = useState(INITIAL_PRESET.id);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>('free');
  const [exportScale, setExportScale] = useState<ExportScale>(2);
  const [isPanelSelected, setIsPanelSelected] = useState(true);
  const [showEditorChrome, setShowEditorChrome] = useState(true);
  const [filterRenderScale, setFilterRenderScale] = useState(1);
  const [videoState, setVideoState] = useState<VideoState>({ currentTime: 0, duration: 0, paused: true });
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [videoExportProgress, setVideoExportProgress] = useState(0);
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
      const loadedMedia = await loadMediaFromFile(file);
      setImage((previousMedia) => {
        if (previousMedia?.objectUrl) {
          URL.revokeObjectURL(previousMedia.objectUrl);
        }
        return loadedMedia;
      });
      setImageRevision((revision) => revision + 1);
      setIsPanelSelected(true);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Could not load that media.');
    }
  }, []);

  useEffect(() => {
    if (!image || image.kind !== 'video') {
      setVideoState({ currentTime: 0, duration: 0, paused: true });
      return;
    }

    const video = image.element;
    if (!(video instanceof HTMLVideoElement)) {
      return;
    }

    const syncVideoState = () => {
      setVideoState({
        currentTime: video.currentTime,
        duration: Number.isFinite(video.duration) ? video.duration : 0,
        paused: video.paused,
      });
    };

    syncVideoState();
    video.addEventListener('loadedmetadata', syncVideoState);
    video.addEventListener('timeupdate', syncVideoState);
    video.addEventListener('play', syncVideoState);
    video.addEventListener('pause', syncVideoState);
    video.addEventListener('ended', syncVideoState);

    return () => {
      video.pause();
      video.removeEventListener('loadedmetadata', syncVideoState);
      video.removeEventListener('timeupdate', syncVideoState);
      video.removeEventListener('play', syncVideoState);
      video.removeEventListener('pause', syncVideoState);
      video.removeEventListener('ended', syncVideoState);
    };
  }, [image]);

  const handleResetPanel = useCallback(() => {
    if (stageSize.width > 0 && stageSize.height > 0) {
      setPanel(clampPanelWithAspectRatio(getDefaultPanel(stageSize), stageSize, aspectRatio));
    }
  }, [aspectRatio, stageSize]);

  const handleExport = useCallback(async () => {
    setShowEditorChrome(false);
    setFilterRenderScale(exportScale);

    try {
      await nextFrame();
      await nextFrame();
      await exportStageAsPng(stageRef.current, 'alternate-reality.png', exportScale);
    } finally {
      setFilterRenderScale(1);
      setShowEditorChrome(true);
    }
  }, [exportScale]);

  const handleExportVideo = useCallback(async () => {
    if (!image || image.kind !== 'video' || stageSize.width === 0 || stageSize.height === 0) {
      return;
    }

    setError(null);
    setShowEditorChrome(false);
    setIsExportingVideo(true);

    try {
      await exportVideoAsWebm({
        media: image,
        panel,
        stageSize,
        filters,
        exportScale,
        filename: `${removeFileExtension(image.name)}-alternate-reality.webm`,
        onProgress: setVideoExportProgress,
      });
    } catch (exportError) {
      setError(exportError instanceof Error ? exportError.message : 'Could not export that video.');
    } finally {
      setIsExportingVideo(false);
      setShowEditorChrome(true);
    }
  }, [exportScale, filters, image, panel, stageSize]);

  const handlePresetSelect = useCallback((preset: StylePreset) => {
    setFilters(clonePreset(preset));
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
    <main className="app-root">
      <Toolbar
        mediaName={image?.name}
        mediaKind={image?.kind}
        hasMedia={Boolean(image)}
        isExportingVideo={isExportingVideo}
        onUpload={handleUpload}
        onResetPanel={handleResetPanel}
        onExport={handleExport}
        onExportVideo={handleExportVideo}
      />

      {error ? (
        <div className="border-b border-red-500/20 bg-red-950/50 px-4 py-2 text-sm text-red-100">{error}</div>
      ) : null}

      <div className="editor-shell">
        <StylePanel
          activePresetId={activePresetId}
          filters={filters}
          disabled={!image}
          onPresetSelect={handlePresetSelect}
          onFiltersChange={setFilters}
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
            renderScale={filterRenderScale}
            aspectRatio={aspectRatio}
            showEditorChrome={showEditorChrome && isPanelSelected}
            enablePanelInteraction={showEditorChrome}
            stageRef={stageRef}
            onPanelChange={updatePanel}
            onPanelSelect={() => setIsPanelSelected(true)}
            onStageSizeChange={setStageSize}
          />
          {image?.kind === 'video' && image.element instanceof HTMLVideoElement ? (
            <VideoControls
              video={image.element}
              state={videoState}
              onChange={setVideoState}
            />
          ) : null}
          <p className="canvas-hint">Drag to move. Drag corners or edges to resize. Use arrow keys for nudges.</p>
        </section>

        <InspectorPanel
          panel={panel}
          filters={filters}
          aspectRatio={aspectRatio}
          exportScale={exportScale}
          stageSize={stageSize}
          disabled={!image}
          hasVideo={image?.kind === 'video'}
          isExportingVideo={isExportingVideo}
          videoExportProgress={videoExportProgress}
          onPanelChange={updatePanel}
          onFiltersChange={setFilters}
          onAspectRatioChange={handleAspectRatioChange}
          onExportScaleChange={setExportScale}
          onExport={handleExport}
          onExportVideo={handleExportVideo}
        />
      </div>
    </main>
  );
}

export default App;

function clonePreset(filters: FilterSettings): FilterSettings {
  return {
    ...filters,
    palette: [...filters.palette],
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

type VideoState = {
  currentTime: number;
  duration: number;
  paused: boolean;
};

function VideoControls({
  video,
  state,
  onChange,
}: {
  video: HTMLVideoElement;
  state: VideoState;
  onChange: (state: VideoState) => void;
}) {
  const togglePlayback = async () => {
    if (video.paused) {
      await video.play();
    } else {
      video.pause();
    }
    onChange({
      currentTime: video.currentTime,
      duration: Number.isFinite(video.duration) ? video.duration : 0,
      paused: video.paused,
    });
  };

  return (
    <div className="video-controls">
      <button className="video-play-button" onClick={togglePlayback}>
        {state.paused ? 'Play' : 'Pause'}
      </button>
      <input
        type="range"
        min={0}
        max={Math.max(0.01, state.duration)}
        step={0.01}
        value={Math.min(state.currentTime, Math.max(0.01, state.duration))}
        onChange={(event) => {
          const nextTime = Number(event.target.value);
          video.currentTime = nextTime;
          onChange({ ...state, currentTime: nextTime });
        }}
      />
      <span>
        {formatTime(state.currentTime)} / {formatTime(state.duration)}
      </span>
    </div>
  );
}

function formatTime(value: number) {
  const safeValue = Number.isFinite(value) ? Math.max(0, value) : 0;
  const minutes = Math.floor(safeValue / 60);
  const seconds = Math.floor(safeValue % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function removeFileExtension(filename: string) {
  return filename.replace(/\.[^/.]+$/, '');
}
