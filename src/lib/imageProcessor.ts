import type {
  BatchItem,
  CanvasSettings,
  CanvasTransform,
  OpaqueBounds,
  SupportedImageMime,
} from '../types';
import {
  buildOutputFilename,
  computeCanvasTransform,
  isSupportedImageFile,
  normalizeHexColor,
  resolveOutputMime,
} from './canvasMath';

let idCounter = 0;

export function createBatchItemId(): string {
  idCounter += 1;
  return `img-${Date.now()}-${idCounter}`;
}

export async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image decode failed'));
    img.src = src;
  });
}

export async function createBatchItemFromFile(file: File): Promise<BatchItem | null> {
  const mimeType = isSupportedImageFile(file);
  if (!mimeType) return null;

  const previewUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(previewUrl);
    return {
      id: createBatchItemId(),
      file,
      name: file.name,
      mimeType,
      size: file.size,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      previewUrl,
      status: 'queued',
      errorMessage: null,
      outputBlob: null,
      outputUrl: null,
      outputName: null,
      outputWidth: null,
      outputHeight: null,
      outputSize: null,
      outputMime: null,
    };
  } catch {
    URL.revokeObjectURL(previewUrl);
    return null;
  }
}

export interface ProcessResult {
  blob: Blob;
  outputName: string;
  outputMime: SupportedImageMime;
  transform: CanvasTransform;
}

export async function processBatchItem(
  item: BatchItem,
  settings: CanvasSettings
): Promise<ProcessResult> {
  const img = await loadImageElement(item.previewUrl);
  const srcWidth = img.naturalWidth || item.width;
  const srcHeight = img.naturalHeight || item.height;
  const transform = computeCanvasTransform(srcWidth, srcHeight, settings);

  if (!transform.valid) {
    throw new Error(transform.errorCode || 'invalid_dimensions');
  }

  const outputMime = resolveOutputMime(item.mimeType, settings.outputFormat);
  const useSolidBg = settings.backgroundType === 'solid' || outputMime === 'image/jpeg';
  const fillHex =
    settings.backgroundType === 'solid'
      ? normalizeHexColor(settings.backgroundColor, '#FFFFFF')
      : '#FFFFFF';

  const composeCanvas = (
    target: HTMLCanvasElement,
    width: number,
    height: number
  ) => {
    target.width = width;
    target.height = height;
    const ctx = target.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }

    if (useSolidBg) {
      ctx.fillStyle = fillHex;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.clearRect(0, 0, width, height);
    }

    // Preserve exact 1:1 pixel copy at 100%; smooth high-quality scaling otherwise
    if (transform.drawWidth === srcWidth && transform.drawHeight === srcHeight) {
      ctx.drawImage(img, transform.dx, transform.dy);
    } else {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, transform.dx, transform.dy, transform.drawWidth, transform.drawHeight);
    }
  };

  const canvas = document.createElement('canvas');
  if (transform.outputResized) {
    // Stage 1: Compose full framed canvas (preserving added padding/ratio & clipping crops)
    const stageCanvas = document.createElement('canvas');
    composeCanvas(stageCanvas, transform.stageWidth, transform.stageHeight);

    // Stage 2: Resize the composed canvas to final dimensions
    canvas.width = transform.outWidth;
    canvas.height = transform.outHeight;
    const finalCtx = canvas.getContext('2d');
    if (!finalCtx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    if (useSolidBg) {
      finalCtx.fillStyle = fillHex;
      finalCtx.fillRect(0, 0, transform.outWidth, transform.outHeight);
    } else {
      finalCtx.clearRect(0, 0, transform.outWidth, transform.outHeight);
    }
    finalCtx.imageSmoothingEnabled = true;
    finalCtx.imageSmoothingQuality = 'high';
    finalCtx.drawImage(stageCanvas, 0, 0, transform.outWidth, transform.outHeight);
  } else {
    composeCanvas(canvas, transform.outWidth, transform.outHeight);
  }

  const quality =
    outputMime === 'image/webp' || outputMime === 'image/jpeg'
      ? Math.max(0.1, Math.min(1, settings.webpQuality))
      : undefined;

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (!result) {
          reject(new Error('Canvas encoding failed'));
          return;
        }
        resolve(result);
      },
      outputMime,
      quality
    );
  });

  const outputName = buildOutputFilename(
    item.name,
    item.mimeType,
    settings.outputFormat,
    settings.filenameSuffix
  );

  return {
    blob,
    outputName,
    outputMime,
    transform,
  };
}

export async function detectOpaqueBounds(src: string): Promise<OpaqueBounds | null> {
  const img = await loadImageElement(src);
  const sw = img.naturalWidth || img.width;
  const sh = img.naturalHeight || img.height;
  if (sw < 1 || sh < 1) return null;

  const maxScanSide = 1024;
  const factor = Math.min(1, maxScanSide / Math.max(sw, sh));
  const cw = Math.max(1, Math.round(sw * factor));
  const ch = Math.max(1, Math.round(sh * factor));

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, 0, 0, cw, ch);

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, cw, ch).data;
  } catch {
    return null;
  }

  let minX = cw;
  let minY = ch;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < ch; y++) {
    const rowOffset = y * cw * 4;
    for (let x = 0; x < cw; x++) {
      if (data[rowOffset + x * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;

  return {
    minX: Math.floor((minX / cw) * sw),
    minY: Math.floor((minY / ch) * sh),
    maxX: Math.min(sw, Math.ceil(((maxX + 1) / cw) * sw)),
    maxY: Math.min(sh, Math.ceil(((maxY + 1) / ch) * sh)),
  };
}

export function triggerDownload(blobOrUrl: Blob | string, filename: string): void {
  const isBlob = typeof blobOrUrl !== 'string';
  const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  if (isBlob) {
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
}

function canvasToFile(
  canvas: HTMLCanvasElement,
  filename: string,
  mimeType: SupportedImageMime
): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Sample generation failed'));
          return;
        }
        resolve(new File([blob], filename, { type: mimeType }));
      },
      mimeType,
      0.94
    );
  });
}

