import type {
  AnchorPosition,
  CanvasSettings,
  CanvasTransform,
  OpaqueBounds,
  OutputFormat,
  RatioPreset,
  SizePreset,
  SupportedImageMime,
} from '../types';

export const MAX_CANVAS_SIDE = 16384;
export const MIN_CONTENT_SCALE = 1;
export const MAX_CONTENT_SCALE = 1000;
export const SCALE_PRESETS = [50, 75, 100, 125, 150, 200] as const;
export const RESIZE_PERCENT_PRESETS = [25, 50, 75, 100, 150, 200] as const;
export const RESIZE_PIXEL_PRESETS: SizePreset[] = [
  { id: 'rs-512', label: '512 × 512', width: 512, height: 512 },
  { id: 'rs-800', label: '800 × 600', width: 800, height: 600 },
  { id: 'rs-1080', label: '1080 × 1080', width: 1080, height: 1080 },
  { id: 'rs-1280', label: '1280 × 720', width: 1280, height: 720 },
  { id: 'rs-1920', label: '1920 × 1080', width: 1920, height: 1080 },
];

export const DEFAULT_PRESETS: SizePreset[] = [
  { id: 'sq-512', label: '512 × 512', width: 512, height: 512 },
  { id: 'sq-1024', label: '1024 × 1024', width: 1024, height: 1024 },
  { id: 'ig-sq', label: '1080 × 1080', width: 1080, height: 1080 },
  { id: 'ig-port', label: '1080 × 1350', width: 1080, height: 1350 },
  { id: 'hd-169', label: '1920 × 1080', width: 1920, height: 1080 },
];

export const RATIO_PRESETS: RatioPreset[] = [
  { id: 'r-1-1', label: '1:1', width: 1, height: 1, description: 'Square · Post / Avatar' },
  { id: 'r-4-5', label: '4:5', width: 4, height: 5, description: 'Portrait · Social Feed' },
  { id: 'r-5-4', label: '5:4', width: 5, height: 4, description: 'Landscape · Classic Print' },
  { id: 'r-4-3', label: '4:3', width: 4, height: 3, description: 'Standard · Photo / Display' },
  { id: 'r-3-4', label: '3:4', width: 3, height: 4, description: 'Portrait · Standard' },
  { id: 'r-3-2', label: '3:2', width: 3, height: 2, description: 'Classic 35mm · Camera' },
  { id: 'r-2-3', label: '2:3', width: 2, height: 3, description: 'Portrait 35mm · Poster' },
  { id: 'r-5-7', label: '5:7', width: 5, height: 7, description: 'Print · 5×7 Frame' },
  { id: 'r-16-9', label: '16:9', width: 16, height: 9, description: 'Widescreen · Video / YouTube' },
  { id: 'r-9-16', label: '9:16', width: 9, height: 16, description: 'Vertical · Stories / Reels' },
  { id: 'r-16-10', label: '16:10', width: 16, height: 10, description: 'Display · Laptop' },
  { id: 'r-191-1', label: '1.91:1', width: 1.91, height: 1, description: 'Social Link · Open Graph' },
  { id: 'r-21-9', label: '21:9', width: 21, height: 9, description: 'Ultrawide · Cinema' },
  { id: 'r-3-1', label: '3:1', width: 3, height: 1, description: 'Banner · Header / Cover' },
];

export const DEFAULT_SETTINGS: CanvasSettings = {
  mode: 'fixed',
  targetWidth: 1080,
  targetHeight: 1080,
  anchor: 'mc',
  margins: {
    top: 40,
    right: 40,
    bottom: 40,
    left: 40,
    linked: true,
  },
  ratioWidth: 1,
  ratioHeight: 1,
  ratioFit: 'expand',
  ratioAdjust: 0,
  fixedAspectLocked: false,
  resizeUnit: 'percent',
  resizePercent: 100,
  resizeWidth: 1080,
  resizeHeight: 1080,
  resizeAspectLocked: true,
  outputResizeEnabled: false,
  outputResizeUnit: 'percent',
  outputResizePercent: 100,
  outputResizeWidth: 1080,
  outputResizeHeight: 1080,
  outputResizeAspectLocked: true,
  contentScaleX: 100,
  contentScaleY: 100,
  contentScaleLocked: true,
  contentOffsetX: 0,
  contentOffsetY: 0,
  backgroundType: 'transparent',
  backgroundColor: '#FFFFFF',
  outputFormat: 'original',
  webpQuality: 0.92,
  filenameSuffix: '_canvas',
  downloadMode: 'zip',
};

