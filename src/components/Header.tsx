import React, { useState } from 'react';
import { Download, FileCode2, Monitor, Moon, Sun, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Translations } from '../lib/i18n';
import type { Language, ThemeMode } from '../types';

interface HeaderProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  theme: ThemeMode;
  onCycleTheme: () => void;
  onExportHtml: () => void;
  t: Translations;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onLangChange,
  theme,
  onCycleTheme,
  onExportHtml,
  t,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  const themeText =
    theme === 'system' ? t.themeSystem : theme === 'light' ? t.themeLight : t.themeDark;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-line bg-surface px-4 sm:px-6">
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="text-base font-bold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          OTG Image Canvas Editor
        </a>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center rounded-lg border border-line bg-subtle p-0.5"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => onLangChange('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                lang === 'en'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-secondary hover:text-ink'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLangChange('id')}
              aria-pressed={lang === 'id'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                lang === 'id'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-secondary hover:text-ink'
              }`}
            >
              ID
            </button>
          </div>

          <button
            type="button"
            onClick={onCycleTheme}
            aria-label={`${t.themeLabel}: ${themeText}`}
            title={`${t.themeLabel}: ${themeText}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-subtle transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {theme === 'light' ? (
              <Sun className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            ) : theme === 'dark' ? (
              <Moon className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            ) : (
              <Monitor className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{themeText}</span>
          </button>

          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={() => {
                void install();
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink hover:bg-subtle transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Download className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              <span className="hidden md:inline">{t.installApp}</span>
            </button>
          )}

          {!isInstalled && !isInstallable && isIOS && (
            <button
              type="button"
              onClick={() => setShowIosGuide(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink hover:bg-subtle transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Download className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              <span className="hidden md:inline">{t.installIos}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onExportHtml}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-semibold text-white hover:bg-accent-hover transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.exportHtml}</span>
          </button>
        </div>
      </header>

      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-guide-heading"
        >
          <div className="w-full max-w-sm rounded-xl border border-line bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h2 id="ios-guide-heading" className="text-base font-semibold text-ink">
                {t.iosGuideTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label={t.close}
                className="rounded-md p-1 text-secondary hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-secondary">
              <li>{t.iosGuideStep1}</li>
              <li>{t.iosGuideStep2}</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-5 w-full rounded-lg border border-line bg-subtle py-2 text-sm font-medium text-ink hover:bg-line/60 transition-colors"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
