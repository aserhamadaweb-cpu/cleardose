"use client";

import { Loader2 } from "lucide-react";
import type { UIStrings } from "@/lib/i18n";

export function LoadingSkeleton({ t }: { t: UIStrings }) {
  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-col items-center justify-center py-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-200">
          <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-slate-900 sm:text-2xl">
          {t.decodingTitle}
        </h2>
        <p className="mt-1.5 max-w-md text-base text-slate-600">
          {t.decodingSubtitle}
        </p>
      </div>

      {/* 3-Column Visual Schedule Skeleton */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {["bg-amber-100/70", "bg-sky-100/70", "bg-indigo-100/70"].map(
          (headerTint, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
            >
              <div className={`h-16 animate-pulse ${headerTint}`} />
              <div className="space-y-3 p-4">
                <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
                <div className="h-24 animate-pulse rounded-2xl bg-slate-100/70" />
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}
