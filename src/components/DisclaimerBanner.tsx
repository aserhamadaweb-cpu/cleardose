"use client";

import { BookOpen, ExternalLink, ShieldCheck } from "lucide-react";
import { TRUSTED_MEDICAL_RESOURCES } from "@/lib/clinical-knowledge";
import type { UIStrings } from "@/lib/i18n";
import type { LanguageCode } from "@/types/prescription";

interface DisclaimerBannerProps {
  t: UIStrings;
  language: LanguageCode;
}

export function DisclaimerBanner({ t, language }: DisclaimerBannerProps) {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/90">
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-5 sm:px-6">
        {/* Trusted Medical References (screen only) */}
        <div className="no-print">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
            <BookOpen className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            <span>{t.trustedResourcesTitle}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {TRUSTED_MEDICAL_RESOURCES.map((res) => (
              <a
                key={res.name}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2.5 text-xs transition-colors hover:border-teal-400 hover:bg-teal-50/40"
              >
                <div className="flex items-center justify-between gap-1 font-bold text-slate-900 group-hover:text-teal-800">
                  <span>{res.name}</span>
                  <ExternalLink
                    className="h-3 w-3 shrink-0 text-slate-400 group-hover:text-teal-700"
                    aria-hidden="true"
                  />
                </div>
                <span className="mt-0.5 text-[11px] leading-snug text-slate-600">
                  {res.description[language]}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Safety Disclaimer */}
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 text-slate-700">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed">
            <strong className="font-bold text-slate-900">
              {t.disclaimerTitle}:{" "}
            </strong>
            {t.disclaimerText}
          </p>
        </div>

        {/* Attribution, GitHub Repo & Hackathon Credit (screen only) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs font-semibold text-slate-500">
          <span>
            Powered by{" "}
            <strong className="font-extrabold tracking-wide text-teal-800">
              ASER HAMADA
            </strong>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://github.com/aserhamadaweb-cpu/cleardose"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-bold text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 hover:text-teal-900"
            >
              <span>GitHub Repo</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span className="rounded-full bg-teal-50 px-3 py-1 font-bold text-teal-800 ring-1 ring-teal-200/70">
              HackTheCure • Devpost
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
