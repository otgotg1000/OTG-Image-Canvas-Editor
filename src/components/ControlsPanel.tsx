import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  BookmarkPlus,
  Check,
  Download,
  FolderArchive,
  Link2,
  Lock,
  Maximize2,
  Play,
  RotateCcw,
  Square,
  Trash2,
  Unlink2,
  Unlock,
  X,
} from 'lucide-react';
import {
  DEFAULT_PRESETS,
  RATIO_PRESETS,
  RESIZE_PERCENT_PRESETS,
  RESIZE_PIXEL_PRESETS,
  SCALE_PRESETS,
  normalizeHexColor,
} from '../lib/canvasMath';
import type { Translations } from '../lib/i18n';
import { formatPresetSummary, settingsEqualForPreset } from '../lib/presets';
import type {
  AnchorPosition,
  CanvasSettings,
  CanvasTransform,
  DownloadMode,
  OutputFormat,
  UserPreset,
} from '../types';

const ANCHOR_ORDER: AnchorPosition[] = [
  'tl',
  'tc',
  'tr',
  'ml',
  'mc',
  'mr',
  'bl',
  'bc',
  'br',
];

const QUICK_SWATCHES = ['#FFFFFF', '#000000', '#F1F5F9', '#0F172A', '#2563EB'];

interface ControlsPanelProps {
  settings: CanvasSettings;
  onChange: (updater: (prev: CanvasSettings) => CanvasSettings) => void;
  userPresets: UserPreset[];
  onSavePreset: (name: string) => void;
  onApplyPreset: (preset: UserPreset) => void;
  onDeletePreset: (id: string) => void;
  activeTransform: CanvasTransform | null;
  activeItemWidth: number | null;
  activeItemHeight: number | null;
  hasItems: boolean;
  hasDoneItems: boolean;
  isProcessing: boolean;
  onProcess: () => void;
  onCancel: () => void;
  onDownloadZip: () => void;
  onDownloadEach: () => void;
  onFitContent: () => void;
  t: Translations;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  settings,
  onChange,
  userPresets,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  activeTransform,
  activeItemWidth,
  activeItemHeight,
  hasItems,
  hasDoneItems,
  isProcessing,
  onProcess,
  onCancel,
  onDownloadZip,
  onDownloadEach,
  onFitContent,
  t,
}) => {
  const [isAddingPreset, setIsAddingPreset] = useState(false);
  const [presetName, setPresetName] = useState('');
  const presetInputRef = useRef<HTMLInputElement | null>(null);
  const lockedRatioRef = useRef<number>(
    settings.targetHeight > 0 ? settings.targetWidth / settings.targetHeight : 1
  );

  const getResizeAspectRatio = () => {
    if (activeItemWidth && activeItemHeight && activeItemWidth > 0 && activeItemHeight > 0) {
      return activeItemWidth / activeItemHeight;
    }
    return settings.resizeHeight > 0 ? settings.resizeWidth / settings.resizeHeight : 1;
  };

  const getOutputResizeAspectRatio = () => {
    if (activeTransform && activeTransform.stageWidth > 0 && activeTransform.stageHeight > 0) {
      return activeTransform.stageWidth / activeTransform.stageHeight;
    }
    return settings.outputResizeHeight > 0
      ? settings.outputResizeWidth / settings.outputResizeHeight
      : 1;
  };

  const errorText =
    activeTransform && !activeTransform.valid
      ? activeTransform.errorCode === 'invalid_dimensions'
        ? t.errInvalidDimensions
        : activeTransform.errorCode === 'invalid_scale'
          ? t.errInvalidScale
          : activeTransform.errorCode === 'crop_exceeds_image'
            ? t.errCropExceeds
            : t.errExceedsMax
      : null;

  const canProcess = hasItems && !isProcessing && !errorText;

  const handleToggleFixedLock = () => {
    onChange((prev) => {
      const nextLocked = !prev.fixedAspectLocked;
      if (nextLocked && prev.targetWidth > 0 && prev.targetHeight > 0) {
        lockedRatioRef.current = prev.targetWidth / prev.targetHeight;
      }
      return { ...prev, fixedAspectLocked: nextLocked };
    });
  };

  const handleFixedWidthChange = (raw: string) => {
    const nextW = Number(raw);
    onChange((prev) => {
      if (prev.fixedAspectLocked && Number.isFinite(nextW) && nextW > 0) {
        const ratio =
          lockedRatioRef.current > 0
            ? lockedRatioRef.current
            : prev.targetWidth / Math.max(1, prev.targetHeight);
        return {
          ...prev,
          targetWidth: Math.round(nextW),
          targetHeight: Math.max(1, Math.round(nextW / ratio)),
        };
      }
      return { ...prev, targetWidth: nextW };
    });
  };

  const handleFixedHeightChange = (raw: string) => {
    const nextH = Number(raw);
    onChange((prev) => {
      if (prev.fixedAspectLocked && Number.isFinite(nextH) && nextH > 0) {
        const ratio =
          lockedRatioRef.current > 0
            ? lockedRatioRef.current
            : prev.targetWidth / Math.max(1, prev.targetHeight);
        return {
          ...prev,
          targetHeight: Math.round(nextH),
          targetWidth: Math.max(1, Math.round(nextH * ratio)),
        };
      }
      return { ...prev, targetHeight: nextH };
    });
  };

  const handleMarginInput = (
    side: 'top' | 'right' | 'bottom' | 'left',
    rawValue: string
  ) => {
    const num = rawValue === '' || rawValue === '-' ? 0 : Math.round(Number(rawValue) || 0);
    onChange((prev) => {
      if (prev.margins.linked) {
        return {
          ...prev,
          margins: {
            ...prev.margins,
            top: num,
            right: num,
            bottom: num,
            left: num,
          },
        };
      }
      return {
        ...prev,
        margins: {
          ...prev.margins,
          [side]: num,
        },
      };
    });
  };

  const renderAnchorGrid = () => (
    <div className="flex items-start justify-between gap-4 pt-1">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs font-medium text-ink">{t.anchorLabel}</span>
        <span className="text-xs text-muted">{t.anchors[settings.anchor]}</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.anchorLabel}>
        {ANCHOR_ORDER.map((pos) => {
          const active = settings.anchor === pos;
          return (
            <button
              key={pos}
              type="button"
              aria-label={t.anchors[pos]}
              aria-pressed={active}
              title={t.anchors[pos]}
              onClick={() => onChange((p) => ({ ...p, anchor: pos }))}
              className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                active
                  ? 'border-accent bg-accent-soft'
                  : 'border-line bg-canvas hover:border-line-strong hover:bg-subtle'
              }`}
            >
              <span
                className={`rounded-full transition-all duration-150 ${
                  active ? 'h-2 w-2 bg-accent' : 'h-1.5 w-1.5 bg-muted'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );

  const showQuality =
    settings.outputFormat === 'webp' ||
    settings.outputFormat === 'jpeg' ||
    settings.outputFormat === 'original';

  const handleOpenSavePreset = () => {
    setIsAddingPreset(true);
    window.setTimeout(() => presetInputRef.current?.focus(), 0);
  };

  const handleSubmitPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetName.trim();
    if (!trimmed) return;
    onSavePreset(trimmed);
    setPresetName('');
    setIsAddingPreset(false);
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-surface lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:w-[336px] lg:overflow-y-auto lg:border-r lg:border-b-0">
      {/* User Custom Presets Section */}
      <section className="flex flex-col gap-2 border-b border-line px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">{t.userPresetsHeading}</h2>
          {!isAddingPreset ? (
            <button
              type="button"
              data-testid="open-save-preset-btn"
              onClick={handleOpenSavePreset}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-line bg-canvas px-2 text-xs font-medium text-ink hover:border-accent hover:bg-accent-soft/50 hover:text-accent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.saveNewPresetBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              aria-label={t.close}
              onClick={() => {
                setIsAddingPreset(false);
                setPresetName('');
              }}
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-secondary hover:bg-subtle hover:text-ink transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {isAddingPreset && (
          <form onSubmit={handleSubmitPreset} className="flex items-center gap-1.5">
            <input
              ref={presetInputRef}
              type="text"
              data-testid="preset-name-input"
              maxLength={60}
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsAddingPreset(false);
                  setPresetName('');
                }
              }}
              placeholder={t.presetNamePlaceholder}
              className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-canvas px-2.5 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            <button
              type="submit"
              data-testid="save-preset-submit-btn"
              disabled={!presetName.trim()}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-accent px-2.5 text-xs font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.savePresetBtn}</span>
            </button>
          </form>
        )}

        {userPresets.length === 0 ? (
          !isAddingPreset && (
            <p className="text-[11px] text-muted leading-snug">{t.noPresetsHint}</p>
          )
        ) : (
          <div className="flex max-h-40 flex-col gap-1 overflow-y-auto pr-0.5">
            {userPresets.map((preset) => {
              const isActive = settingsEqualForPreset(settings, preset.settings);
              return (
                <div
                  key={preset.id}
                  data-testid="user-preset-item"
                  className={`group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition-colors duration-150 ${
                    isActive
                      ? 'border-accent bg-accent-soft/60'
                      : 'border-line bg-canvas hover:border-line-strong hover:bg-subtle/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="flex min-w-0 flex-1 flex-col text-left focus-visible:outline-none"
                  >
                    <span
                      className={`truncate text-xs font-medium ${
                        isActive ? 'text-accent' : 'text-ink'
                      }`}
                    >
                      {preset.name}
                    </span>
                    <span className="truncate font-mono text-[10px] text-muted tabular-nums">
                      {formatPresetSummary(preset.settings)}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`${t.deletePresetAria}: ${preset.name}`}
                    title={`${t.deletePresetAria}: ${preset.name}`}
                    onClick={() => onDeletePreset(preset.id)}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted hover:bg-danger/10 hover:text-danger transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Canvas Size Section */}
      <section className="flex flex-col gap-2.5 border-b border-line p-4">
        <h2 className="text-sm font-semibold text-ink">{t.canvasSizeHeading}</h2>

        <div
          className="grid grid-cols-4 gap-1 rounded-lg border border-line bg-subtle p-1"
          role="tablist"
          aria-label={t.canvasSizeHeading}
        >
          <button
            type="button"
            role="tab"
            aria-selected={settings.mode === 'fixed'}
            onClick={() => onChange((p) => ({ ...p, mode: 'fixed' }))}
            className={`rounded-md px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              settings.mode === 'fixed'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            {t.modeFixed}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={settings.mode === 'relative'}
            onClick={() => onChange((p) => ({ ...p, mode: 'relative' }))}
            className={`rounded-md px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              settings.mode === 'relative'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            {t.modeRelative}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={settings.mode === 'ratio'}
            onClick={() => onChange((p) => ({ ...p, mode: 'ratio' }))}
            className={`rounded-md px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              settings.mode === 'ratio'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            {t.modeRatio}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={settings.mode === 'resize'}
            onClick={() => onChange((p) => ({ ...p, mode: 'resize' }))}
            className={`rounded-md px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              settings.mode === 'resize'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            {t.modeResize}
          </button>
        </div>

        {settings.mode === 'resize' ? (
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-subtle p-1">
              <button
                type="button"
                aria-pressed={settings.resizeUnit === 'percent'}
                onClick={() => onChange((p) => ({ ...p, resizeUnit: 'percent' }))}
                className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  settings.resizeUnit === 'percent'
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-secondary hover:text-ink'
                }`}
              >
                {t.resizeUnitPercent}
              </button>
              <button
                type="button"
                aria-pressed={settings.resizeUnit === 'pixels'}
                onClick={() =>
                  onChange((p) => {
                    if (p.resizeAspectLocked && activeItemWidth && activeItemHeight) {
                      return {
                        ...p,
                        resizeUnit: 'pixels',
                        resizeWidth: activeItemWidth,
                        resizeHeight: activeItemHeight,
                      };
                    }
                    return { ...p, resizeUnit: 'pixels' };
                  })
                }
                className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  settings.resizeUnit === 'pixels'
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-secondary hover:text-ink'
                }`}
              >
                {t.resizeUnitPixels}
              </button>
            </div>

            {settings.resizeUnit === 'percent' ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    aria-label={t.resizePercentLabel}
                    min={10}
                    max={300}
                    step={1}
                    value={Math.max(10, Math.min(300, Math.round(settings.resizePercent || 100)))}
                    onChange={(e) =>
                      onChange((p) => ({ ...p, resizePercent: Number(e.target.value) }))
                    }
                    className="flex-1 accent-accent"
                  />
                  <div className="relative w-24 shrink-0">
                    <input
                      id="resize-percent"
                      type="number"
                      aria-label={t.resizePercentLabel}
                      min={1}
                      max={1000}
                      step={1}
                      value={settings.resizePercent}
                      onChange={(e) =>
                        onChange((p) => ({
                          ...p,
                          resizePercent: e.target.value === '' ? 0 : Number(e.target.value),
                        }))
                      }
                      className="h-8 w-full rounded-lg border border-line bg-canvas pl-2 pr-6 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                      %
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-6 gap-1">
                  {RESIZE_PERCENT_PRESETS.map((pct) => {
                    const isActive = settings.resizePercent === pct;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => onChange((p) => ({ ...p, resizePercent: pct }))}
                        className={`rounded-md border px-0.5 py-1 text-center font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150 ${
                          isActive
                            ? 'border-accent bg-accent-soft text-accent font-medium'
                            : 'border-line bg-canvas text-secondary hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="resize-width" className="text-xs text-muted">
                      {t.widthLabel}
                    </label>
                    <input
                      id="resize-width"
                      type="number"
                      min={1}
                      max={16384}
                      value={settings.resizeWidth}
                      onChange={(e) => {
                        const nextW = Number(e.target.value);
                        onChange((p) => {
                          if (p.resizeAspectLocked && Number.isFinite(nextW) && nextW > 0) {
                            const r = getResizeAspectRatio();
                            return {
                              ...p,
                              resizeWidth: Math.round(nextW),
                              resizeHeight: Math.max(1, Math.round(nextW / r)),
                            };
                          }
                          return { ...p, resizeWidth: nextW };
                        });
                      }}
                      className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                  </div>
                  <button
                    type="button"
                    aria-label={t.swapDimensions}
                    title={t.swapDimensions}
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        resizeWidth: p.resizeHeight,
                        resizeHeight: p.resizeWidth,
                      }))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-secondary hover:bg-subtle hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="resize-height" className="text-xs text-muted">
                      {t.heightLabel}
                    </label>
                    <input
                      id="resize-height"
                      type="number"
                      min={1}
                      max={16384}
                      value={settings.resizeHeight}
                      onChange={(e) => {
                        const nextH = Number(e.target.value);
                        onChange((p) => {
                          if (p.resizeAspectLocked && Number.isFinite(nextH) && nextH > 0) {
                            const r = getResizeAspectRatio();
                            return {
                              ...p,
                              resizeHeight: Math.round(nextH),
                              resizeWidth: Math.max(1, Math.round(nextH * r)),
                            };
                          }
                          return { ...p, resizeHeight: nextH };
                        });
                      }}
                      className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="resize-lock-btn"
                    aria-pressed={settings.resizeAspectLocked}
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        resizeAspectLocked: !p.resizeAspectLocked,
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      settings.resizeAspectLocked
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-canvas text-secondary hover:text-ink'
                    }`}
                  >
                    {settings.resizeAspectLocked ? (
                      <Lock className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Unlock className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{t.lockRatio}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {RESIZE_PIXEL_PRESETS.map((preset) => {
                    const isActive =
                      settings.resizeWidth === preset.width &&
                      settings.resizeHeight === preset.height;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            resizeWidth: preset.width,
                            resizeHeight: preset.height,
                          }))
                        }
                        className={`rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150 ${
                          isActive
                            ? 'border-accent bg-accent-soft text-accent font-medium'
                            : 'border-line bg-canvas text-secondary hover:border-line-strong hover:text-ink'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-[11px] text-muted leading-snug">{t.resizeHint}</p>
          </div>
        ) : settings.mode === 'fixed' ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="target-width" className="text-xs text-muted">
                  {t.widthLabel}
                </label>
                <input
                  id="target-width"
                  type="number"
                  min={1}
                  max={16384}
                  value={settings.targetWidth}
                  onChange={(e) => handleFixedWidthChange(e.target.value)}
                  className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
              <button
                type="button"
                aria-label={t.swapDimensions}
                title={t.swapDimensions}
                onClick={() =>
                  onChange((p) => {
                    if (p.targetWidth > 0 && p.targetHeight > 0) {
                      lockedRatioRef.current = p.targetHeight / p.targetWidth;
                    }
                    return {
                      ...p,
                      targetWidth: p.targetHeight,
                      targetHeight: p.targetWidth,
                    };
                  })
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-secondary hover:bg-subtle hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <div className="flex flex-col gap-1">
                <label htmlFor="target-height" className="text-xs text-muted">
                  {t.heightLabel}
                </label>
                <input
                  id="target-height"
                  type="number"
                  min={1}
                  max={16384}
                  value={settings.targetHeight}
                  onChange={(e) => handleFixedHeightChange(e.target.value)}
                  className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-pressed={settings.fixedAspectLocked}
                onClick={handleToggleFixedLock}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  settings.fixedAspectLocked
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line bg-canvas text-secondary hover:text-ink'
                }`}
              >
                {settings.fixedAspectLocked ? (
                  <Lock className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Unlock className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{t.lockRatio}</span>
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted">{t.presetsLabel}</span>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_PRESETS.map((preset) => {
                  const isActive =
                    settings.targetWidth === preset.width &&
                    settings.targetHeight === preset.height;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        lockedRatioRef.current = preset.width / preset.height;
                        onChange((p) => ({
                          ...p,
                          targetWidth: preset.width,
                          targetHeight: preset.height,
                        }));
                      }}
                      className={`rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        isActive
                          ? 'border-accent bg-accent-soft text-accent font-medium'
                          : 'border-line bg-canvas text-secondary hover:border-line-strong hover:text-ink'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {renderAnchorGrid()}
          </div>
        ) : settings.mode === 'ratio' ? (
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="ratio-width" className="text-xs text-muted">
                  {t.ratioWidthLabel}
                </label>
                <input
                  id="ratio-width"
                  type="number"
                  min={0.1}
                  step="any"
                  value={settings.ratioWidth}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, ratioWidth: Number(e.target.value) }))
                  }
                  className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
              <button
                type="button"
                aria-label={t.swapRatio}
                title={t.swapRatio}
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    ratioWidth: p.ratioHeight,
                    ratioHeight: p.ratioWidth,
                  }))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-secondary hover:bg-subtle hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <div className="flex flex-col gap-1">
                <label htmlFor="ratio-height" className="text-xs text-muted">
                  {t.ratioHeightLabel}
                </label>
                <input
                  id="ratio-height"
                  type="number"
                  min={0.1}
                  step="any"
                  value={settings.ratioHeight}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, ratioHeight: Number(e.target.value) }))
                  }
                  className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={t.ratioLabel}>
              {RATIO_PRESETS.map((preset) => {
                const isActive =
                  Math.abs(settings.ratioWidth - preset.width) < 0.001 &&
                  Math.abs(settings.ratioHeight - preset.height) < 0.001;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.description ?? preset.label}
                    aria-pressed={isActive}
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        ratioWidth: preset.width,
                        ratioHeight: preset.height,
                      }))
                    }
                    className={`rounded-md border px-1.5 py-1 font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isActive
                        ? 'border-accent bg-accent-soft text-accent font-medium'
                        : 'border-line bg-canvas text-secondary hover:border-line-strong hover:text-ink'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-subtle p-1">
              <button
                type="button"
                aria-pressed={settings.ratioFit === 'expand'}
                onClick={() => onChange((p) => ({ ...p, ratioFit: 'expand' }))}
                className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  settings.ratioFit === 'expand'
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-secondary hover:text-ink'
                }`}
              >
                {t.ratioExpand}
              </button>
              <button
                type="button"
                aria-pressed={settings.ratioFit === 'crop'}
                onClick={() => onChange((p) => ({ ...p, ratioFit: 'crop' }))}
                className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  settings.ratioFit === 'crop'
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-secondary hover:text-ink'
                }`}
              >
                {t.ratioCrop}
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label htmlFor="ratio-adjust" className="text-xs text-muted">
                  {t.ratioAdjustLabel}
                </label>
                {settings.ratioAdjust !== 0 && (
                  <button
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, ratioAdjust: 0 }))}
                    className="text-[11px] font-medium text-accent hover:underline"
                  >
                    {t.resetMargins}
                  </button>
                )}
              </div>
              <input
                id="ratio-adjust"
                type="number"
                step={1}
                value={settings.ratioAdjust}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    ratioAdjust:
                      e.target.value === '' || e.target.value === '-'
                        ? 0
                        : Math.round(Number(e.target.value) || 0),
                  }))
                }
                className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <div className="flex flex-wrap gap-1 pt-0.5">
                {[-100, -40, 0, 40, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onChange((p) => ({ ...p, ratioAdjust: val }))}
                    className={`rounded border px-1.5 py-0.5 font-mono text-[11px] tabular-nums transition-colors ${
                      settings.ratioAdjust === val
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-line bg-canvas text-secondary hover:text-ink'
                    }`}
                  >
                    {val > 0 ? `+${val}` : val}
                  </button>
                ))}
              </div>
            </div>

            {renderAnchorGrid()}
            <p className="text-[11px] text-muted leading-snug">{t.ratioHint}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-pressed={settings.margins.linked}
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    margins: { ...p.margins, linked: !p.margins.linked },
                  }))
                }
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  settings.margins.linked
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line bg-canvas text-secondary hover:text-ink'
                }`}
              >
                {settings.margins.linked ? (
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Unlink2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{t.linkSides}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    margins: { ...p.margins, top: 0, right: 0, bottom: 0, left: 0 },
                  }))
                }
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-secondary hover:bg-subtle hover:text-ink transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{t.resetMargins}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {(['top', 'right', 'bottom', 'left'] as const).map((side) => {
                const label =
                  side === 'top'
                    ? t.topLabel
                    : side === 'right'
                      ? t.rightLabel
                      : side === 'bottom'
                        ? t.bottomLabel
                        : t.leftLabel;
                return (
                  <div key={side} className="flex flex-col gap-1">
                    <label htmlFor={`margin-${side}`} className="text-xs text-muted">
                      {label}
                    </label>
                    <input
                      id={`margin-${side}`}
                      type="number"
                      step={1}
                      value={settings.margins[side]}
                      onChange={(e) => handleMarginInput(side, e.target.value)}
                      className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[-50, -20, 20, 50, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      margins: { top: val, right: val, bottom: val, left: val, linked: true },
                    }))
                  }
                  className="rounded-md border border-line bg-canvas px-2 py-1 font-mono text-[11px] text-secondary tabular-nums hover:border-line-strong hover:text-ink transition-colors"
                >
                  {val > 0 ? `+${val}` : val}
                </button>
              ))}
            </div>

            <p className="text-xs text-muted leading-relaxed">{t.marginHint}</p>
          </div>
        )}

        {settings.mode !== 'resize' && (
          <div className="flex flex-col gap-2.5 border-t border-line pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="output-resize-toggle"
                className="cursor-pointer text-xs font-medium text-ink select-none"
              >
                {t.outputResizeHeading}
              </label>
              <button
                id="output-resize-toggle"
                type="button"
                role="switch"
                data-testid="output-resize-toggle"
                aria-checked={settings.outputResizeEnabled}
                onClick={() =>
                  onChange((p) => {
                    const nextEnabled = !p.outputResizeEnabled;
                    if (
                      nextEnabled &&
                      p.outputResizeUnit === 'pixels' &&
                      activeTransform &&
                      activeTransform.stageWidth > 0 &&
                      activeTransform.stageHeight > 0
                    ) {
                      return {
                        ...p,
                        outputResizeEnabled: true,
                        outputResizeWidth: activeTransform.stageWidth,
                        outputResizeHeight: activeTransform.stageHeight,
                      };
                    }
                    return { ...p, outputResizeEnabled: nextEnabled };
                  })
                }
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  settings.outputResizeEnabled
                    ? 'border-accent bg-accent'
                    : 'border-line-strong bg-subtle'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                    settings.outputResizeEnabled ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {settings.outputResizeEnabled && (
              <div className="flex flex-col gap-2.5">
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-subtle p-1">
                  <button
                    type="button"
                    data-testid="output-resize-unit-percent"
                    aria-pressed={settings.outputResizeUnit === 'percent'}
                    onClick={() => onChange((p) => ({ ...p, outputResizeUnit: 'percent' }))}
                    className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      settings.outputResizeUnit === 'percent'
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-secondary hover:text-ink'
                    }`}
                  >
                    {t.resizeUnitPercent}
                  </button>
                  <button
                    type="button"
                    data-testid="output-resize-unit-pixels"
                    aria-pressed={settings.outputResizeUnit === 'pixels'}
                    onClick={() =>
                      onChange((p) => {
                        if (
                          p.outputResizeAspectLocked &&
                          activeTransform &&
                          activeTransform.stageWidth > 0 &&
                          activeTransform.stageHeight > 0
                        ) {
                          return {
                            ...p,
                            outputResizeUnit: 'pixels',
                            outputResizeWidth: activeTransform.stageWidth,
                            outputResizeHeight: activeTransform.stageHeight,
                          };
                        }
                        return { ...p, outputResizeUnit: 'pixels' };
                      })
                    }
                    className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                      settings.outputResizeUnit === 'pixels'
                        ? 'bg-surface text-ink shadow-sm'
                        : 'text-secondary hover:text-ink'
                    }`}
                  >
                    {t.resizeUnitPixels}
                  </button>
                </div>

                {settings.outputResizeUnit === 'percent' ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="range"
                        aria-label={t.resizePercentLabel}
                        min={10}
                        max={300}
                        step={1}
                        value={Math.max(
                          10,
                          Math.min(300, Math.round(settings.outputResizePercent || 100))
                        )}
                        onChange={(e) =>
                          onChange((p) => ({
                            ...p,
                            outputResizePercent: Number(e.target.value),
                          }))
                        }
                        className="flex-1 accent-accent"
                      />
                      <div className="relative w-24 shrink-0">
                        <input
                          id="output-resize-percent"
                          type="number"
                          aria-label={t.resizePercentLabel}
                          min={1}
                          max={1000}
                          step={1}
                          value={settings.outputResizePercent}
                          onChange={(e) =>
                            onChange((p) => ({
                              ...p,
                              outputResizePercent:
                                e.target.value === '' ? 0 : Number(e.target.value),
                            }))
                          }
                          className="h-8 w-full rounded-lg border border-line bg-canvas pl-2 pr-6 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                          %
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                      {RESIZE_PERCENT_PRESETS.map((pct) => {
                        const isActive = settings.outputResizePercent === pct;
                        return (
                          <button
                            key={pct}
                            type="button"
                            data-testid={`output-resize-pct-${pct}`}
                            onClick={() =>
                              onChange((p) => ({ ...p, outputResizePercent: pct }))
                            }
                            className={`rounded-md border px-0.5 py-1 text-center font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150 ${
                              isActive
                                ? 'border-accent bg-accent-soft text-accent font-medium'
                                : 'border-line bg-canvas text-secondary hover:border-line-strong hover:text-ink'
                            }`}
                          >
                            {pct}%
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                      <div className="flex flex-col gap-1">
                        <label htmlFor="output-resize-width" className="text-xs text-muted">
                          {t.widthLabel}
                        </label>
                        <input
                          id="output-resize-width"
                          type="number"
                          min={1}
                          max={16384}
                          value={settings.outputResizeWidth}
                          onChange={(e) => {
                            const nextW = Number(e.target.value);
                            onChange((p) => {
                              if (
                                p.outputResizeAspectLocked &&
                                Number.isFinite(nextW) &&
                                nextW > 0
                              ) {
                                const r = getOutputResizeAspectRatio();
                                return {
                                  ...p,
                                  outputResizeWidth: Math.round(nextW),
                                  outputResizeHeight: Math.max(1, Math.round(nextW / r)),
                                };
                              }
                              return { ...p, outputResizeWidth: nextW };
                            });
                          }}
                          className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        />
                      </div>
                      <button
                        type="button"
                        aria-label={t.swapDimensions}
                        title={t.swapDimensions}
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            outputResizeWidth: p.outputResizeHeight,
                            outputResizeHeight: p.outputResizeWidth,
                          }))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-canvas text-secondary hover:bg-subtle hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <div className="flex flex-col gap-1">
                        <label htmlFor="output-resize-height" className="text-xs text-muted">
                          {t.heightLabel}
                        </label>
                        <input
                          id="output-resize-height"
                          type="number"
                          min={1}
                          max={16384}
                          value={settings.outputResizeHeight}
                          onChange={(e) => {
                            const nextH = Number(e.target.value);
                            onChange((p) => {
                              if (
                                p.outputResizeAspectLocked &&
                                Number.isFinite(nextH) &&
                                nextH > 0
                              ) {
                                const r = getOutputResizeAspectRatio();
                                return {
                                  ...p,
                                  outputResizeHeight: Math.round(nextH),
                                  outputResizeWidth: Math.max(1, Math.round(nextH * r)),
                                };
                              }
                              return { ...p, outputResizeHeight: nextH };
                            });
                          }}
                          className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        data-testid="output-resize-lock-btn"
                        aria-pressed={settings.outputResizeAspectLocked}
                        onClick={() =>
                          onChange((p) => ({
                            ...p,
                            outputResizeAspectLocked: !p.outputResizeAspectLocked,
                          }))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          settings.outputResizeAspectLocked
                            ? 'border-accent bg-accent-soft text-accent'
                            : 'border-line bg-canvas text-secondary hover:text-ink'
                        }`}
                      >
                        {settings.outputResizeAspectLocked ? (
                          <Lock className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Unlock className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{t.lockRatio}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {RESIZE_PIXEL_PRESETS.map((preset) => {
                        const isActive =
                          settings.outputResizeWidth === preset.width &&
                          settings.outputResizeHeight === preset.height;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              onChange((p) => ({
                                ...p,
                                outputResizeWidth: preset.width,
                                outputResizeHeight: preset.height,
                              }))
                            }
                            className={`rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150 ${
                              isActive
                                ? 'border-accent bg-accent-soft text-accent font-medium'
                                : 'border-line bg-canvas text-secondary hover:border-line-strong hover:text-ink'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTransform && activeTransform.valid && activeTransform.stageWidth > 0 && (
                  <div className="flex items-center justify-between rounded-md border border-line bg-subtle/60 px-2.5 py-1.5 font-mono text-[11px] text-secondary tabular-nums">
                    <span>
                      {activeTransform.stageWidth} × {activeTransform.stageHeight} px
                    </span>
                    <span aria-hidden="true" className="text-muted">→</span>
                    <span className="font-medium text-ink">
                      {activeTransform.outWidth} × {activeTransform.outHeight} px
                    </span>
                  </div>
                )}

                <p className="text-[11px] text-muted leading-snug">{t.outputResizeHint}</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Content Scale Section */}
      <section className="flex flex-col gap-2.5 border-b border-line p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-ink">{t.contentScaleHeading}</h2>
          <div className="flex items-center gap-1.5">
            {(settings.contentScaleX !== 100 || settings.contentScaleY !== 100) && (
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    contentScaleX: 100,
                    contentScaleY: 100,
                  }))
                }
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-secondary hover:bg-subtle hover:text-ink transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{t.scaleResetBtn}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="scale-lock-btn"
              aria-pressed={settings.contentScaleLocked}
              title={t.scaleLockLabel}
              onClick={() =>
                onChange((p) => {
                  const nextLocked = !p.contentScaleLocked;
                  return {
                    ...p,
                    contentScaleLocked: nextLocked,
                    contentScaleY: nextLocked ? p.contentScaleX : p.contentScaleY,
                  };
                })
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                settings.contentScaleLocked
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line bg-canvas text-secondary hover:text-ink'
              }`}
            >
              {settings.contentScaleLocked ? (
                <Lock className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Unlock className="h-3 w-3" aria-hidden="true" />
              )}
              <span className="sr-only sm:not-sr-only">{t.lockRatio}</span>
            </button>
          </div>
        </div>

        {settings.contentScaleLocked ? (
          <div className="flex items-center gap-2.5">
            <input
              type="range"
              aria-label={t.scaleLabel}
              min={10}
              max={300}
              step={1}
              value={Math.max(10, Math.min(300, Math.round(settings.contentScaleX || 100)))}
              onChange={(e) => {
                const v = Number(e.target.value);
                onChange((p) => ({
                  ...p,
                  contentScaleX: v,
                  contentScaleY: v,
                }));
              }}
              className="flex-1 accent-accent"
            />
            <div className="relative w-24 shrink-0">
              <input
                id="content-scale-x"
                type="number"
                aria-label={t.scaleLabel}
                min={1}
                max={1000}
                step={1}
                value={settings.contentScaleX}
                onChange={(e) => {
                  const v = e.target.value === '' ? 0 : Number(e.target.value);
                  onChange((p) => ({
                    ...p,
                    contentScaleX: v,
                    contentScaleY: v,
                  }));
                }}
                className="h-8 w-full rounded-lg border border-line bg-canvas pl-2 pr-6 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                %
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="content-scale-x" className="text-xs text-muted">
                {t.scaleWidthLabel}
              </label>
              <div className="relative">
                <input
                  id="content-scale-x"
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  value={settings.contentScaleX}
                  onChange={(e) => {
                    const v = e.target.value === '' ? 0 : Number(e.target.value);
                    onChange((p) => ({ ...p, contentScaleX: v }));
                  }}
                  className="h-8 w-full rounded-lg border border-line bg-canvas pl-2.5 pr-6 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                  %
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="content-scale-y" className="text-xs text-muted">
                {t.scaleHeightLabel}
              </label>
              <div className="relative">
                <input
                  id="content-scale-y"
                  type="number"
                  min={1}
                  max={1000}
                  step={1}
                  value={settings.contentScaleY}
                  onChange={(e) => {
                    const v = e.target.value === '' ? 0 : Number(e.target.value);
                    onChange((p) => ({ ...p, contentScaleY: v }));
                  }}
                  className="h-8 w-full rounded-lg border border-line bg-canvas pl-2.5 pr-6 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-xs text-muted">
                  %
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-6 gap-1">
          {SCALE_PRESETS.map((pct) => {
            const isActive =
              settings.contentScaleX === pct &&
              (settings.contentScaleLocked || settings.contentScaleY === pct);
            return (
              <button
                key={pct}
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    contentScaleX: pct,
                    contentScaleY: pct,
                  }))
                }
                className={`rounded-md border px-0.5 py-1 text-center font-mono text-[11px] tabular-nums whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'border-accent bg-accent-soft text-accent font-medium'
                    : 'border-line bg-canvas text-secondary hover:border-line-strong hover:text-ink'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="fit-content-btn"
          disabled={!hasItems}
          title={t.scaleFitTitle}
          onClick={onFitContent}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 text-xs font-medium text-ink hover:border-accent hover:bg-accent-soft/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-45 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.scaleFitBtn}</span>
        </button>

        <p className="text-[11px] text-muted leading-snug">{t.scaleHint}</p>

        <div className="flex flex-col gap-1.5 border-t border-line pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink">{t.offsetHeading}</span>
            {(settings.contentOffsetX !== 0 || settings.contentOffsetY !== 0) && (
              <button
                type="button"
                data-testid="offset-reset-btn"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    contentOffsetX: 0,
                    contentOffsetY: 0,
                  }))
                }
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-secondary hover:bg-subtle hover:text-ink transition-colors"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{t.offsetResetBtn}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="content-offset-x" className="text-[11px] text-muted">
                {t.offsetXLabel}
              </label>
              <input
                id="content-offset-x"
                type="number"
                step={1}
                value={settings.contentOffsetX}
                onChange={(e) => {
                  const val =
                    e.target.value === '' || e.target.value === '-'
                      ? 0
                      : Math.round(Number(e.target.value) || 0);
                  onChange((p) => ({ ...p, contentOffsetX: val }));
                }}
                className="h-8 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="content-offset-y" className="text-[11px] text-muted">
                {t.offsetYLabel}
              </label>
              <input
                id="content-offset-y"
                type="number"
                step={1}
                value={settings.contentOffsetY}
                onChange={(e) => {
                  const val =
                    e.target.value === '' || e.target.value === '-'
                      ? 0
                      : Math.round(Number(e.target.value) || 0);
                  onChange((p) => ({ ...p, contentOffsetY: val }));
                }}
                className="h-8 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink tabular-nums focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>
          </div>
          <p className="text-[11px] text-muted leading-snug">{t.offsetHint}</p>
        </div>
      </section>

      {/* Output & Transparency Section */}
      <section className="flex flex-col gap-2.5 border-b border-line p-4">
        <h2 className="text-sm font-semibold text-ink">{t.outputHeading}</h2>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-muted">{t.backgroundLabel}</span>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-subtle p-1">
            <button
              type="button"
              aria-pressed={settings.backgroundType === 'transparent'}
              onClick={() => onChange((p) => ({ ...p, backgroundType: 'transparent' }))}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                settings.backgroundType === 'transparent'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-secondary hover:text-ink'
              }`}
            >
              {t.bgTransparent}
            </button>
            <button
              type="button"
              aria-pressed={settings.backgroundType === 'solid'}
              onClick={() => onChange((p) => ({ ...p, backgroundType: 'solid' }))}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                settings.backgroundType === 'solid'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-secondary hover:text-ink'
              }`}
            >
              {t.bgSolid}
            </button>
          </div>

          {settings.backgroundType === 'solid' && (
            <div className="mt-1 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={t.bgSolid}
                  value={normalizeHexColor(settings.backgroundColor)}
                  onChange={(e) =>
                    onChange((p) => ({
                      ...p,
                      backgroundColor: e.target.value.toUpperCase(),
                    }))
                  }
                  className="h-9 w-11 cursor-pointer rounded-lg border border-line bg-canvas p-0.5"
                />
                <input
                  type="text"
                  aria-label="Hex color"
                  value={settings.backgroundColor}
                  onChange={(e) =>
                    onChange((p) => ({ ...p, backgroundColor: e.target.value }))
                  }
                  className="h-9 flex-1 rounded-lg border border-line bg-canvas px-2.5 font-mono text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {QUICK_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={hex}
                    title={hex}
                    onClick={() => onChange((p) => ({ ...p, backgroundColor: hex }))}
                    className={`h-6 w-6 rounded border transition-transform hover:scale-105 ${
                      normalizeHexColor(settings.backgroundColor) === hex
                        ? 'border-accent ring-2 ring-accent/30'
                        : 'border-line-strong'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="flex flex-col gap-1">
            <label htmlFor="output-format" className="text-xs text-muted">
              {t.formatLabel}
            </label>
            <select
              id="output-format"
              value={settings.outputFormat}
              onChange={(e) =>
                onChange((p) => ({ ...p, outputFormat: e.target.value as OutputFormat }))
              }
              className="h-9 w-full rounded-lg border border-line bg-canvas px-2 text-xs text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            >
              <option value="original">{t.formatOriginal}</option>
              <option value="png">{t.formatPng}</option>
              <option value="webp">{t.formatWebp}</option>
              <option value="jpeg">{t.formatJpg}</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="filename-suffix" className="text-xs text-muted">
              {t.suffixLabel}
            </label>
            <input
              id="filename-suffix"
              type="text"
              placeholder={t.suffixPlaceholder}
              value={settings.filenameSuffix}
              onChange={(e) =>
                onChange((p) => ({ ...p, filenameSuffix: e.target.value }))
              }
              className="h-9 w-full rounded-lg border border-line bg-canvas px-2.5 font-mono text-xs text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>

        {showQuality && (
          <div className="flex flex-col gap-1 pt-0.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="webp-quality" className="text-muted">
                {t.qualityLabel}
              </label>
              <span className="font-mono text-ink tabular-nums">
                {Math.round(settings.webpQuality * 100)}%
              </span>
            </div>
            <input
              id="webp-quality"
              type="range"
              min={10}
              max={100}
              step={1}
              value={Math.round(settings.webpQuality * 100)}
              onChange={(e) =>
                onChange((p) => ({ ...p, webpQuality: Number(e.target.value) / 100 }))
              }
              className="w-full accent-accent"
            />
          </div>
        )}

        {settings.outputFormat === 'jpeg' && settings.backgroundType === 'transparent' && (
          <p className="text-[11px] leading-relaxed text-muted">
            {t.jpgTransparencyHint}
          </p>
        )}
      </section>

      {/* Download Mode & Primary Action Section */}
      <section className="mt-auto flex flex-col gap-2.5 p-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted">{t.batchDownloadLabel}</span>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-subtle p-1">
            {(
              [
                ['zip', t.dlZip],
                ['individual', t.dlIndividual],
                ['manual', t.dlManual],
              ] as Array<[DownloadMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={settings.downloadMode === mode}
                onClick={() => onChange((p) => ({ ...p, downloadMode: mode }))}
                className={`rounded-md px-1.5 py-1.5 text-[11px] font-medium whitespace-nowrap truncate transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  settings.downloadMode === mode
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-secondary hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {errorText && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-2.5 text-xs text-danger"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errorText}</span>
          </div>
        )}

        {isProcessing ? (
          <button
            key="cancel-btn"
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-danger/40 bg-surface px-4 text-sm font-semibold text-danger hover:bg-danger/10 transition-colors"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{t.cancelBtn}</span>
          </button>
        ) : (
          <button
            key="process-btn"
            type="button"
            disabled={!canProcess}
            onClick={onProcess}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>
              {settings.downloadMode === 'manual' ? t.processOnlyBtn : t.processDownloadBtn}
            </span>
          </button>
        )}

        {hasDoneItems && !isProcessing && (
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={onDownloadZip}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap"
            >
              <FolderArchive className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              <span>{t.downloadZipBtn}</span>
            </button>
            <button
              type="button"
              onClick={onDownloadEach}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              <span>{t.downloadAllBtn}</span>
            </button>
          </div>
        )}
      </section>
    </aside>
  );
};
