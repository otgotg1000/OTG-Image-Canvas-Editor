export type ResizeMode = 'fixed' | 'relative' | 'ratio' | 'resize';

export type ResizeUnit = 'percent' | 'pixels';

export type AspectRatioFit = 'expand' | 'crop';

export type AnchorPosition =
  | 'tl'
  | 'tc'
  | 'tr'
  | 'ml'
  | 'mc'
  | 'mr'
  | 'bl'
  | 'bc'
  | 'br';

export type BackgroundType = 'transparent' | 'solid';

export type SupportedImageMime = 'image/png' | 'image/webp' | 'image/jpeg';

export type OutputFormat = 'original' | 'png' | 'webp' | 'jpeg';

export type DownloadMode = 'zip' | 'individual' | 'manual';

export type ThemeMode = 'system' | 'light' | 'dark';

export type Language = 'en' | 'id';

export type PreviewBackdrop = 'checker' | 'light' | 'dark';

export type CompareMode = 'after' | 'before' | 'split';

export type ZoomMode = 'fit' | '100';

export type BatchItemStatus = 'queued' | 'processing' | 'done' | 'error';

export type QueueFilter = 'all' | 'queued' | 'done' | 'error';

export interface RelativeMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
  linked: boolean;
}

export interface CanvasSettings {
  mode: ResizeMode;
  targetWidth: number;
  targetHeight: number;
  anchor: AnchorPosition;
  margins: RelativeMargins;
  ratioWidth: number;
  ratioHeight: number;
  ratioFit: AspectRatioFit;
  ratioAdjust: number; // proportional canvas +/- px applied to width while keeping exact ratio
  fixedAspectLocked: boolean;
  resizeUnit: ResizeUnit;
  resizePercent: number; // percentage (1..1000), default 100
  resizeWidth: number; // target canvas+content width in px
  resizeHeight: number; // target canvas+content height in px
  resizeAspectLocked: boolean;
  outputResizeEnabled: boolean; // optional Stage 2 resize after Fixed/Relative/Ratio framing
  outputResizeUnit: ResizeUnit;
  outputResizePercent: number; // percentage (1..1000), default 100
  outputResizeWidth: number; // final output width in px
  outputResizeHeight: number; // final output height in px
  outputResizeAspectLocked: boolean;
  contentScaleX: number; // percentage (1..1000), default 100
  contentScaleY: number; // percentage (1..1000), default 100
  contentScaleLocked: boolean;
  contentOffsetX: number; // shift content horizontally in px (+ right, - left)
  contentOffsetY: number; // shift content vertically in px (+ down, - up)
  backgroundType: BackgroundType;
  backgroundColor: string;
  outputFormat: OutputFormat;
  webpQuality: number; // 0.1 to 1.0
  filenameSuffix: string;
  downloadMode: DownloadMode;
}

export interface OpaqueBounds {
  minX: number;
  minY: number;
  maxX: number; // exclusive (pixel index + 1)
  maxY: number; // exclusive (pixel index + 1)
}

export interface CanvasTransform {
  srcWidth: number;
  srcHeight: number;
  drawWidth: number;
  drawHeight: number;
  scaleX: number; // effective percentage applied to width
  scaleY: number; // effective percentage applied to height
  offsetX: number; // applied horizontal pixel shift
  offsetY: number; // applied vertical pixel shift
  stageWidth: number; // Stage 1 canvas width (before optional output resize)
  stageHeight: number; // Stage 1 canvas height (before optional output resize)
  outWidth: number; // Final output width
  outHeight: number; // Final output height
  outputResized: boolean; // true when Stage 2 resize changes stageWidth/stageHeight
  dx: number;
  dy: number;
  padLeft: number;
  padTop: number;
  padRight: number;
  padBottom: number;
  cropLeft: number;
  cropTop: number;
  cropRight: number;
  cropBottom: number;
  valid: boolean;
  errorCode: 'invalid_dimensions' | 'invalid_scale' | 'crop_exceeds_image' | 'exceeds_max_size' | null;
}

export interface BatchItem {
  id: string;
  file: File;
  name: string;
  mimeType: SupportedImageMime;
  size: number;
  width: number;
  height: number;
  previewUrl: string;
  status: BatchItemStatus;
  errorMessage: string | null;
  outputBlob: Blob | null;
  outputUrl: string | null;
  outputName: string | null;
  outputWidth: number | null;
  outputHeight: number | null;
  outputSize: number | null;
  outputMime: SupportedImageMime | null;
}

export interface BatchProgressState {
  isProcessing: boolean;
  total: number;
  completed: number;
  succeeded: number;
  failed: number;
  currentName: string;
  lastZipUrl: string | null;
  lastZipName: string | null;
}

export interface SizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export interface RatioPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  description?: string;
}

export interface UserPreset {
  id: string;
  name: string;
  settings: CanvasSettings;
  createdAt: number;
}