const ANCHOR_FACTORS: Record<AnchorPosition, { x: number; y: number }> = {
  tl: { x: 0, y: 0 },
  tc: { x: 0.5, y: 0 },
  tr: { x: 1, y: 0 },
  ml: { x: 0, y: 0.5 },
  mc: { x: 0.5, y: 0.5 },
  mr: { x: 1, y: 0.5 },
  bl: { x: 0, y: 1 },
  bc: { x: 0.5, y: 1 },
  br: { x: 1, y: 1 },
};

function toFiniteInt(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value);
}

/**
 * Computes exact 1:1 pixel canvas placement for Fixed Target Size,
 * Ratio Lock, and Relative Margin, with optional inner content scaling (%).
 */
export function computeCanvasTransform(
  srcWidth: number,
  srcHeight: number,
  settings: CanvasSettings
): CanvasTransform {
  const sw = Math.max(1, toFiniteInt(srcWidth));
  const sh = Math.max(1, toFiniteInt(srcHeight));

  const scaleX = Number.isFinite(settings.contentScaleX) ? settings.contentScaleX : 100;
  const scaleY = settings.contentScaleLocked
    ? scaleX
    : Number.isFinite(settings.contentScaleY)
      ? settings.contentScaleY
      : 100;

  if (
    !Number.isFinite(scaleX) ||
    !Number.isFinite(scaleY) ||
    scaleX < MIN_CONTENT_SCALE ||
    scaleY < MIN_CONTENT_SCALE ||
    scaleX > MAX_CONTENT_SCALE ||
    scaleY > MAX_CONTENT_SCALE
  ) {
    return {
      srcWidth: sw,
      srcHeight: sh,
      drawWidth: sw,
      drawHeight: sh,
      scaleX,
      scaleY,
      offsetX: 0,
      offsetY: 0,
      stageWidth: 0,
      stageHeight: 0,
      outWidth: 0,
      outHeight: 0,
      outputResized: false,
      dx: 0,
      dy: 0,
      padLeft: 0,
      padTop: 0,
      padRight: 0,
      padBottom: 0,
      cropLeft: 0,
      cropTop: 0,
      cropRight: 0,
      cropBottom: 0,
      valid: false,
      errorCode: 'invalid_scale',
    };
  }

  let drawWidth = Math.max(1, Math.round(sw * (scaleX / 100)));
  let drawHeight = Math.max(1, Math.round(sh * (scaleY / 100)));
  const offsetX = toFiniteInt(settings.contentOffsetX ?? 0);
  const offsetY = toFiniteInt(settings.contentOffsetY ?? 0);

  let outWidth = sw;
  let outHeight = sh;
  let dx = 0;
  let dy = 0;

  if (settings.mode === 'resize') {
    if (settings.resizeUnit === 'percent') {
      const pct = settings.resizePercent;
      if (!Number.isFinite(pct) || pct < MIN_CONTENT_SCALE || pct > MAX_CONTENT_SCALE) {
        return {
          srcWidth: sw,
          srcHeight: sh,
          drawWidth: sw,
          drawHeight: sh,
          scaleX,
          scaleY,
          offsetX,
          offsetY,
          stageWidth: 0,
          stageHeight: 0,
          outWidth: 0,
          outHeight: 0,
          outputResized: false,
          dx: 0,
          dy: 0,
          padLeft: 0,
          padTop: 0,
          padRight: 0,
          padBottom: 0,
          cropLeft: 0,
          cropTop: 0,
          cropRight: 0,
          cropBottom: 0,
          valid: false,
          errorCode: 'invalid_scale',
        };
      }
      outWidth = Math.max(1, Math.round(sw * (pct / 100)));
      outHeight = Math.max(1, Math.round(sh * (pct / 100)));
    } else {
      const rw = toFiniteInt(settings.resizeWidth);
      const rh = toFiniteInt(settings.resizeHeight);
      if (rw < 1 || rh < 1) {
        return {
          srcWidth: sw,
          srcHeight: sh,
          drawWidth: sw,
          drawHeight: sh,
          scaleX,
          scaleY,
          offsetX,
          offsetY,
          stageWidth: Math.max(0, rw),
          stageHeight: Math.max(0, rh),
          outWidth: Math.max(0, rw),
          outHeight: Math.max(0, rh),
          outputResized: false,
          dx: 0,
          dy: 0,
          padLeft: 0,
          padTop: 0,
          padRight: 0,
          padBottom: 0,
          cropLeft: 0,
          cropTop: 0,
          cropRight: 0,
          cropBottom: 0,
          valid: false,
          errorCode: 'invalid_dimensions',
        };
      }
      if (settings.resizeAspectLocked) {
        const fitFactor = Math.min(rw / sw, rh / sh);
        outWidth = Math.max(1, Math.round(sw * fitFactor));
        outHeight = Math.max(1, Math.round(sh * fitFactor));
      } else {
        outWidth = rw;
        outHeight = rh;
      }
    }

    drawWidth = Math.max(1, Math.round(outWidth * (scaleX / 100)));
    drawHeight = Math.max(1, Math.round(outHeight * (scaleY / 100)));
    const factor = ANCHOR_FACTORS[settings.anchor] ?? ANCHOR_FACTORS.mc;
    dx = Math.round((outWidth - drawWidth) * factor.x);
    dy = Math.round((outHeight - drawHeight) * factor.y);
  } else if (settings.mode === 'fixed') {
    outWidth = toFiniteInt(settings.targetWidth);
    outHeight = toFiniteInt(settings.targetHeight);

    if (outWidth < 1 || outHeight < 1) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        drawWidth,
        drawHeight,
        scaleX,
        scaleY,
        offsetX,
        offsetY,
        stageWidth: Math.max(0, outWidth),
        stageHeight: Math.max(0, outHeight),
        outWidth: Math.max(0, outWidth),
        outHeight: Math.max(0, outHeight),
        outputResized: false,
        dx: 0,
        dy: 0,
        padLeft: 0,
        padTop: 0,
        padRight: 0,
        padBottom: 0,
        cropLeft: 0,
        cropTop: 0,
        cropRight: 0,
        cropBottom: 0,
        valid: false,
        errorCode: 'invalid_dimensions',
      };
    }

    const factor = ANCHOR_FACTORS[settings.anchor] ?? ANCHOR_FACTORS.mc;
    dx = Math.round((outWidth - drawWidth) * factor.x);
    dy = Math.round((outHeight - drawHeight) * factor.y);
  } else if (settings.mode === 'ratio') {
    const rw = settings.ratioWidth;
    const rh = settings.ratioHeight;
    if (!Number.isFinite(rw) || !Number.isFinite(rh) || rw <= 0 || rh <= 0) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        drawWidth,
        drawHeight,
        scaleX,
        scaleY,
        offsetX,
        offsetY,
        stageWidth: 0,
        stageHeight: 0,
        outWidth: 0,
        outHeight: 0,
        outputResized: false,
        dx: 0,
        dy: 0,
        padLeft: 0,
        padTop: 0,
        padRight: 0,
        padBottom: 0,
        cropLeft: 0,
        cropTop: 0,
        cropRight: 0,
        cropBottom: 0,
        valid: false,
        errorCode: 'invalid_dimensions',
      };
    }

    const targetRatio = rw / rh;
    const sourceRatio = sw / sh;
    let baseW = sw;
    let baseH = sh;

    if (settings.ratioFit === 'expand') {
      if (sourceRatio < targetRatio) {
        baseH = sh;
        baseW = Math.round(sh * targetRatio);
      } else {
        baseW = sw;
        baseH = Math.round(sw / targetRatio);
      }
    } else {
      // Crop inward to match target ratio with zero added padding
      if (sourceRatio > targetRatio) {
        baseH = sh;
        baseW = Math.round(sh * targetRatio);
      } else {
        baseW = sw;
        baseH = Math.round(sw / targetRatio);
      }
    }

    const adjust = toFiniteInt(settings.ratioAdjust ?? 0);
    outWidth = baseW + adjust;
    outHeight = Math.round(outWidth / targetRatio);

    if (outWidth < 1 || outHeight < 1) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        drawWidth,
        drawHeight,
        scaleX,
        scaleY,
        offsetX,
        offsetY,
        stageWidth: outWidth,
        stageHeight: outHeight,
        outWidth,
        outHeight,
        outputResized: false,
        dx: 0,
        dy: 0,
        padLeft: 0,
        padTop: 0,
        padRight: 0,
        padBottom: 0,
        cropLeft: 0,
        cropTop: 0,
        cropRight: 0,
        cropBottom: 0,
        valid: false,
        errorCode: 'crop_exceeds_image',
      };
    }

    const factor = ANCHOR_FACTORS[settings.anchor] ?? ANCHOR_FACTORS.mc;
    dx = Math.round((outWidth - drawWidth) * factor.x);
    dy = Math.round((outHeight - drawHeight) * factor.y);
  } else {
    const left = toFiniteInt(settings.margins.left);
    const right = toFiniteInt(settings.margins.right);
    const top = toFiniteInt(settings.margins.top);
    const bottom = toFiniteInt(settings.margins.bottom);

    outWidth = sw + left + right;
    outHeight = sh + top + bottom;
    // Preserve exact left/top at 100%, scale around the unscaled content center
    dx = left + Math.round((sw - drawWidth) / 2);
    dy = top + Math.round((sh - drawHeight) / 2);

    if (outWidth < 1 || outHeight < 1) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        drawWidth,
        drawHeight,
        scaleX,
        scaleY,
        offsetX,
        offsetY,
        stageWidth: outWidth,
        stageHeight: outHeight,
        outWidth,
        outHeight,
        outputResized: false,
        dx,
        dy,
        padLeft: Math.max(0, dx),
        padTop: Math.max(0, dy),
        padRight: Math.max(0, outWidth - (dx + drawWidth)),
        padBottom: Math.max(0, outHeight - (dy + drawHeight)),
        cropLeft: Math.max(0, -dx),
        cropTop: Math.max(0, -dy),
        cropRight: Math.max(0, dx + drawWidth - outWidth),
        cropBottom: Math.max(0, dy + drawHeight - outHeight),
        valid: false,
        errorCode: 'crop_exceeds_image',
      };
    }
  }

  const stageWidth = outWidth;
  const stageHeight = outHeight;

  if (stageWidth > MAX_CANVAS_SIDE || stageHeight > MAX_CANVAS_SIDE) {
    return {
      srcWidth: sw,
      srcHeight: sh,
      drawWidth,
      drawHeight,
      scaleX,
      scaleY,
      offsetX,
      offsetY,
      stageWidth,
      stageHeight,
      outWidth: stageWidth,
      outHeight: stageHeight,
      outputResized: false,
      dx,
      dy,
      padLeft: Math.max(0, dx),
      padTop: Math.max(0, dy),
      padRight: Math.max(0, stageWidth - (dx + drawWidth)),
      padBottom: Math.max(0, stageHeight - (dy + drawHeight)),
      cropLeft: Math.max(0, -dx),
      cropTop: Math.max(0, -dy),
      cropRight: Math.max(0, dx + drawWidth - stageWidth),
      cropBottom: Math.max(0, dy + drawHeight - stageHeight),
      valid: false,
      errorCode: 'exceeds_max_size',
    };
  }

  const cleanDx = (dx + offsetX) || 0;
  const cleanDy = (dy + offsetY) || 0;

  const padLeft = Math.max(0, cleanDx);
  const padTop = Math.max(0, cleanDy);
  const padRight = Math.max(0, stageWidth - (cleanDx + drawWidth));
  const padBottom = Math.max(0, stageHeight - (cleanDy + drawHeight));

  const cropLeft = Math.max(0, -cleanDx);
  const cropTop = Math.max(0, -cleanDy);
  const cropRight = Math.max(0, cleanDx + drawWidth - stageWidth);
  const cropBottom = Math.max(0, cleanDy + drawHeight - stageHeight);

  let finalWidth = stageWidth;
  let finalHeight = stageHeight;

  // Stage 2: Optional output resize applied AFTER Fixed/Relative/Ratio framing
  // so added padding/ratio space is preserved proportionally.
  if (settings.mode !== 'resize' && settings.outputResizeEnabled) {
    if (settings.outputResizeUnit === 'percent') {
      const pct = settings.outputResizePercent;
      if (!Number.isFinite(pct) || pct < MIN_CONTENT_SCALE || pct > MAX_CONTENT_SCALE) {
        return {
          srcWidth: sw,
          srcHeight: sh,
          drawWidth,
          drawHeight,
          scaleX,
          scaleY,
          offsetX,
          offsetY,
          stageWidth,
          stageHeight,
          outWidth: 0,
          outHeight: 0,
          outputResized: false,
          dx: cleanDx,
          dy: cleanDy,
          padLeft,
          padTop,
          padRight,
          padBottom,
          cropLeft,
          cropTop,
          cropRight,
          cropBottom,
          valid: false,
          errorCode: 'invalid_scale',
        };
      }
      finalWidth = Math.max(1, Math.round(stageWidth * (pct / 100)));
      finalHeight = Math.max(1, Math.round(stageHeight * (pct / 100)));
    } else {
      const rw = toFiniteInt(settings.outputResizeWidth);
      const rh = toFiniteInt(settings.outputResizeHeight);
      if (rw < 1 || rh < 1) {
        return {
          srcWidth: sw,
          srcHeight: sh,
          drawWidth,
          drawHeight,
          scaleX,
          scaleY,
          offsetX,
          offsetY,
          stageWidth,
          stageHeight,
          outWidth: Math.max(0, rw),
          outHeight: Math.max(0, rh),
          outputResized: false,
          dx: cleanDx,
          dy: cleanDy,
          padLeft,
          padTop,
          padRight,
          padBottom,
          cropLeft,
          cropTop,
          cropRight,
          cropBottom,
          valid: false,
          errorCode: 'invalid_dimensions',
        };
      }
      if (settings.outputResizeAspectLocked) {
        const fitFactor = Math.min(rw / stageWidth, rh / stageHeight);
        finalWidth = Math.max(1, Math.round(stageWidth * fitFactor));
        finalHeight = Math.max(1, Math.round(stageHeight * fitFactor));
      } else {
        finalWidth = rw;
        finalHeight = rh;
      }
    }

    if (finalWidth > MAX_CANVAS_SIDE || finalHeight > MAX_CANVAS_SIDE) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        drawWidth,
        drawHeight,
        scaleX,
        scaleY,
        offsetX,
        offsetY,
        stageWidth,
        stageHeight,
        outWidth: finalWidth,
        outHeight: finalHeight,
        outputResized: true,
        dx: cleanDx,
        dy: cleanDy,
        padLeft,
        padTop,
        padRight,
        padBottom,
        cropLeft,
        cropTop,
        cropRight,
        cropBottom,
        valid: false,
        errorCode: 'exceeds_max_size',
      };
    }
  }

  return {
    srcWidth: sw,
    srcHeight: sh,
    drawWidth,
    drawHeight,
    scaleX,
    scaleY,
    offsetX,
    offsetY,
    stageWidth,
    stageHeight,
    outWidth: finalWidth,
    outHeight: finalHeight,
    outputResized: finalWidth !== stageWidth || finalHeight !== stageHeight,
    dx: cleanDx,
    dy: cleanDy,
    padLeft,
    padTop,
    padRight,
    padBottom,
    cropLeft,
    cropTop,
    cropRight,
    cropBottom,
    valid: true,
    errorCode: null,
  };
}

