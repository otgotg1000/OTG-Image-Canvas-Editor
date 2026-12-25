import React, { useEffect, useRef, useState } from 'react';
import { Grid3X3 } from 'lucide-react';
import {
  formatBytes,
  formatDelta,
  formatMimeLabel,
  normalizeHexColor,
  resolveOutputMime,
} from '../lib/canvasMath';
import type { Translations } from '../lib/i18n';
import type {
  BatchItem,
  CanvasSettings,
  CanvasTransform,
  CompareMode,
  PreviewBackdrop,
  ZoomMode,
} from '../types';

interface PreviewStageProps {
  item: BatchItem;
  settings: CanvasSettings;
  transform: CanvasTransform;
  compareMode: CompareMode;
  onCompareModeChange: (mode: CompareMode) => void;
  backdrop: PreviewBackdrop;
  onBackdropChange: (backdrop: PreviewBackdrop) => void;
  zoom: ZoomMode;
  onZoomChange: (zoom: ZoomMode) => void;
  showGuides: boolean;
  onToggleGuides: () => void;
  onOffsetChange: (offsetX: number, offsetY: number) => void;
  t: Translations;
}

export const PreviewStage: React.FC<PreviewStageProps> = ({
  item,
  settings,
  transform,
  compareMode,
  onCompareModeChange,
  backdrop,
  onBackdropChange,
  zoom,
  onZoomChange,
  showGuides,
  onToggleGuides,
  onOffsetChange,
  t,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    ratioX: number;
    ratioY: number;
  } | null>(null);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [splitPct, setSplitPct] = useState(50);

  const canDragContent = compareMode === 'after' && transform.valid;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDragContent || e.button !== 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    canvas.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: settings.contentOffsetX,
      originY: settings.contentOffsetY,
      ratioX: (transform.outputResized ? transform.stageWidth : canvas.width) / rect.width,
      ratioY: (transform.outputResized ? transform.stageHeight : canvas.height) / rect.height,
    };
    setIsDraggingCanvas(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const nextX = Math.round(drag.originX + (e.clientX - drag.startX) * drag.ratioX);
    const nextY = Math.round(drag.originY + (e.clientY - drag.startY) * drag.ratioY);
    onOffsetChange(nextX, nextY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
    setIsDraggingCanvas(false);
  };

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const sw = img.naturalWidth || item.width;
      const sh = img.naturalHeight || item.height;

      if (compareMode === 'before' || !transform.valid) {
        canvas.width = sw;
        canvas.height = sh;
        ctx.clearRect(0, 0, sw, sh);
        ctx.drawImage(img, 0, 0);
        return;
      }

      const ow = transform.outWidth;
      const oh = transform.outHeight;
      const stW = transform.stageWidth || ow;
      const stH = transform.stageHeight || oh;
      canvas.width = ow;
      canvas.height = oh;
      ctx.clearRect(0, 0, ow, oh);

      const outputMime = resolveOutputMime(item.mimeType, settings.outputFormat);
      const useSolidBg = settings.backgroundType === 'solid' || outputMime === 'image/jpeg';
      const fillHex =
        settings.backgroundType === 'solid'
          ? normalizeHexColor(settings.backgroundColor, '#FFFFFF')
          : '#FFFFFF';

      const isScaled = transform.drawWidth !== sw || transform.drawHeight !== sh;
      const drawResult = (targetCtx: CanvasRenderingContext2D) => {
        if (transform.outputResized) {
          const stageCanvas = document.createElement('canvas');
          stageCanvas.width = stW;
          stageCanvas.height = stH;
          const sctx = stageCanvas.getContext('2d');
          if (!sctx) return;
          if (useSolidBg) {
            sctx.fillStyle = fillHex;
            sctx.fillRect(0, 0, stW, stH);
          } else {
            sctx.clearRect(0, 0, stW, stH);
          }
          if (isScaled) {
            sctx.imageSmoothingEnabled = true;
            sctx.imageSmoothingQuality = 'high';
            sctx.drawImage(img, transform.dx, transform.dy, transform.drawWidth, transform.drawHeight);
          } else {
            sctx.drawImage(img, transform.dx, transform.dy);
          }
          if (useSolidBg) {
            targetCtx.fillStyle = fillHex;
            targetCtx.fillRect(0, 0, ow, oh);
          }
          targetCtx.imageSmoothingEnabled = true;
          targetCtx.imageSmoothingQuality = 'high';
          targetCtx.drawImage(stageCanvas, 0, 0, ow, oh);
        } else {
          if (useSolidBg) {
            targetCtx.fillStyle = fillHex;
            targetCtx.fillRect(0, 0, ow, oh);
          }
          if (isScaled) {
            targetCtx.imageSmoothingEnabled = true;
            targetCtx.imageSmoothingQuality = 'high';
            targetCtx.drawImage(img, transform.dx, transform.dy, transform.drawWidth, transform.drawHeight);
          } else {
            targetCtx.drawImage(img, transform.dx, transform.dy);
          }
        }
      };

      if (compareMode === 'after') {
        drawResult(ctx);

        if (showGuides) {
          ctx.save();
          const rx = transform.outputResized ? ow / stW : 1;
          const ry = transform.outputResized ? oh / stH : 1;
          const strokeWidth = Math.max(2, Math.round(Math.max(ow, oh) / 360));
          ctx.lineWidth = strokeWidth;
          ctx.setLineDash([strokeWidth * 4, strokeWidth * 3]);
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.85)';
          ctx.strokeRect(
            transform.dx * rx + strokeWidth / 2,
            transform.dy * ry + strokeWidth / 2,
            Math.max(1, transform.drawWidth * rx - strokeWidth),
            Math.max(1, transform.drawHeight * ry - strokeWidth)
          );
          ctx.restore();
        }
        return;
      }

      // Split compare: Left = Original scaled proportionally to fit frame, Right = Result canvas
      const splitX = Math.round((ow * splitPct) / 100);

      // Draw result on right half
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, ow - splitX, oh);
      ctx.clip();
      drawResult(ctx);
      ctx.restore();

      // Draw original contained in preview canvas on left half
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, oh);
      ctx.clip();
      const scale = Math.min(ow / sw, oh / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      const ox = (ow - dw) / 2;
      const oy = (oh - dh) / 2;
      ctx.drawImage(img, ox, oy, dw, dh);
      ctx.restore();

      // Divider line
      ctx.save();
      const lineW = Math.max(2, Math.round(Math.max(ow, oh) / 320));
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(splitX - lineW / 2, 0, lineW, oh);
      ctx.restore();
    };
    img.src = item.previewUrl;

    return () => {
      cancelled = true;
    };
  }, [
    item.previewUrl,
    item.width,
    item.height,
    item.mimeType,
    settings.outputFormat,
    settings.backgroundType,
    settings.backgroundColor,
    transform.stageWidth,
    transform.stageHeight,
    transform.outWidth,
    transform.outHeight,
    transform.outputResized,
    transform.drawWidth,
    transform.drawHeight,
    transform.dx,
    transform.dy,
    transform.valid,
    compareMode,
    showGuides,
    splitPct,
  ]);

  const backdropClass =
    backdrop === 'checker'
      ? 'checker-bg'
      : backdrop === 'light'
        ? 'checker-light'
        : 'checker-dark';

  const dw = transform.outWidth - item.width;
  const dh = transform.outHeight - item.height;
  const hasChange = dw !== 0 || dh !== 0;

  return (
    <section
      aria-label={t.previewHeading}
      className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-sm font-semibold text-ink whitespace-nowrap">
            {t.previewHeading}
          </h2>
          <span className="hidden truncate text-xs text-muted sm:inline">
            {item.name}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg border border-line bg-subtle p-0.5"
            role="group"
            aria-label="Compare mode"
          >
            {(
              [
                ['after', t.viewAfter],
                ['before', t.viewBefore],
                ['split', t.viewSplit],
              ] as Array<[CompareMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={compareMode === mode}
                onClick={() => onCompareModeChange(mode)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  compareMode === mode
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-secondary hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex rounded-lg border border-line bg-subtle p-0.5"
            role="group"
            aria-label="Preview backdrop"
          >
            {(
              [
                ['checker', t.backdropChecker],
                ['light', t.backdropLight],
                ['dark', t.backdropDark],
              ] as Array<[PreviewBackdrop, string]>
            ).map(([bg, label]) => (
              <button
                key={bg}
                type="button"
                aria-pressed={backdrop === bg}
                onClick={() => onBackdropChange(bg)}
                className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  backdrop === bg
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-secondary hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex rounded-lg border border-line bg-subtle p-0.5"
            role="group"
            aria-label="Zoom mode"
          >
            <button
              type="button"
              aria-pressed={zoom === 'fit'}
              onClick={() => onZoomChange('fit')}
              className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                zoom === 'fit'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-secondary hover:text-ink'
              }`}
            >
              {t.zoomFit}
            </button>
            <button
              type="button"
              aria-pressed={zoom === '100'}
              onClick={() => onZoomChange('100')}
              className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                zoom === '100'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-secondary hover:text-ink'
              }`}
            >
              {t.zoom100}
            </button>
          </div>

          <button
            type="button"
            aria-pressed={showGuides}
            onClick={onToggleGuides}
            className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              showGuides
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-line bg-surface text-secondary hover:text-ink'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.guidesLabel}</span>
          </button>
        </div>
      </div>

      <div
        className={`relative flex min-h-[290px] max-h-[430px] items-center justify-center overflow-auto p-6 ${backdropClass}`}
      >
        <canvas
          ref={canvasRef}
          data-testid="preview-canvas"
          title={canDragContent ? t.dragCanvasTitle : undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className={`block shadow-lg ring-1 ring-slate-400/50 dark:ring-slate-400/45 select-none ${
            canDragContent
              ? isDraggingCanvas
                ? 'cursor-grabbing touch-none'
                : 'cursor-grab touch-none'
              : ''
          } ${
            zoom === 'fit' ? 'max-h-[372px] max-w-full h-auto w-auto' : 'max-w-none max-h-none'
          }`}
        />
      </div>

      {compareMode === 'split' && (
        <div className="flex items-center gap-3 border-t border-line bg-subtle/50 px-4 py-2 text-xs text-secondary">
          <span className="whitespace-nowrap">{t.originalLabel}</span>
          <input
            type="range"
            aria-label="Split comparison position"
            min={0}
            max={100}
            value={splitPct}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            className="flex-1 accent-accent"
          />
          <span className="whitespace-nowrap">{t.outputLabel}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 font-mono text-xs text-muted tabular-nums">
        <div className="flex flex-wrap items-center gap-2">
          <span>{formatMimeLabel(item.mimeType)}</span>
          <span aria-hidden="true">·</span>
          <span>
            {item.width} × {item.height} px
          </span>
          {transform.valid && transform.outputResized && (
            <>
              <span aria-hidden="true">→</span>
              <span>
                {transform.stageWidth} × {transform.stageHeight}
              </span>
            </>
          )}
          <span aria-hidden="true">→</span>
          <span className={transform.valid ? 'font-medium text-ink' : 'text-danger'}>
            {transform.valid ? `${transform.outWidth} × ${transform.outHeight} px` : '—'}
          </span>
          {transform.valid && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {hasChange
                  ? `${formatDelta(dw)}w / ${formatDelta(dh)}h`
                  : t.noChangesLabel}
              </span>
              {(transform.scaleX !== 100 || transform.scaleY !== 100) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-accent">
                    {t.contentMetaLabel}{' '}
                    {transform.scaleX === transform.scaleY
                      ? `${transform.scaleX}%`
                      : `${transform.scaleX}%×${transform.scaleY}%`}
                  </span>
                </>
              )}
              {(transform.offsetX !== 0 || transform.offsetY !== 0) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-accent">
                    {formatDelta(transform.offsetX)}x / {formatDelta(transform.offsetY)}y
                  </span>
                </>
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span>{formatBytes(item.size)}</span>
          {item.outputSize !== null && (
            <>
              <span aria-hidden="true">→</span>
              <span className="text-ink">{formatBytes(item.outputSize)}</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
