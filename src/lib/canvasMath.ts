import type {
  AnchorPosition,
  CanvasSettings,
  CanvasTransform,
  OutputFormat,
  RatioPreset,
  SizePreset,
} from '../types';

export const MAX_CANVAS_SIDE = 16384;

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
 * Computes exact 1:1 pixel canvas placement for both Fixed Target Size
 * and Relative Margin (expand with positive values, crop with negative values).
 */
export function computeCanvasTransform(
  srcWidth: number,
  srcHeight: number,
  settings: CanvasSettings
): CanvasTransform {
  const sw = Math.max(1, toFiniteInt(srcWidth));
  const sh = Math.max(1, toFiniteInt(srcHeight));

  let outWidth = sw;
  let outHeight = sh;
  let dx = 0;
  let dy = 0;

  if (settings.mode === 'fixed') {
    outWidth = toFiniteInt(settings.targetWidth);
    outHeight = toFiniteInt(settings.targetHeight);

    if (outWidth < 1 || outHeight < 1) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        outWidth: Math.max(0, outWidth),
        outHeight: Math.max(0, outHeight),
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
    dx = Math.round((outWidth - sw) * factor.x);
    dy = Math.round((outHeight - sh) * factor.y);
  } else if (settings.mode === 'ratio') {
    const rw = settings.ratioWidth;
    const rh = settings.ratioHeight;
    if (!Number.isFinite(rw) || !Number.isFinite(rh) || rw <= 0 || rh <= 0) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        outWidth: 0,
        outHeight: 0,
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
        outWidth,
        outHeight,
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
    dx = Math.round((outWidth - sw) * factor.x);
    dy = Math.round((outHeight - sh) * factor.y);
  } else {
    const left = toFiniteInt(settings.margins.left);
    const right = toFiniteInt(settings.margins.right);
    const top = toFiniteInt(settings.margins.top);
    const bottom = toFiniteInt(settings.margins.bottom);

    outWidth = sw + left + right;
    outHeight = sh + top + bottom;
    dx = left;
    dy = top;

    if (outWidth < 1 || outHeight < 1) {
      return {
        srcWidth: sw,
        srcHeight: sh,
        outWidth,
        outHeight,
        dx,
        dy,
        padLeft: Math.max(0, left),
        padTop: Math.max(0, top),
        padRight: Math.max(0, right),
        padBottom: Math.max(0, bottom),
        cropLeft: Math.max(0, -left),
        cropTop: Math.max(0, -top),
        cropRight: Math.max(0, -right),
        cropBottom: Math.max(0, -bottom),
        valid: false,
        errorCode: 'crop_exceeds_image',
      };
    }
  }

  if (outWidth > MAX_CANVAS_SIDE || outHeight > MAX_CANVAS_SIDE) {
    return {
      srcWidth: sw,
      srcHeight: sh,
      outWidth,
      outHeight,
      dx,
      dy,
      padLeft: Math.max(0, dx),
      padTop: Math.max(0, dy),
      padRight: Math.max(0, outWidth - (dx + sw)),
      padBottom: Math.max(0, outHeight - (dy + sh)),
      cropLeft: Math.max(0, -dx),
      cropTop: Math.max(0, -dy),
      cropRight: Math.max(0, dx + sw - outWidth),
      cropBottom: Math.max(0, dy + sh - outHeight),
      valid: false,
      errorCode: 'exceeds_max_size',
    };
  }

  const cleanDx = dx || 0;
  const cleanDy = dy || 0;

  const padLeft = Math.max(0, cleanDx);
  const padTop = Math.max(0, cleanDy);
  const padRight = Math.max(0, outWidth - (cleanDx + sw));
  const padBottom = Math.max(0, outHeight - (cleanDy + sh));

  const cropLeft = Math.max(0, -cleanDx);
  const cropTop = Math.max(0, -cleanDy);
  const cropRight = Math.max(0, cleanDx + sw - outWidth);
  const cropBottom = Math.max(0, cleanDy + sh - outHeight);

  return {
    srcWidth: sw,
    srcHeight: sh,
    outWidth,
    outHeight,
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

export function resolveOutputMime(
  sourceMime: 'image/png' | 'image/webp',
  outputFormat: OutputFormat
): 'image/png' | 'image/webp' {
  if (outputFormat === 'png') return 'image/png';
  if (outputFormat === 'webp') return 'image/webp';
  return sourceMime;
}

export function sanitizeFilenameSegment(value: string): string {
  return value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_');
}

export function buildOutputFilename(
  originalName: string,
  sourceMime: 'image/png' | 'image/webp',
  outputFormat: OutputFormat,
  suffix: string
): string {
  const mime = resolveOutputMime(sourceMime, outputFormat);
  const ext = mime === 'image/webp' ? '.webp' : '.png';
  const lastDot = originalName.lastIndexOf('.');
  const base = lastDot > 0 ? originalName.slice(0, lastDot) : originalName;
  const cleanSuffix = sanitizeFilenameSegment(suffix);
  const cleanBase = sanitizeFilenameSegment(base) || 'image';
  return `${cleanBase}${cleanSuffix}${ext}`;
}

export function isSupportedImageFile(file: { name: string; type?: string }): 'image/png' | 'image/webp' | null {
  const type = (file.type || '').toLowerCase();
  if (type === 'image/png') return 'image/png';
  if (type === 'image/webp') return 'image/webp';
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.webp')) return 'image/webp';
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
