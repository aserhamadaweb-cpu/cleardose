"use client";

import { useRef, useState } from "react";
import {
  Camera,
  Upload,
  HeartPulse,
  ShieldAlert,
  Baby,
  Sparkles,
  FileText,
  Lock,
  ArrowRight,
} from "lucide-react";
import type { UIStrings } from "@/lib/i18n";
import type { SamplePrescription } from "@/types/prescription";

interface UploadZoneProps {
  t: UIStrings;
  isLoading: boolean;
  onImageSelected: (file: File) => void;
  onTextSubmitted: (text: string) => void;
  onSampleSelected: (sampleId: SamplePrescription["id"]) => void;
}

export function UploadZone({
  t,
  isLoading,
  onImageSelected,
  onTextSubmitted,
  onSampleSelected,
}: UploadZoneProps) {
  const [mode, setMode] = useState<"photo" | "text">("photo");
  const [rxText, setRxText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || isLoading) return;
    const file = files[0];
    if (!file.type.startsWith("image/")) return;
    onImageSelected(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isLoading) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = rxText.trim();
    if (!cleaned || isLoading) return;
    onTextSubmitted(cleaned);
  };

  const sampleButtons: Array<{
    id: SamplePrescription["id"];
    title: string;
    desc: string;
    imageUrl: string;
    icon: typeof HeartPulse;
    accentClasses: string;
    iconClasses: string;
  }> = [
    {
      id: "bp-cholesterol",
      title: t.sample1Title,
      desc: t.sample1Desc,
      imageUrl: "/samples/sample-bp-cholesterol.jpg",
      icon: HeartPulse,
      accentClasses:
        "border-teal-200 bg-white hover:border-teal-500 hover:bg-teal-50/40",
      iconClasses: "bg-teal-100 text-teal-800",
    },
    {
      id: "diabetes-interaction",
      title: t.sample2Title,
      desc: t.sample2Desc,
      imageUrl: "/samples/sample-diabetes-interaction.jpg",
      icon: ShieldAlert,
      accentClasses:
        "border-amber-300 bg-amber-50/30 hover:border-red-500 hover:bg-red-50/30",
      iconClasses: "bg-red-100 text-red-700",
    },
    {
      id: "pediatric-antibiotic",
      title: t.sample3Title,
      desc: t.sample3Desc,
      imageUrl: "/samples/sample-pediatric-antibiotic.jpg",
      icon: Baby,
      accentClasses:
        "border-sky-200 bg-white hover:border-sky-500 hover:bg-sky-50/40",
      iconClasses: "bg-sky-100 text-sky-800",
    },
  ];

  return (
    <section className="no-print space-y-7" aria-label={t.uploadTitle}>
      {/* Dual-Mode Input Card (Photo Upload OR Paste/Type Rx) */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-8">
        {/* Mode Switcher Tabs */}
        <div className="mb-6 flex justify-center">
          <div
            role="tablist"
            className="inline-flex rounded-2xl border border-slate-200 bg-slate-100/90 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "photo"}
              onClick={() => setMode("photo")}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all sm:px-5 ${
                mode === "photo"
                  ? "bg-white text-teal-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {t.photoTabLabel}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "text"}
              onClick={() => setMode("text")}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all sm:px-5 ${
                mode === "text"
                  ? "bg-white text-teal-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              {t.textTabLabel}
            </button>
          </div>
        </div>

        {mode === "photo" ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative rounded-2xl border-2 border-dashed p-6 text-center transition-all sm:p-9 ${
              isDragging
                ? "border-teal-600 bg-teal-50/80 shadow-md"
                : "border-teal-300/90 bg-teal-50/20 hover:border-teal-500"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = "";
              }}
            />

            <div className="mx-auto flex max-w-xl flex-col items-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-200">
                <Upload className="h-8 w-8" aria-hidden="true" />
              </div>

              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                {t.uploadTitle}
              </h2>
              <p className="mt-2 text-base text-slate-600">
                {t.uploadSubtitle}
              </p>

              <div className="mt-6 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-teal-700 px-7 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Upload className="h-5 w-5" aria-hidden="true" />
                  {t.uploadButton}
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl border-2 border-teal-700 bg-white px-7 py-3 text-base font-bold text-teal-800 transition-colors hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  {t.cameraButton}
                </button>
              </div>

              <p className="mt-4 text-sm text-slate-500">{t.uploadFormats}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleTextSubmit} className="mx-auto max-w-2xl space-y-4">
            <textarea
              rows={4}
              value={rxText}
              onChange={(e) => setRxText(e.target.value)}
              placeholder={t.pastePlaceholder}
              disabled={isLoading}
              className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50/50 p-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading || !rxText.trim()}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-teal-700 px-7 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {t.decodeTextButton}
                <ArrowRight
                  className="h-5 w-5 rtl:rotate-180"
                  aria-hidden="true"
                />
              </button>
            </div>
          </form>
        )}

        {/* Privacy Assurance Pill */}
        <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs font-medium text-slate-500 sm:text-sm">
          <Lock className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          <span>{t.privacyBadge}</span>
        </div>
      </div>

      {/* 3 Instant Sample Prescriptions */}
      <div className="space-y-3">
        <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600">
          <Sparkles className="h-4 w-4 text-teal-600" aria-hidden="true" />
          <span>{t.orTrySample}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {sampleButtons.map((sample) => {
            const Icon = sample.icon;
            return (
              <button
                key={sample.id}
                type="button"
                disabled={isLoading}
                onClick={() => onSampleSelected(sample.id)}
                className={`group flex flex-col overflow-hidden rounded-2xl border-2 text-start shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60 ${sample.accentClasses}`}
              >
                {/* Real Pill-Bottle Sample Photo Thumbnail */}
                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sample.imageUrl}
                    alt={sample.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    className={`absolute top-2.5 end-2.5 flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ${sample.iconClasses}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-base font-bold text-slate-900 group-hover:text-teal-900">
                    {sample.title}
                  </div>
                  <div className="mt-1 text-sm leading-snug text-slate-600">
                    {sample.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Evidence-Backed Public Health Impact Strip */}
      <div className="rounded-3xl border border-slate-200/90 bg-white/80 p-5 sm:p-6">
        <h3 className="mb-4 text-center text-xs font-extrabold uppercase tracking-wider text-teal-800">
          {t.evidenceTitle}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {t.evidenceStats.map((item) => (
            <div
              key={item.stat}
              className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-center"
            >
              <div className="text-2xl font-extrabold text-teal-800 sm:text-3xl">
                {item.stat}
              </div>
              <p className="mt-1 text-sm font-medium leading-snug text-slate-700">
                {item.label}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-slate-500">
                {item.source}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
