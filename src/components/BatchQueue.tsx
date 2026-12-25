import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { computeCanvasTransform, formatBytes, formatMimeLabel } from '../lib/canvasMath';
import type { Translations } from '../lib/i18n';
import type { BatchItem, CanvasSettings, QueueFilter } from '../types';

interface BatchQueueProps {
  items: BatchItem[];
  selectedId: string | null;
  settings: CanvasSettings;
  filter: QueueFilter;
  onFilterChange: (filter: QueueFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onDownloadItem: (item: BatchItem) => void;
  onAddMore: () => void;
  onClearAll: () => void;
  isProcessing: boolean;
  t: Translations;
}

export const BatchQueue: React.FC<BatchQueueProps> = ({
  items,
  selectedId,
  settings,
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onSelect,
  onRemove,
  onDownloadItem,
  onAddMore,
  onClearAll,
  isProcessing,
  t,
}) => {
  const counts = items.reduce(
    (acc, item) => {
      acc.all += 1;
      if (item.status === 'queued' || item.status === 'processing') acc.queued += 1;
      if (item.status === 'done') acc.done += 1;
      if (item.status === 'error') acc.error += 1;
      return acc;
    },
    { all: 0, queued: 0, done: 0, error: 0 }
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleItems = items.filter((item) => {
    if (filter === 'queued' && item.status !== 'queued' && item.status !== 'processing') {
      return false;
    }
    if (filter === 'done' && item.status !== 'done') return false;
    if (filter === 'error' && item.status !== 'error') return false;
    if (normalizedQuery && !item.name.toLowerCase().includes(normalizedQuery)) return false;
    return true;
  });

  return (
    <section
      aria-label={t.queueHeading}
      className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold text-ink whitespace-nowrap">
            {t.queueHeading}
          </h2>
          <span className="font-mono text-xs text-muted tabular-nums">
            {items.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="h-8 w-40 rounded-lg border border-line bg-canvas pl-8 pr-2.5 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:w-44"
            />
          </div>

          <button
            type="button"
            onClick={onAddMore}
            disabled={isProcessing}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-subtle disabled:opacity-45 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            <span>{t.addMoreBtn}</span>
          </button>

          <button
            type="button"
            onClick={onClearAll}
            disabled={isProcessing}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-danger hover:bg-danger/10 disabled:opacity-45 transition-colors whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.clearQueueBtn}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 border-b border-line bg-subtle/40 px-4 py-1.5 overflow-x-auto">
        {(
          [
            ['all', t.filterAll, counts.all],
            ['queued', t.filterReady, counts.queued],
            ['done', t.filterDone, counts.done],
            ['error', t.filterError, counts.error],
          ] as Array<[QueueFilter, string, number]>
        ).map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => onFilterChange(key)}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              filter === key
                ? 'bg-surface text-ink shadow-sm'
                : 'text-secondary hover:text-ink'
            }`}
          >
            <span>{label}</span>
            <span className="font-mono text-[11px] text-muted tabular-nums">{count}</span>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 pl-4 pr-3 font-medium">{t.colFile}</th>
              <th className="py-2 px-3 font-medium">{t.colDimensions}</th>
              <th className="py-2 px-3 font-medium text-right">{t.colSize}</th>
              <th className="py-2 px-3 font-medium">{t.colStatus}</th>
              <th className="py-2 pl-3 pr-4 font-medium text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-muted">
                  {t.noMatchesFilter}
                </td>
              </tr>
            ) : (
              visibleItems.map((item) => {
                const isSelected = item.id === selectedId;
                const tr = computeCanvasTransform(item.width, item.height, settings);

                return (
                  <tr
                    key={item.id}
                    onClick={() => onSelect(item.id)}
                    className={`cursor-pointer border-b border-line last:border-b-0 transition-colors duration-100 ${
                      isSelected ? 'bg-accent-soft/80' : 'hover:bg-subtle/60'
                    }`}
                  >
                    <td className="py-2 pl-4 pr-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="checker-bg flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line">
                          <img
                            src={item.previewUrl}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelect(item.id);
                            }}
                            aria-label={`${t.selectItemAria} ${item.name}`}
                            className="block max-w-[180px] truncate text-left font-medium text-ink hover:underline sm:max-w-[260px]"
                          >
                            {item.name}
                          </button>
                          <div className="text-[11px] text-muted">
                            {formatMimeLabel(item.mimeType)}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap py-2 px-3 font-mono tabular-nums text-secondary">
                      <span>
                        {item.width}×{item.height}
                      </span>
                      <span className="mx-1.5 text-muted" aria-hidden="true">
                        →
                      </span>
                      <span className={tr.valid ? 'text-ink' : 'text-danger'}>
                        {tr.valid ? `${tr.outWidth}×${tr.outHeight}` : '—'}
                      </span>
                    </td>

                    <td className="whitespace-nowrap py-2 px-3 text-right font-mono tabular-nums text-secondary">
                      {item.outputSize !== null ? (
                        <span>
                          {formatBytes(item.size)} →{' '}
                          <span className="text-ink">{formatBytes(item.outputSize)}</span>
                        </span>
                      ) : (
                        <span>{formatBytes(item.size)}</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-2 px-3">
                      {item.status === 'done' && (
                        <span className="inline-flex items-center gap-1 font-medium text-success">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.statusDone}
                        </span>
                      )}
                      {item.status === 'processing' && (
                        <span className="inline-flex items-center gap-1 font-medium text-accent">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          {t.statusProcessing}
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span
                          title={item.errorMessage || ''}
                          className="inline-flex items-center gap-1 font-medium text-danger"
                        >
                          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.statusError}
                        </span>
                      )}
                      {item.status === 'queued' && (
                        <span className="inline-flex items-center gap-1 text-muted">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {t.statusQueued}
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap py-2 pl-3 pr-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {item.outputBlob && (
                          <button
                            type="button"
                            aria-label={`${t.downloadItemAria} ${item.name}`}
                            title={`${t.downloadItemAria} ${item.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDownloadItem(item);
                            }}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-secondary hover:bg-subtle hover:text-ink transition-colors"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`${t.removeItemAria} ${item.name}`}
                          title={`${t.removeItemAria} ${item.name}`}
                          disabled={isProcessing}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemove(item.id);
                          }}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface text-secondary hover:border-danger/40 hover:bg-danger/10 hover:text-danger disabled:opacity-40 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
