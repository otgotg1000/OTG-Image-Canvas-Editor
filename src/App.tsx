import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Layers, UploadCloud, WifiOff } from 'lucide-react';
import { BatchQueue } from './components/BatchQueue';
import { ControlsPanel } from './components/ControlsPanel';
import { Header } from './components/Header';
import { PreviewStage } from './components/PreviewStage';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  DEFAULT_SETTINGS,
  computeCanvasTransform,
  computeFitScalePercent,
} from './lib/canvasMath';
import { TRANSLATIONS } from './lib/i18n';
import {
  createBatchItemFromFile,
  detectOpaqueBounds,
  generateSampleFiles,
  processBatchItem,
  triggerDownload,
} from './lib/imageProcessor';
import {
  cloneSettings,
  deleteUserPreset,
  parseUserPresets,
  sanitizeSettings,
  upsertUserPreset,
} from './lib/presets';
import { buildStandaloneHtml } from './lib/standaloneHtml';
import { buildZipBlobFromFiles } from './lib/zipBuilder';
import type {
  BatchItem,
  BatchProgressState,
  CanvasSettings,
  CompareMode,
  Language,
  PreviewBackdrop,
  QueueFilter,
  ThemeMode,
  UserPreset,
  ZoomMode,
} from './types';

const STORAGE_KEYS = {
  lang: 'canvasframe_lang',
  theme: 'canvasframe_theme',
  settings: 'canvasframe_settings',
  presets: 'canvasframe_presets',
};

function readInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.theme);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function readInitialLang(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.lang);
    if (raw === 'id' || raw === 'en') return raw;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

function readInitialSettings(): CanvasSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (raw) {
      return sanitizeSettings(JSON.parse(raw));
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SETTINGS;
}

