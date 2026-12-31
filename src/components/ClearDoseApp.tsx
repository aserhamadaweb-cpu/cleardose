"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Award, Camera, ShieldCheck, Volume2 } from "lucide-react";
import { getLanguageMeta, TRANSLATIONS } from "@/lib/i18n";
import { optimizePrescriptionImage } from "@/lib/image-optimize";
import { getSampleById } from "@/lib/samples";
import type {
  DecodedPrescription,
  LanguageCode,
  SamplePrescription,
} from "@/types/prescription";
import { Header } from "./Header";
import { UploadZone } from "./UploadZone";
import { ScheduleView } from "./ScheduleView";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { DisclaimerBanner } from "./DisclaimerBanner";

type ActiveSource =
  | {
      kind: "sample";
      sampleId: SamplePrescription["id"];
      imageBase64?: string;
      mimeType?: string;
      previewUrl: string;
    }
  | { kind: "text"; prescriptionText: string }
  | { kind: "image"; imageBase64: string; mimeType: string; previewUrl: string }
  | null;

export function ClearDoseApp() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [largeText, setLargeText] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [prescription, setPrescription] = useState<DecodedPrescription | null>(
    null
  );
  const [activeSource, setActiveSource] = useState<ActiveSource>(null);
  const abortRef = useRef<AbortController | null>(null);

  const langMeta = getLanguageMeta(language);
  const t = TRANSLATIONS[language];

  // Sync HTML dir, lang, and Large Text accessibility class
  useEffect(() => {
    document.documentElement.dir = langMeta.dir;
    document.documentElement.lang = langMeta.code;
  }, [langMeta]);

  useEffect(() => {
    document.documentElement.classList.toggle("large-text-mode", largeText);
  }, [largeText]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const runDecode = useCallback(
    async (source: NonNullable<ActiveSource>, targetLang: LanguageCode) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const payload =
          source.kind === "sample"
            ? {
                sampleId: source.sampleId,
                imageBase64: source.imageBase64,
                mimeType: source.mimeType,
                language: targetLang,
              }
            : source.kind === "text"
              ? {
                  prescriptionText: source.prescriptionText,
                  language: targetLang,
                }
              : {
                  imageBase64: source.imageBase64,
                  mimeType: source.mimeType,
                  language: targetLang,
                };

        const response = await fetch("/api/decode", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        const data = (await response.json()) as DecodedPrescription & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error || TRANSLATIONS[targetLang].errorFallback);
        }

        if (!controller.signal.aborted) {
          setPrescription(data);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const fallback = TRANSLATIONS[targetLang].errorFallback;
        setErrorMessage(err instanceof Error ? err.message : fallback);
        setPrescription(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  const handleImageSelected = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Please choose an image smaller than 10 MB.");
      return;
    }

    try {
      const { dataUrl, mimeType } = await optimizePrescriptionImage(file);
      const source: NonNullable<ActiveSource> = {
        kind: "image",
        imageBase64: dataUrl,
        mimeType,
        previewUrl: dataUrl,
      };
      setActiveSource(source);
      await runDecode(source, language);
    } catch {
      setErrorMessage(t.errorFallback);
    }
  };

  const handleTextSubmitted = async (prescriptionText: string) => {
    const source: NonNullable<ActiveSource> = {
      kind: "text",
      prescriptionText,
    };
    setActiveSource(source);
    await runDecode(source, language);
  };

  const handleSampleSelected = async (sampleId: SamplePrescription["id"]) => {
    const sample = getSampleById(sampleId);
    const previewUrl = sample?.imageUrl ?? "";
    let imageBase64: string | undefined;
    let mimeType: string | undefined;

    // Load the real sample pharmacy bottle photo so Gemini Vision decodes the actual image
    if (previewUrl) {
      try {
        const res = await fetch(previewUrl);
        if (res.ok) {
          const blob = await res.blob();
          const file = new File([blob], `${sampleId}.jpg`, {
            type: blob.type || "image/jpeg",
          });
          const optimized = await optimizePrescriptionImage(file);
          imageBase64 = optimized.dataUrl;
          mimeType = optimized.mimeType;
        }
      } catch {
        // Fallback to sampleId text decoding if image fetch fails
      }
    }

    const source: NonNullable<ActiveSource> = {
      kind: "sample",
      sampleId,
      imageBase64,
      mimeType,
      previewUrl,
    };
    setActiveSource(source);
    await runDecode(source, language);
  };

  const handleLanguageChange = async (newLang: LanguageCode) => {
    if (newLang === language) return;
    setLanguage(newLang);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (activeSource) {
      await runDecode(activeSource, newLang);
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPrescription(null);
    setActiveSource(null);
    setErrorMessage(null);
  };

  return (
    <div dir={langMeta.dir} className="flex min-h-screen flex-col">
      <Header
        language={language}
        onLanguageChange={handleLanguageChange}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((v) => !v)}
        t={t}
        disabled={isLoading}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {/* Hero Intro & 3-Step How It Works Strip (hidden once schedule is shown or when printing) */}
        {!prescription && !isLoading && (
          <div className="no-print mx-auto mb-8 max-w-4xl text-center">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/90 px-3.5 py-1 text-xs font-bold text-teal-900 shadow-2xs sm:text-sm">
              <Award className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>{t.hackathonBadge}</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {t.heroTitle}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">
              {t.heroSubtitle}
            </p>

            {/* 3-Step Visual Strip */}
            <div className="mt-6 grid grid-cols-1 gap-3 text-start sm:grid-cols-3">
              {t.howItWorksSteps.map((step, idx) => {
                const StepIcon =
                  idx === 0 ? Camera : idx === 1 ? ShieldCheck : Volume2;
                return (
                  <div
                    key={step.title}
                    className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 shadow-2xs"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <StepIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {step.title}
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-slate-600">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="no-print mb-6 flex items-start gap-3 rounded-2xl border-2 border-red-300 bg-red-50 p-4 text-red-950"
          >
            <AlertCircle
              className="mt-0.5 h-6 w-6 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-extrabold">{t.errorTitle}</h2>
              <p className="mt-1 text-sm leading-relaxed sm:text-base">
                {errorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Main Content Switcher */}
        {isLoading ? (
          <LoadingSkeleton t={t} />
        ) : prescription ? (
          <ScheduleView
            prescription={prescription}
            language={language}
            t={t}
            uploadedPreviewUrl={
              activeSource?.kind === "image" || activeSource?.kind === "sample"
                ? activeSource.previewUrl
                : null
            }
            originalRxText={
              activeSource?.kind === "sample"
                ? getSampleById(activeSource.sampleId)?.rawPrescriptionText
                : activeSource?.kind === "text"
                  ? activeSource.prescriptionText
                  : undefined
            }
            onReset={handleReset}
          />
        ) : (
          <UploadZone
            t={t}
            isLoading={isLoading}
            onImageSelected={handleImageSelected}
            onTextSubmitted={handleTextSubmitted}
            onSampleSelected={handleSampleSelected}
          />
        )}
      </main>

      <DisclaimerBanner t={t} language={language} />
    </div>
  );
}
