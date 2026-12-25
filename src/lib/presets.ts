import type { CanvasSettings, UserPreset } from '../types';
import { DEFAULT_SETTINGS } from './canvasMath';

export function cloneSettings(settings: CanvasSettings): CanvasSettings {
  return {
    ...settings,
    margins: { ...settings.margins },
  };
}

export function sanitizeSettings(raw: unknown): CanvasSettings {
  if (!raw || typeof raw !== 'object') {
    return cloneSettings(DEFAULT_SETTINGS);
  }
  const parsed = raw as Partial<CanvasSettings>;
  const mode =
    parsed.mode === 'relative'
      ? 'relative'
      : parsed.mode === 'ratio'
        ? 'ratio'
        : parsed.mode === 'resize'
          ? 'resize'
          : 'fixed';

  return {
    ...DEFAULT_SETTINGS,
    ...parsed,
    mode,
    margins: {
      ...DEFAULT_SETTINGS.margins,
      ...(parsed.margins ?? {}),
    },
    ratioWidth:
      typeof parsed.ratioWidth === 'number' && parsed.ratioWidth > 0
        ? parsed.ratioWidth
        : DEFAULT_SETTINGS.ratioWidth,
    ratioHeight:
      typeof parsed.ratioHeight === 'number' && parsed.ratioHeight > 0
        ? parsed.ratioHeight
        : DEFAULT_SETTINGS.ratioHeight,
    ratioFit: parsed.ratioFit === 'crop' ? 'crop' : 'expand',
    ratioAdjust: typeof parsed.ratioAdjust === 'number' ? parsed.ratioAdjust : 0,
    fixedAspectLocked: Boolean(parsed.fixedAspectLocked),
    contentScaleX:
      typeof parsed.contentScaleX === 'number' &&
      Number.isFinite(parsed.contentScaleX) &&
      parsed.contentScaleX > 0
        ? parsed.contentScaleX
        : DEFAULT_SETTINGS.contentScaleX,
    contentScaleY:
      typeof parsed.contentScaleY === 'number' &&
      Number.isFinite(parsed.contentScaleY) &&
      parsed.contentScaleY > 0
        ? parsed.contentScaleY
        : DEFAULT_SETTINGS.contentScaleY,
    contentScaleLocked:
      typeof parsed.contentScaleLocked === 'boolean'
        ? parsed.contentScaleLocked
        : DEFAULT_SETTINGS.contentScaleLocked,
    contentOffsetX:
      typeof parsed.contentOffsetX === 'number' && Number.isFinite(parsed.contentOffsetX)
        ? Math.round(parsed.contentOffsetX)
        : 0,
    contentOffsetY:
      typeof parsed.contentOffsetY === 'number' && Number.isFinite(parsed.contentOffsetY)
        ? Math.round(parsed.contentOffsetY)
        : 0,
    resizeUnit: parsed.resizeUnit === 'pixels' ? 'pixels' : 'percent',
    resizePercent:
      typeof parsed.resizePercent === 'number' &&
      Number.isFinite(parsed.resizePercent) &&
      parsed.resizePercent > 0
        ? parsed.resizePercent
        : DEFAULT_SETTINGS.resizePercent,
    resizeWidth:
      typeof parsed.resizeWidth === 'number' &&
      Number.isFinite(parsed.resizeWidth) &&
      parsed.resizeWidth > 0
        ? Math.round(parsed.resizeWidth)
        : DEFAULT_SETTINGS.resizeWidth,
    resizeHeight:
      typeof parsed.resizeHeight === 'number' &&
      Number.isFinite(parsed.resizeHeight) &&
      parsed.resizeHeight > 0
        ? Math.round(parsed.resizeHeight)
        : DEFAULT_SETTINGS.resizeHeight,
    resizeAspectLocked:
      typeof parsed.resizeAspectLocked === 'boolean'
        ? parsed.resizeAspectLocked
        : DEFAULT_SETTINGS.resizeAspectLocked,
    outputResizeEnabled: Boolean(parsed.outputResizeEnabled),
    outputResizeUnit: parsed.outputResizeUnit === 'pixels' ? 'pixels' : 'percent',
    outputResizePercent:
      typeof parsed.outputResizePercent === 'number' &&
      Number.isFinite(parsed.outputResizePercent) &&
      parsed.outputResizePercent > 0
        ? parsed.outputResizePercent
        : DEFAULT_SETTINGS.outputResizePercent,
    outputResizeWidth:
      typeof parsed.outputResizeWidth === 'number' &&
      Number.isFinite(parsed.outputResizeWidth) &&
      parsed.outputResizeWidth > 0
        ? Math.round(parsed.outputResizeWidth)
        : DEFAULT_SETTINGS.outputResizeWidth,
    outputResizeHeight:
      typeof parsed.outputResizeHeight === 'number' &&
      Number.isFinite(parsed.outputResizeHeight) &&
      parsed.outputResizeHeight > 0
        ? Math.round(parsed.outputResizeHeight)
        : DEFAULT_SETTINGS.outputResizeHeight,
    outputResizeAspectLocked:
      typeof parsed.outputResizeAspectLocked === 'boolean'
        ? parsed.outputResizeAspectLocked
        : DEFAULT_SETTINGS.outputResizeAspectLocked,
  };
}