/**
 * Computes the proportional content scale (%) that fits the image (or its tight
 * non-transparent opaque bounds) inside the output canvas without clipping.
 * `fillRatio` defaults to 0.96 so scaled subjects almost touch the border.
 */
export function computeFitScalePercent(
  srcWidth: number,
  srcHeight: number,
  outWidth: number,
  outHeight: number,
  anchor: AnchorPosition,
  opaqueBounds?: OpaqueBounds | null,
  fillRatio = 0.96
): number {
  const sw = Math.max(1, toFiniteInt(srcWidth));
  const sh = Math.max(1, toFiniteInt(srcHeight));
  const ow = Math.max(1, toFiniteInt(outWidth));
  const oh = Math.max(1, toFiniteInt(outHeight));
  const ratio = Math.max(0.1, Math.min(1, fillRatio));

  const hasValidBounds =
    opaqueBounds &&
    opaqueBounds.maxX > opaqueBounds.minX &&
    opaqueBounds.maxY > opaqueBounds.minY;

  if (!hasValidBounds) {
    const raw = Math.min(ow / sw, oh / sh) * ratio * 100;
    return Math.max(MIN_CONTENT_SCALE, Math.min(MAX_CONTENT_SCALE, Math.floor(raw + 1e-9)));
  }

  const { minX, minY, maxX, maxY } = opaqueBounds;
  const factor = ANCHOR_FACTORS[anchor] ?? ANCHOR_FACTORS.mc;

  // Solve non-clipping scale around anchor (fx, fy) inside padded border box
  const marginX = (ow * (1 - ratio)) / 2;
  const marginY = (oh * (1 - ratio)) / 2;
  let maxScale = Number.POSITIVE_INFINITY;

  // Left edge: (ow - sw * s) * fx + minX * s >= marginX
  const cLeft = minX - sw * factor.x;
  const availLeft = ow * factor.x - marginX;
  if (cLeft < 0 && availLeft > 0) {
    maxScale = Math.min(maxScale, availLeft / -cLeft);
  }

  // Right edge: (ow - sw * s) * fx + maxX * s <= ow - marginX
  const cRight = maxX - sw * factor.x;
  const availRight = ow * (1 - factor.x) - marginX;
  if (cRight > 0 && availRight > 0) {
    maxScale = Math.min(maxScale, availRight / cRight);
  }

  // Top edge: (oh - sh * s) * fy + minY * s >= marginY
  const cTop = minY - sh * factor.y;
  const availTop = oh * factor.y - marginY;
  if (cTop < 0 && availTop > 0) {
    maxScale = Math.min(maxScale, availTop / -cTop);
  }

  // Bottom edge: (oh - sh * s) * fy + maxY * s <= oh - marginY
  const cBottom = maxY - sh * factor.y;
  const availBottom = oh * (1 - factor.y) - marginY;
  if (cBottom > 0 && availBottom > 0) {
    maxScale = Math.min(maxScale, availBottom / cBottom);
  }

  if (!Number.isFinite(maxScale) || maxScale <= 0) {
    const fallback = Math.min(ow / sw, oh / sh) * ratio * 100;
    return Math.max(MIN_CONTENT_SCALE, Math.min(MAX_CONTENT_SCALE, Math.floor(fallback + 1e-9)));
  }

  return Math.max(MIN_CONTENT_SCALE, Math.min(MAX_CONTENT_SCALE, Math.floor(maxScale * 100 + 1e-9)));
}

