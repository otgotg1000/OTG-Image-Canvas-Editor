import React, { useRef } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  Download,
  FolderArchive,
  Link2,
  Lock,
  Play,
  RotateCcw,
  Square,
  Unlink2,
  Unlock,
} from 'lucide-react';
import { DEFAULT_PRESETS, RATIO_PRESETS, normalizeHexColor } from '../lib/canvasMath';
import type { Translations } from '../lib/i18n';
import type {
  AnchorPosition,
  CanvasSettings,
  CanvasTransform,
  DownloadMode,
  OutputFormat,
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
  activeTransform: CanvasTransform | null;
  hasItems: boolean;
  hasDoneItems: boolean;
  isProcessing: boolean;
  onProcess: () => void;
  onCancel: () => void;
  onDownloadZip: () => void;
  onDownloadEach: () => void;
  t: Translations;
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  settings,
  onChange,
  activeTransform,
  hasItems,
  hasDoneItems,
  isProcessing,
  onProcess,
  onCancel,
  onDownloadZip,
  onDownloadEach,
  t,
}) => {
  const lockedRatioRef = useRef<number>(
    settings.targetHeight > 0 ? settings.targetWidth / settings.targetHeight : 1
  );

  const errorText =
    activeTransform && !activeTransform.valid
      ? activeTransform.errorCode === 'invalid_dimensions'
        ? t.errInvalidDimensions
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

  const showQuality = settings.outputFormat === 'webp' || settings.outputFormat === 'original';

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-surface lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:w-[336px] lg:overflow-y-auto lg:border-r lg:border-b-0">
      {/* Canvas Size Section */}
      <section className="flex flex-col gap-2.5 border-b border-line p-4">
        <h2 className="text-sm font-semibold text-ink">{t.canvasSizeHeading}</h2>

        <div
          className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-subtle p-1"
          role="tablist"
          aria-label={t.canvasSizeHeading}
        >
          <button
            type="button"
            role="tab"
            aria-selected={settings.mode === 'fixed'}
            onClick={() => onChange((p) => ({ ...p, mode: 'fixed' }))}
            className={`rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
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
            className={`rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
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
            className={`rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              settings.mode === 'ratio'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            {t.modeRatio}
          </button>
        </div>

        {settings.mode === 'fixed' ? (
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
