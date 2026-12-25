import React, { useEffect, useRef, useState } from 'react';
import { Grid3X3 } from 'lucide-react';
import {
  formatBytes,
  formatDelta,
  normalizeHexColor,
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
  t,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [splitPct, setSplitPct] = useState(50);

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
      canvas.width = ow;
      canvas.height = oh;
      ctx.clearRect(0, 0, ow, oh);

      if (compareMode === 'after') {
        if (settings.backgroundType === 'solid') {
          ctx.fillStyle = normalizeHexColor(settings.backgroundColor, '#FFFFFF');
          ctx.fillRect(0, 0, ow, oh);
        }
        ctx.drawImage(img, transform.dx, transform.dy);

        if (showGuides) {
          ctx.save();
          const strokeWidth = Math.max(2, Math.round(Math.max(ow, oh) / 360));
          ctx.lineWidth = strokeWidth;
          ctx.setLineDash([strokeWidth * 4, strokeWidth * 3]);
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.85)';
          ctx.strokeRect(
            transform.dx + strokeWidth / 2,
            transform.dy + strokeWidth / 2,
            Math.max(1, sw - strokeWidth),
            Math.max(1, sh - strokeWidth)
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
      if (settings.backgroundType === 'solid') {
        ctx.fillStyle = normalizeHexColor(settings.backgroundColor, '#FFFFFF');
        ctx.fillRect(0, 0, ow, oh);
      }
      ctx.drawImage(img, transform.dx, transform.dy);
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
    settings.backgroundType,
    settings.backgroundColor,
    transform.outWidth,
    transform.outHeight,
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
          className={`block shadow-lg ring-1 ring-slate-400/50 dark:ring-slate-400/45 ${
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
          <span>{item.mimeType === 'image/webp' ? 'WEBP' : 'PNG'}</span>
          <span aria-hidden="true">·</span>
          <span>
            {item.width} × {item.height} px
          </span>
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
