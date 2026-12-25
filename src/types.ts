export type ResizeMode = 'fixed' | 'relative' | 'ratio';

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

export type OutputFormat = 'original' | 'png' | 'webp';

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
  backgroundType: BackgroundType;
  backgroundColor: string;
  outputFormat: OutputFormat;
  webpQuality: number; // 0.1 to 1.0
  filenameSuffix: string;
  downloadMode: DownloadMode;
}

export interface CanvasTransform {
  srcWidth: number;
  srcHeight: number;
  outWidth: number;
  outHeight: number;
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
  errorCode: 'invalid_dimensions' | 'crop_exceeds_image' | 'exceeds_max_size' | null;
}

export interface BatchItem {
  id: string;
  file: File;
  name: string;
  mimeType: 'image/png' | 'image/webp';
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
  outputMime: 'image/png' | 'image/webp' | null;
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