function readInitialPresets(): UserPreset[] {
  try {
    return parseUserPresets(localStorage.getItem(STORAGE_KEYS.presets));
  } catch {
    return [];
  }
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [lang, setLang] = useState<Language>(readInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [settings, setSettings] = useState<CanvasSettings>(readInitialSettings);
  const [userPresets, setUserPresets] = useState<UserPreset[]>(readInitialPresets);

  const [items, setItems] = useState<BatchItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<QueueFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [compareMode, setCompareMode] = useState<CompareMode>('after');
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>('checker');
  const [zoom, setZoom] = useState<ZoomMode>('fit');
  const [showGuides, setShowGuides] = useState(true);

  const [isDragging, setIsDragging] = useState(false);
  const dragDepthRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cancelRef = useRef(false);
  const itemsRef = useRef<BatchItem[]>([]);
  itemsRef.current = items;

  const [progress, setProgress] = useState<BatchProgressState>({
    isProcessing: false,
    total: 0,
    completed: 0,
    succeeded: 0,
    failed: 0,
    currentName: '',
    lastZipUrl: null,
    lastZipName: null,
  });

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Sync theme class with document root and system preference
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const useDark = theme === 'dark' || (theme === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', useDark);
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  // Persist language & document lang attribute
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Persist canvas settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Persist user-saved custom presets
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.presets, JSON.stringify(userPresets));
    } catch {
      // ignore
    }
  }, [userPresets]);

  const handleSavePreset = useCallback(
    (name: string) => {
      const result = upsertUserPreset(userPresets, name, settings);
      if (!result) return;
      setUserPresets(result.presets);
      notify(result.updated ? t.presetUpdatedToast : t.presetSavedToast);
    },
    [userPresets, settings, notify, t.presetSavedToast, t.presetUpdatedToast]
  );

  const handleApplyPreset = useCallback(
    (preset: UserPreset) => {
      setSettings(cloneSettings(preset.settings));
      notify(`${t.presetAppliedToast} (${preset.name})`);
    },
    [notify, t.presetAppliedToast]
  );

  const handleDeletePreset = useCallback(
    (id: string) => {
      setUserPresets((prev) => deleteUserPreset(prev, id));
      notify(t.presetDeletedToast);
    },
    [notify, t.presetDeletedToast]
  );

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
        if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
      }
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const added: BatchItem[] = [];
      let skipped = 0;

      for (const file of files) {
        const item = await createBatchItemFromFile(file);
        if (item) {
          added.push(item);
        } else {
          skipped += 1;
        }
      }

      if (added.length > 0) {
        setItems((prev) => [...prev, ...added]);
        setSelectedId((prev) => prev ?? added[0].id);
      }

      if (skipped > 0) {
        notify(t.errUnsupportedFiles);
      }
    },
    [notify, t.errUnsupportedFiles]
  );

  // Global window drag & drop listeners
  useEffect(() => {
    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      setIsDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
    };
    const onDragLeave = (e: DragEvent) => {
      if (!e.dataTransfer?.types?.includes('Files')) return;
      e.preventDefault();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setIsDragging(false);
      }
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragDepthRef.current = 0;
      setIsDragging(false);
      if (e.dataTransfer?.files?.length) {
        void addFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);

    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [addFiles]);

  const activeItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? items[0] ?? null,
    [items, selectedId]
  );

  const activeTransform = useMemo(() => {
    if (!activeItem) return null;
    return computeCanvasTransform(activeItem.width, activeItem.height, settings);
  }, [activeItem, settings]);

  const hasDoneItems = useMemo(
    () => items.some((i) => i.status === 'done' && i.outputBlob !== null),
    [items]
  );

  const handleCycleTheme = () => {
    setTheme((prev) =>
      prev === 'system' ? 'light' : prev === 'light' ? 'dark' : 'system'
    );
  };

  const handleLoadSamples = async () => {
    const sampleFiles = await generateSampleFiles();
    await addFiles(sampleFiles);
    notify(t.samplesLoadedToast);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((x) => x.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.outputUrl) URL.revokeObjectURL(target.outputUrl);
      }
      const next = prev.filter((x) => x.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    }
    setItems([]);
    setSelectedId(null);
    setProgress((p) => ({ ...p, total: 0, completed: 0, succeeded: 0, failed: 0, currentName: '' }));
  };

  const handleDownloadItem = (item: BatchItem) => {
    if (!item.outputBlob || !item.outputName) return;
    triggerDownload(item.outputBlob, item.outputName);
  };

  const handleFitContent = useCallback(async () => {
    if (!activeItem) return;
    const tr = computeCanvasTransform(activeItem.width, activeItem.height, settings);
    if (tr.stageWidth < 1 || tr.stageHeight < 1) return;
    const rawBounds = await detectOpaqueBounds(activeItem.previewUrl);
    const refW = settings.mode === 'resize' ? tr.stageWidth : activeItem.width;
    const refH = settings.mode === 'resize' ? tr.stageHeight : activeItem.height;
    const bounds =
      rawBounds && settings.mode === 'resize'
        ? {
            minX: Math.floor((rawBounds.minX / activeItem.width) * tr.stageWidth),
            minY: Math.floor((rawBounds.minY / activeItem.height) * tr.stageHeight),
            maxX: Math.ceil((rawBounds.maxX / activeItem.width) * tr.stageWidth),
            maxY: Math.ceil((rawBounds.maxY / activeItem.height) * tr.stageHeight),
          }
        : rawBounds;
    const fitPct = computeFitScalePercent(
      refW,
      refH,
      tr.stageWidth,
      tr.stageHeight,
      settings.anchor,
      bounds,
      0.96
    );
    setSettings((prev) => ({
      ...prev,
      contentScaleLocked: true,
      contentScaleX: fitPct,
      contentScaleY: fitPct,
      contentOffsetX: 0,
      contentOffsetY: 0,
    }));
  }, [activeItem, settings]);

  const handleOffsetChange = useCallback((offsetX: number, offsetY: number) => {
    setSettings((prev) =>
      prev.contentOffsetX === offsetX && prev.contentOffsetY === offsetY
        ? prev
        : { ...prev, contentOffsetX: offsetX, contentOffsetY: offsetY }
    );
  }, []);

  const handleDownloadZip = useCallback(async () => {
    const ready = itemsRef.current
      .filter((i) => i.status === 'done' && i.outputBlob && i.outputName)
      .map((i) => ({
        name: i.outputName as string,
        blob: i.outputBlob as Blob,
      }));
    if (ready.length === 0) return;

    const zipBlob = await buildZipBlobFromFiles(ready);
    triggerDownload(zipBlob, 'otg-image-canvas-batch.zip');
    notify(t.zipDownloadedToast);
  }, [notify, t.zipDownloadedToast]);

  const handleDownloadEach = useCallback(() => {
    const ready = itemsRef.current.filter(
      (i) => i.status === 'done' && i.outputBlob && i.outputName
    );
    ready.forEach((item, index) => {
      window.setTimeout(() => {
        if (item.outputBlob && item.outputName) {
          triggerDownload(item.outputBlob, item.outputName);
        }
      }, index * 120);
    });
  }, []);

  const handleProcessBatch = async () => {
    if (progress.isProcessing || items.length === 0) return;
    cancelRef.current = false;

    const snapshot = [...items];
    const total = snapshot.length;
    let completed = 0;
    let succeeded = 0;
    let failed = 0;
    const processedFiles: Array<{ name: string; blob: Blob }> = [];

    setProgress({
      isProcessing: true,
      total,
      completed: 0,
      succeeded: 0,
      failed: 0,
      currentName: snapshot[0]?.name ?? '',
      lastZipUrl: null,
      lastZipName: null,
    });

    for (const item of snapshot) {
      if (cancelRef.current) break;

      setProgress((prev) => ({ ...prev, currentName: item.name }));
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, status: 'processing', errorMessage: null } : x))
      );

      // Yield briefly so the browser repaints progress state smoothly
      await new Promise((resolve) => window.requestAnimationFrame(() => resolve(undefined)));

      try {
        const result = await processBatchItem(item, settings);
        const outputUrl = URL.createObjectURL(result.blob);
        processedFiles.push({ name: result.outputName, blob: result.blob });
        succeeded += 1;

        setItems((prev) =>
          prev.map((x) => {
            if (x.id !== item.id) return x;
            if (x.outputUrl) URL.revokeObjectURL(x.outputUrl);
            return {
              ...x,
              status: 'done',
              errorMessage: null,
              outputBlob: result.blob,
              outputUrl,
              outputName: result.outputName,
              outputWidth: result.transform.outWidth,
              outputHeight: result.transform.outHeight,
              outputSize: result.blob.size,
              outputMime: result.outputMime,
            };
          })
        );

        if (settings.downloadMode === 'individual') {
          triggerDownload(result.blob, result.outputName);
        }
      } catch (err) {
        failed += 1;
        const message = err instanceof Error ? err.message : t.errDecodeFailed;
        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id
              ? { ...x, status: 'error', errorMessage: message }
              : x
          )
        );
      }

      completed += 1;
      setProgress((prev) => ({
        ...prev,
        completed,
        succeeded,
        failed,
      }));
    }

    const wasCanceled = cancelRef.current;
    setProgress((prev) => ({
      ...prev,
      isProcessing: false,
      currentName: '',
    }));

    if (wasCanceled) {
      notify(t.progressCanceled);
      return;
    }

    if (settings.downloadMode === 'zip' && processedFiles.length > 0) {
      const zipBlob = await buildZipBlobFromFiles(processedFiles);
      triggerDownload(zipBlob, 'otg-image-canvas-batch.zip');
      notify(t.zipDownloadedToast);
    } else {
      notify(`${t.progressDone} (${succeeded}/${total})`);
    }
  };

  const handleExportHtml = () => {
    const html = buildStandaloneHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerDownload(blob, 'otg-image-canvas-editor.html');
    notify(t.exportedHtmlToast);
  };

  const progressPercent =
    progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  return (
    <div id="top" className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onCycleTheme={handleCycleTheme}
        onExportHtml={handleExportHtml}
        t={t}
      />

      {!isOnline && (
        <div
          role="status"
          className="flex items-center justify-center gap-2 border-b border-warning/30 bg-warning/10 px-4 py-1.5 text-xs font-medium text-warning"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      <div className="flex flex-1 flex-col lg:flex-row">
        <ControlsPanel
          settings={settings}
          onChange={setSettings}
          userPresets={userPresets}
          onSavePreset={handleSavePreset}
          onApplyPreset={handleApplyPreset}
          onDeletePreset={handleDeletePreset}
          activeTransform={activeTransform}
          activeItemWidth={activeItem?.width ?? null}
          activeItemHeight={activeItem?.height ?? null}
          hasItems={items.length > 0}
          hasDoneItems={hasDoneItems}
          isProcessing={progress.isProcessing}
          onProcess={() => {
            void handleProcessBatch();
          }}
          onCancel={() => {
            cancelRef.current = true;
          }}
          onDownloadZip={() => {
            void handleDownloadZip();
          }}
          onDownloadEach={handleDownloadEach}
          onFitContent={() => {
            void handleFitContent();
          }}
          t={t}
        />

        <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-6">
          <input
            ref={fileInputRef}
            type="file"
            accept=".png,.webp,.jpg,.jpeg,image/png,image/webp,image/jpeg"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                void addFiles(e.target.files);
              }
              e.target.value = '';
            }}
          />

          {items.length === 0 ? (
            <section className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center sm:py-24">
              <div className="checker-bg mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-line">
                <Layers className="h-7 w-7 text-accent" aria-hidden="true" />
              </div>
              <h1 className="text-balance text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {t.dropTitle}
              </h1>
              <p className="mt-2 max-w-md text-sm text-muted leading-relaxed">
                {t.dropSubtitle}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.browseBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleLoadSamples();
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-subtle transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span>{t.loadSamplesBtn}</span>
                </button>
              </div>
            </section>
          ) : (
            <>
              {activeItem && activeTransform && (
                <PreviewStage
                  item={activeItem}
                  settings={settings}
                  transform={activeTransform}
                  compareMode={compareMode}
                  onCompareModeChange={setCompareMode}
                  backdrop={backdrop}
                  onBackdropChange={setBackdrop}
                  zoom={zoom}
                  onZoomChange={setZoom}
                  showGuides={showGuides}
                  onToggleGuides={() => setShowGuides((v) => !v)}
                  onOffsetChange={handleOffsetChange}
                  t={t}
                />
              )}

              {(progress.isProcessing || progress.total > 0) && (
                <section
                  aria-live="polite"
                  className="flex flex-col gap-2 rounded-xl border border-line bg-surface px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink">
                      {progress.isProcessing
                        ? `${t.progressProcessing}: ${progress.currentName}`
                        : `${t.progressDone} · ${progress.succeeded}/${progress.total}`}
                    </span>
                    <span className="font-mono text-muted tabular-nums">
                      {progress.completed} / {progress.total} ({progressPercent}%)
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPercent}
                    className="h-2 w-full overflow-hidden rounded-full bg-subtle"
                  >
                    <div
                      className={`h-full origin-left transition-transform duration-75 ease-out ${
                        !progress.isProcessing && progress.failed === 0 && progress.completed === progress.total
                          ? 'bg-success'
                          : 'bg-accent'
                      }`}
                      style={{ transform: `scaleX(${progressPercent / 100})` }}
                    />
                  </div>
                </section>
              )}

              <BatchQueue
                items={items}
                selectedId={activeItem?.id ?? null}
                settings={settings}
                filter={filter}
                onFilterChange={setFilter}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelect={setSelectedId}
                onRemove={handleRemoveItem}
                onDownloadItem={handleDownloadItem}
                onAddMore={() => fileInputRef.current?.click()}
                onClearAll={handleClearAll}
                isProcessing={progress.isProcessing}
                t={t}
              />
            </>
          )}
        </main>
      </div>

      {isDragging && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-accent bg-accent/15 backdrop-blur-[2px]"
        >
          <UploadCloud className="h-12 w-12 text-accent" aria-hidden="true" />
          <p className="text-lg font-semibold text-ink">{t.dropOverlayTitle}</p>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-lg border border-line bg-ink px-4 py-2 text-xs font-medium text-canvas shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