/**
 * Generates deterministic transparent PNG and WEBP demo assets locally
 * via Canvas 2D (works 100% offline with zero network requests).
 */
export async function generateSampleFiles(): Promise<File[]> {
  // Sample 1: Transparent product badge PNG (800 x 600)
  const c1 = document.createElement('canvas');
  c1.width = 800;
  c1.height = 600;
  const x1 = c1.getContext('2d')!;
  x1.clearRect(0, 0, 800, 600);
  const g1 = x1.createLinearGradient(180, 100, 620, 500);
  g1.addColorStop(0, '#2563EB');
  g1.addColorStop(1, '#0EA5E9');
  x1.fillStyle = g1;
  x1.beginPath();
  x1.roundRect(160, 100, 480, 400, 56);
  x1.fill();
  x1.strokeStyle = 'rgba(255,255,255,0.45)';
  x1.lineWidth = 6;
  x1.strokeRect(204, 144, 392, 312);
  x1.fillStyle = '#FFFFFF';
  x1.beginPath();
  x1.arc(400, 275, 76, 0, Math.PI * 2);
  x1.fill();
  x1.fillStyle = '#1D4ED8';
  x1.beginPath();
  x1.moveTo(378, 240);
  x1.lineTo(436, 275);
  x1.lineTo(378, 310);
  x1.closePath();
  x1.fill();
  x1.fillStyle = '#FFFFFF';
  x1.font = '600 28px system-ui, -apple-system, sans-serif';
  x1.textAlign = 'center';
  x1.fillText('ALPHA PNG SAMPLE', 400, 412);

  // Sample 2: Transparent isometric hexagon mark WEBP (720 x 720)
  const c2 = document.createElement('canvas');
  c2.width = 720;
  c2.height = 720;
  const x2 = c2.getContext('2d')!;
  x2.clearRect(0, 0, 720, 720);
  x2.save();
  x2.translate(360, 360);
  const g2 = x2.createLinearGradient(-220, -220, 220, 220);
  g2.addColorStop(0, '#0F172A');
  g2.addColorStop(1, '#334155');
  x2.fillStyle = g2;
  x2.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = Math.cos(angle) * 230;
    const py = Math.sin(angle) * 230;
    if (i === 0) x2.moveTo(px, py);
    else x2.lineTo(px, py);
  }
  x2.closePath();
  x2.fill();
  x2.lineWidth = 10;
  x2.strokeStyle = '#38BDF8';
  x2.stroke();
  x2.fillStyle = '#F8FAFC';
  x2.beginPath();
  x2.moveTo(0, -110);
  x2.lineTo(95, -55);
  x2.lineTo(95, 55);
  x2.lineTo(0, 110);
  x2.lineTo(-95, 55);
  x2.lineTo(-95, -55);
  x2.closePath();
  x2.fill();
  x2.fillStyle = '#0284C7';
  x2.beginPath();
  x2.moveTo(0, 0);
  x2.lineTo(95, -55);
  x2.lineTo(95, 55);
  x2.lineTo(0, 110);
  x2.closePath();
  x2.fill();
  x2.fillStyle = '#0F172A';
  x2.beginPath();
  x2.moveTo(0, 0);
  x2.lineTo(-95, -55);
  x2.lineTo(-95, 55);
  x2.lineTo(0, 110);
  x2.closePath();
  x2.fill();
  x2.restore();

  // Sample 3: Wide transparent sticker banner PNG (1200 x 460)
  const c3 = document.createElement('canvas');
  c3.width = 1200;
  c3.height = 460;
  const x3 = c3.getContext('2d')!;
  x3.clearRect(0, 0, 1200, 460);
  const g3 = x3.createLinearGradient(60, 80, 1140, 380);
  g3.addColorStop(0, '#0D9488');
  g3.addColorStop(1, '#0F766E');
  x3.fillStyle = g3;
  x3.beginPath();
  x3.roundRect(60, 90, 1080, 280, 140);
  x3.fill();
  x3.strokeStyle = 'rgba(255,255,255,0.65)';
  x3.lineWidth = 8;
  x3.stroke();
  x3.fillStyle = '#FFFFFF';
  x3.beginPath();
  x3.arc(210, 230, 68, 0, Math.PI * 2);
  x3.fill();
  x3.strokeStyle = '#0F766E';
  x3.lineWidth = 10;
  x3.strokeRect(182, 202, 56, 56);
  x3.fillStyle = '#FFFFFF';
  x3.font = '700 54px system-ui, -apple-system, sans-serif';
  x3.textAlign = 'left';
  x3.fillText('WIDE TRANSPARENT BANNER', 320, 228);
  x3.fillStyle = 'rgba(255,255,255,0.85)';
  x3.font = '500 28px system-ui, -apple-system, sans-serif';
  x3.fillText('1200 x 460 px  ·  Ideal for crop & pad preview', 320, 278);

  return Promise.all([
    canvasToFile(c1, 'product-badge.png', 'image/png'),
    canvasToFile(c2, 'iso-emblem.webp', 'image/webp'),
    canvasToFile(c3, 'wide-sticker.png', 'image/png'),
  ]);
}
