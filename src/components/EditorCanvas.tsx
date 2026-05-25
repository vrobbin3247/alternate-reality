import type Konva from 'konva';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Group, Image as KonvaImage, Layer, Rect, Stage, Transformer } from 'react-konva';
import { createFilteredCropCanvas } from '../lib/filters';
import {
  clamp,
  clampPanelWithAspectRatio,
  clampPanelToBounds,
  fitImageToBounds,
  getDefaultPanel,
  getPreferredResizeDimension,
  MIN_PANEL_SIZE,
  scalePanel,
} from '../lib/imageUtils';
import type { AspectRatioId, FilterSettings, LoadedImage, PanelRect, Size } from '../types';

type EditorCanvasProps = {
  image: LoadedImage | null;
  imageRevision: number;
  panel: PanelRect;
  filters: FilterSettings;
  aspectRatio: AspectRatioId;
  showEditorChrome: boolean;
  enablePanelInteraction: boolean;
  stageRef: React.RefObject<Konva.Stage | null>;
  onPanelChange: (panel: PanelRect) => void;
  onPanelSelect: () => void;
  onStageSizeChange: (size: Size) => void;
};

const EMPTY_SIZE: Size = { width: 0, height: 0 };

export function EditorCanvas({
  image,
  imageRevision,
  panel,
  filters,
  aspectRatio,
  showEditorChrome,
  enablePanelInteraction,
  stageRef,
  onPanelChange,
  onPanelSelect,
  onStageSizeChange,
}: EditorCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const borderRef = useRef<Konva.Rect | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const lastImageRevisionRef = useRef(0);
  const previousStageSizeRef = useRef<Size>(EMPTY_SIZE);
  const [containerSize, setContainerSize] = useState<Size>({ width: 900, height: 680 });
  const [filteredCrop, setFilteredCrop] = useState<HTMLCanvasElement | null>(null);

  const stageSize = image
    ? fitImageToBounds(
        { width: image.width, height: image.height },
        { width: containerSize.width, height: containerSize.height },
      )
    : EMPTY_SIZE;

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const observer = new ResizeObserver(([entry]) => {
      const nextWidth = Math.max(320, Math.round(entry.contentRect.width));
      const nextHeight = Math.max(360, Math.round(entry.contentRect.height));
      setContainerSize({ width: nextWidth, height: nextHeight });
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    onStageSizeChange(stageSize);

    if (!image || stageSize.width === 0 || stageSize.height === 0) {
      setFilteredCrop(null);
      return;
    }

    const previous = previousStageSizeRef.current;
    const isNewImage = lastImageRevisionRef.current !== imageRevision;
    const nextPanel = isNewImage
      ? getDefaultPanel(stageSize)
      : scalePanel(panel, previous.width === 0 ? stageSize : previous, stageSize);

    previousStageSizeRef.current = stageSize;
    lastImageRevisionRef.current = imageRevision;

    if (
      isNewImage ||
      nextPanel.x !== panel.x ||
      nextPanel.y !== panel.y ||
      nextPanel.width !== panel.width ||
      nextPanel.height !== panel.height
    ) {
      onPanelChange(nextPanel);
    }
  }, [image, imageRevision, onPanelChange, onStageSizeChange, panel, stageSize]);

  useEffect(() => {
    if (!image || stageSize.width === 0 || stageSize.height === 0) {
      setFilteredCrop(null);
      return;
    }

    setFilteredCrop(createFilteredCropCanvas({ image, panel, stageSize, filters }));
  }, [filters, image, panel, stageSize]);

  useEffect(() => {
    if (borderRef.current && transformerRef.current) {
      transformerRef.current.nodes([borderRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [filteredCrop, image]);

  const constrainedPanel = clampPanelToBounds(panel, stageSize);

  return (
    <section ref={containerRef} className="flex min-h-[480px] flex-1 items-center justify-center overflow-hidden bg-neutral-900 p-4 md:min-h-0">
      {!image ? (
        <div className="grid h-full min-h-[420px] w-full place-items-center rounded-lg border border-dashed border-white/15 bg-neutral-950/60">
          <div className="max-w-xs text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full border border-white/10 bg-neutral-900" />
            <p className="text-sm font-medium text-white">Upload an image to start</p>
            <p className="mt-2 text-xs leading-5 text-neutral-500">The editor will place one rounded stylized panel over it.</p>
          </div>
        </div>
      ) : (
        <div className="stage-shell" style={{ width: stageSize.width, height: stageSize.height }}>
          <Stage ref={stageRef} width={stageSize.width} height={stageSize.height}>
            <Layer>
              <KonvaImage image={image.element} width={stageSize.width} height={stageSize.height} listening={false} />
            </Layer>

            <Layer>
              {filteredCrop ? (
                <Group
                  x={constrainedPanel.x}
                  y={constrainedPanel.y}
                  clipFunc={(context) => {
                    roundedRectPath(
                      context,
                      0,
                      0,
                      constrainedPanel.width,
                      constrainedPanel.height,
                      constrainedPanel.cornerRadius,
                    );
                  }}
                >
                  <KonvaImage
                    image={filteredCrop}
                    width={constrainedPanel.width}
                    height={constrainedPanel.height}
                    opacity={filters.opacity}
                    listening={false}
                  />
                </Group>
              ) : null}
            </Layer>

            <Layer>
              {enablePanelInteraction ? (
                <>
                  <Rect
                    ref={borderRef}
                    x={constrainedPanel.x}
                    y={constrainedPanel.y}
                    width={constrainedPanel.width}
                    height={constrainedPanel.height}
                    cornerRadius={constrainedPanel.cornerRadius}
                    draggable={showEditorChrome}
                    fill={showEditorChrome ? 'rgba(255,255,255,0.01)' : 'rgba(255,255,255,0)'}
                    stroke={showEditorChrome ? 'rgba(255,255,255,0.86)' : undefined}
                    strokeWidth={showEditorChrome ? 1.25 : 0}
                    dash={showEditorChrome ? [8, 6] : undefined}
                    onPointerDown={onPanelSelect}
                    dragBoundFunc={(position) => ({
                      x: clamp(position.x, 0, Math.max(0, stageSize.width - constrainedPanel.width)),
                      y: clamp(position.y, 0, Math.max(0, stageSize.height - constrainedPanel.height)),
                    })}
                    onDragEnd={(event) => {
                      onPanelChange(
                        clampPanelToBounds(
                          {
                            ...constrainedPanel,
                            x: event.target.x(),
                            y: event.target.y(),
                          },
                          stageSize,
                        ),
                      );
                    }}
                    onTransformEnd={() => {
                      const node = borderRef.current;
                      if (!node) {
                        return;
                      }

                      const rawPanel = {
                        ...constrainedPanel,
                        x: node.x(),
                        y: node.y(),
                        width: node.width() * node.scaleX(),
                        height: node.height() * node.scaleY(),
                      };
                      const nextPanel = clampPanelWithAspectRatio(
                        rawPanel,
                        stageSize,
                        aspectRatio,
                        getPreferredResizeDimension(constrainedPanel, rawPanel),
                      );

                      node.scaleX(1);
                      node.scaleY(1);
                      onPanelChange(nextPanel);
                    }}
                  />
                  {showEditorChrome ? (
                    <Transformer
                      ref={transformerRef}
                      rotateEnabled={false}
                      keepRatio={aspectRatio !== 'free'}
                      borderStroke="rgba(255,255,255,0.72)"
                      anchorFill="#fb923c"
                      anchorStroke="#fff7ed"
                      anchorSize={9}
                      boundBoxFunc={(oldBox, newBox) => {
                        if (newBox.width < MIN_PANEL_SIZE || newBox.height < MIN_PANEL_SIZE) {
                          return oldBox;
                        }
                        return newBox;
                      }}
                    />
                  ) : null}
                </>
              ) : null}
            </Layer>
          </Stage>
        </div>
      )}
    </section>
  );
}

type PathContext = {
  beginPath: () => void;
  moveTo: (x: number, y: number) => void;
  lineTo: (x: number, y: number) => void;
  quadraticCurveTo: (cpx: number, cpy: number, x: number, y: number) => void;
  closePath: () => void;
};

function roundedRectPath(
  context: PathContext,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + safeRadius, y);
  context.lineTo(x + width - safeRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  context.lineTo(x + width, y + height - safeRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  context.lineTo(x + safeRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  context.lineTo(x, y + safeRadius);
  context.quadraticCurveTo(x, y, x + safeRadius, y);
  context.closePath();
}