export function resolveOutputMime(
  sourceMime: SupportedImageMime,
  outputFormat: OutputFormat
): SupportedImageMime {
  if (outputFormat === 'png') return 'image/png';
  if (outputFormat === 'webp') return 'image/webp';
  if (outputFormat === 'jpeg') return 'image/jpeg';
  return sourceMime;
}

export function formatMimeLabel(mime: SupportedImageMime): 'PNG' | 'WEBP' | 'JPG' {
  if (mime === 'image/webp') return 'WEBP';
  if (mime === 'image/jpeg') return 'JPG';
  return 'PNG';
}

export function sanitizeFilenameSegment(value: string): string {
  return value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_');
}

export function buildOutputFilename(
  originalName: string,
  sourceMime: SupportedImageMime,
  outputFormat: OutputFormat,
  suffix: string
): string {
  const mime = resolveOutputMime(sourceMime, outputFormat);
  const ext = mime === 'image/webp' ? '.webp' : mime === 'image/jpeg' ? '.jpg' : '.png';
  const lastDot = originalName.lastIndexOf('.');
  const base = lastDot > 0 ? originalName.slice(0, lastDot) : originalName;
  const cleanSuffix = sanitizeFilenameSegment(suffix);
  const cleanBase = sanitizeFilenameSegment(base) || 'image';
  return `${cleanBase}${cleanSuffix}${ext}`;
}

export function isSupportedImageFile(file: { name: string; type?: string }): SupportedImageMime | null {
  const type = (file.type || '').toLowerCase();
  if (type === 'image/png') return 'image/png';
  if (type === 'image/webp') return 'image/webp';
  if (type === 'image/jpeg' || type === 'image/jpg') return 'image/jpeg';
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.webp')) return 'image/webp';
  if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) return 'image/jpeg';
  return null;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 0 : 2)} MB`;
}

export function formatDelta(value: number): string {
  if (value === 0) return '0';
  return value > 0 ? `+${value}` : `${value}`;
}

export function normalizeHexColor(input: string, fallback = '#FFFFFF'): string {
  const trimmed = input.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}
