"use client";

import { Globe, Pill, Type } from "lucide-react";
import { LANGUAGES, type UIStrings } from "@/lib/i18n";
import type { LanguageCode } from "@/types/prescription";

interface HeaderProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  t: UIStrings;
  disabled?: boolean;
}

export function Header({
  language,
  onLanguageChange,
  largeText,
  onToggleLargeText,
  t,
  disabled = false,
}: HeaderProps) {
  return (
    <header className="no-print border-b border-slate-200/80 bg-white/95 backdrop-blur-sm sm:sticky sm:top-0 sm:z-30">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-teal-900 text-white shadow-sm">
            <Pill className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-xl font-extrabold tracking-tight text-slate-900">
              {t.appName}
            </span>
            <span className="block text-xs font-semibold text-teal-800 sm:text-sm">
              {t.tagline}
            </span>
          </div>
        </div>

        {/* Accessibility + Language Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Large Text A+ Toggle for Elderly / Low-Vision Users */}
          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            title={t.largeTextLabel}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              largeText
                ? "border-teal-700 bg-teal-50 text-teal-900"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white hover:text-teal-800"
            }`}
          >
            <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>A+</span>
            <span className="hidden sm:inline">{t.largeTextLabel}</span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5">
            <Globe
              className="hidden h-5 w-5 shrink-0 text-teal-700 sm:block"
              aria-hidden="true"
            />
            <div
              role="group"
              aria-label={t.languageLabel}
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
            >
              {LANGUAGES.map((lang) => {
                const isActive = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    disabled={disabled}
                    onClick={() => onLanguageChange(lang.code)}
                    aria-pressed={isActive}
                    className={`min-h-[36px] rounded-lg px-2.5 py-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 sm:px-3 ${
                      isActive
                        ? "bg-teal-700 text-white shadow-xs"
                        : "text-slate-700 hover:bg-white hover:text-teal-800"
                    }`}
                  >
                    {lang.nativeLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