export function parseUserPresets(raw: string | null): UserPreset[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: UserPreset[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Partial<UserPreset>;
      const name = typeof item.name === 'string' ? item.name.trim() : '';
      const id = typeof item.id === 'string' ? item.id.trim() : '';
      if (!name || !id) continue;
      result.push({
        id,
        name: name.slice(0, 60),
        settings: sanitizeSettings(item.settings),
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
      });
    }
    return result;
  } catch {
    return [];
  }
}

export function upsertUserPreset(
  presets: UserPreset[],
  rawName: string,
  settings: CanvasSettings,
  now = Date.now()
): { presets: UserPreset[]; saved: UserPreset; updated: boolean } | null {
  const name = rawName.trim().slice(0, 60);
  if (!name) return null;

  const lower = name.toLowerCase();
  const existingIdx = presets.findIndex((p) => p.name.toLowerCase() === lower);
  const cloned = cloneSettings(settings);

  if (existingIdx >= 0) {
    const updatedPreset: UserPreset = {
      ...presets[existingIdx],
      name,
      settings: cloned,
      createdAt: now,
    };
    const next = [...presets];
    next[existingIdx] = updatedPreset;
    return { presets: next, saved: updatedPreset, updated: true };
  }

  const created: UserPreset = {
    id: `preset-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    settings: cloned,
    createdAt: now,
  };
  return { presets: [created, ...presets], saved: created, updated: false };
}

export function deleteUserPreset(presets: UserPreset[], id: string): UserPreset[] {
  return presets.filter((p) => p.id !== id);
}

export function settingsEqualForPreset(a: CanvasSettings, b: CanvasSettings): boolean {
  return (
    a.mode === b.mode &&
    a.targetWidth === b.targetWidth &&
    a.targetHeight === b.targetHeight &&
    a.anchor === b.anchor &&
    a.fixedAspectLocked === b.fixedAspectLocked &&
    a.margins.top === b.margins.top &&
    a.margins.right === b.margins.right &&
    a.margins.bottom === b.margins.bottom &&
    a.margins.left === b.margins.left &&
    a.ratioWidth === b.ratioWidth &&
    a.ratioHeight === b.ratioHeight &&
    a.ratioFit === b.ratioFit &&
    a.ratioAdjust === b.ratioAdjust &&
    a.resizeUnit === b.resizeUnit &&
    a.resizePercent === b.resizePercent &&
    a.resizeWidth === b.resizeWidth &&
    a.resizeHeight === b.resizeHeight &&
    a.resizeAspectLocked === b.resizeAspectLocked &&
    a.outputResizeEnabled === b.outputResizeEnabled &&
    a.outputResizeUnit === b.outputResizeUnit &&
    a.outputResizePercent === b.outputResizePercent &&
    a.outputResizeWidth === b.outputResizeWidth &&
    a.outputResizeHeight === b.outputResizeHeight &&
    a.outputResizeAspectLocked === b.outputResizeAspectLocked &&
    a.contentScaleX === b.contentScaleX &&
    a.contentScaleY === b.contentScaleY &&
    a.contentScaleLocked === b.contentScaleLocked &&
    a.contentOffsetX === b.contentOffsetX &&
    a.contentOffsetY === b.contentOffsetY &&
    a.backgroundType === b.backgroundType &&
    a.backgroundColor === b.backgroundColor &&
    a.outputFormat === b.outputFormat &&
    Math.abs(a.webpQuality - b.webpQuality) < 0.001 &&
    a.filenameSuffix === b.filenameSuffix &&
    a.downloadMode === b.downloadMode
  );
}

export function formatPresetSummary(s: CanvasSettings): string {
  const parts: string[] = [];

  if (s.mode === 'fixed') {
    parts.push(`${s.targetWidth}×${s.targetHeight}`);
  } else if (s.mode === 'ratio') {
    const adj = s.ratioAdjust ? ` ${s.ratioAdjust > 0 ? '+' : ''}${s.ratioAdjust}` : '';
    parts.push(`${s.ratioWidth}:${s.ratioHeight}${adj}`);
  } else if (s.mode === 'relative') {
    const { top, right, bottom, left } = s.margins;
    if (top === right && right === bottom && bottom === left) {
      parts.push(`Margin ${top >= 0 ? '+' : ''}${top}`);
    } else {
      parts.push(`Margin ${top}/${right}/${bottom}/${left}`);
    }
  } else {
    if (s.resizeUnit === 'percent') {
      parts.push(`Resize ${s.resizePercent}%`);
    } else {
      parts.push(`Resize ${s.resizeWidth}×${s.resizeHeight}`);
    }
  }

  if (s.mode !== 'resize' && s.outputResizeEnabled) {
    if (s.outputResizeUnit === 'percent') {
      parts.push(`→ ${s.outputResizePercent}%`);
    } else {
      parts.push(`→ ${s.outputResizeWidth}×${s.outputResizeHeight}`);
    }
  }

  if (s.contentScaleX !== 100 || (!s.contentScaleLocked && s.contentScaleY !== 100)) {
    parts.push(
      s.contentScaleLocked || s.contentScaleX === s.contentScaleY
        ? `Scale ${s.contentScaleX}%`
        : `Scale ${s.contentScaleX}%×${s.contentScaleY}%`
    );
  }

  if (s.outputFormat !== 'original') {
    parts.push(s.outputFormat.toUpperCase());
  }

  return parts.join(' · ');
}
