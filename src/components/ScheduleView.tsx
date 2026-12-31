"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Sun,
  CloudSun,
  Moon,
  Utensils,
  Clock,
  CheckCircle2,
  Circle,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Volume2,
  Square,
  Printer,
  RotateCcw,
  Info,
  Pill,
  ExternalLink,
  CalendarPlus,
  Share2,
  Check,
  MessageSquareHeart,
  FileSearch,
  Sparkles,
  ZoomIn,
} from "lucide-react";
import { getMedicationReferenceLinks } from "@/lib/clinical-knowledge";
import { getLanguageMeta, type UIStrings } from "@/lib/i18n";
import {
  buildCaregiverShareText,
  buildPharmacistQuestions,
  extractDecodedShorthandTerms,
  generateScheduleIcs,
} from "@/lib/schedule-helpers";
import type {
  DecodedMedication,
  DecodedPrescription,
  FoodInstruction,
  LanguageCode,
  TimeOfDay,
} from "@/types/prescription";

interface ScheduleViewProps {
  prescription: DecodedPrescription;
  language: LanguageCode;
  t: UIStrings;
  uploadedPreviewUrl?: string | null;
  originalRxText?: string;
  onReset: () => void;
}

const TIME_BLOCKS: Array<{
  key: TimeOfDay;
  icon: typeof Sun;
  headerBg: string;
  borderColor: string;
  iconBg: string;
  badgeBg: string;
}> = [
  {
    key: "morning",
    icon: Sun,
    headerBg: "bg-amber-50 border-b border-amber-200 text-amber-950",
    borderColor: "border-amber-200/90",
    iconBg: "bg-amber-200/80 text-amber-900",
    badgeBg: "bg-amber-100 text-amber-900",
  },
  {
    key: "afternoon",
    icon: CloudSun,
    headerBg: "bg-sky-50 border-b border-sky-200 text-sky-950",
    borderColor: "border-sky-200/90",
    iconBg: "bg-sky-200/80 text-sky-900",
    badgeBg: "bg-sky-100 text-sky-900",
  },
  {
    key: "night",
    icon: Moon,
    headerBg: "bg-indigo-50 border-b border-indigo-200 text-indigo-950",
    borderColor: "border-indigo-200/90",
    iconBg: "bg-indigo-200/80 text-indigo-900",
    badgeBg: "bg-indigo-100 text-indigo-900",
  },
];

function getTodayStorageKey(): string {
  const now = new Date();
  return `cleardose-taken-${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function getDoseKey(blockKey: TimeOfDay, med: DecodedMedication): string {
  const slug = `${med.name}-${med.strength}`
    .toLowerCase()
    .replace(/\s+/g, "-")
    .trim();
  return `${blockKey}::${slug}`;
}

function FoodBadge({
  instruction,
  label,
}: {
  instruction: FoodInstruction;
  label: string;
}) {
  if (instruction === "with_food") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900 sm:text-sm">
        <Utensils className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (instruction === "empty_stomach") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-950 sm:text-sm">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 sm:text-sm">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

function buildSpeechChunks(
  prescription: DecodedPrescription,
  t: UIStrings
): string[] {
  const chunks: string[] = [t.speechIntro];

  if (prescription.summary) {
    chunks.push(prescription.summary);
  }

  if (prescription.interactions.length > 0) {
    chunks.push(t.speechWarningIntro);
    for (const warning of prescription.interactions) {
      chunks.push(`${warning.title}. ${warning.description} ${warning.action}`);
    }
  }

  for (const block of TIME_BLOCKS) {
    const meds = prescription.medications.filter((m) =>
      m.timesOfDay.includes(block.key)
    );
    if (meds.length === 0) continue;

    chunks.push(`${t.times[block.key].title}:`);
    for (const med of meds) {
      const foodText = t.food[med.foodInstruction];
      const medSentence = [
        `${med.name} ${med.strength}.`,
        `${med.dosageInstruction}.`,
        med.asNeeded ? `${t.asNeededBadge}.` : "",
        `${foodText}.`,
        `${med.purpose}.`,
        med.specialNote ? `${med.specialNote}.` : "",
      ]
        .filter(Boolean)
        .join(" ");
      chunks.push(medSentence);
    }
  }

  chunks.push(t.speechOutro);
  return chunks;
}

export function ScheduleView({
  prescription,
  language,
  t,
  uploadedPreviewUrl,
  originalRxText,
  onReset,
}: ScheduleViewProps) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showOriginalRx, setShowOriginalRx] = useState(false);
  const [speechRate, setSpeechRate] = useState<0.8 | 1.0>(0.8);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const speechSessionRef = useRef(0);

  const [takenMap, setTakenMap] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(getTodayStorageKey());
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  // Pre-warm voices asynchronously (fixes Chrome/Edge empty getVoices() on first click)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      voicesRef.current = synth.getVoices();
    };
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => {
      synth.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  // Stop speech when component unmounts or language/prescription changes
  useEffect(() => {
    return () => {
      speechSessionRef.current += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [prescription, language]);

  const speakChunks = (chunks: string[], id: string) => {
    setSpeechError(null);
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeechError(t.speechUnsupported);
      return;
    }

    const synth = window.speechSynthesis;
    if (speakingId === id) {
      speechSessionRef.current += 1;
      synth.cancel();
      setSpeakingId(null);
      return;
    }

    const sessionId = ++speechSessionRef.current;
    synth.cancel();

    const langMeta = getLanguageMeta(language);
    const availableVoices =
      voicesRef.current.length > 0 ? voicesRef.current : synth.getVoices();
    const langPrefix = langMeta.code.toLowerCase();
    const matchedVoice =
      availableVoices.find((v) =>
        v.lang.toLowerCase().startsWith(langMeta.speechLang.toLowerCase())
      ) ??
      availableVoices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

    setSpeakingId(id);

    // Queue short chunks sequentially so Chrome/Edge never silently stalls on long scripts
    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = langMeta.speechLang;
      utterance.rate = speechRate;
      utterance.pitch = 1.0;
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      if (index === chunks.length - 1) {
        utterance.onend = () => {
          if (speechSessionRef.current === sessionId) {
            setSpeakingId(null);
          }
        };
      }
      utterance.onerror = () => {
        if (speechSessionRef.current === sessionId) {
          setSpeakingId(null);
        }
      };

      synth.speak(utterance);
    });
  };

  const handleToggleFullSpeech = () => {
    const chunks = buildSpeechChunks(prescription, t);
    speakChunks(chunks, "full-schedule");
  };

  const handleSpeakSingleMed = (med: DecodedMedication, blockKey: TimeOfDay) => {
    const chunk = [
      `${t.times[blockKey].title}.`,
      `${med.name} ${med.strength}.`,
      `${med.dosageInstruction}.`,
      med.asNeeded ? `${t.asNeededBadge}.` : "",
      `${t.food[med.foodInstruction]}.`,
      `${med.purpose}.`,
      med.specialNote ? `${med.specialNote}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
    speakChunks([chunk], getDoseKey(blockKey, med));
  };

  const handleToggleTaken = (doseKey: string) => {
    setTakenMap((prev) => {
      const next = { ...prev, [doseKey]: !prev[doseKey] };
      try {
        window.localStorage.setItem(getTodayStorageKey(), JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handleDownloadCalendar = () => {
    const ics = generateScheduleIcs(prescription, t);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cleardose-medication-schedule.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyForFamily = async () => {
    const text = buildCaregiverShareText(prescription, t);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const groupedByTime: Record<TimeOfDay, DecodedMedication[]> = useMemo(
    () => ({
      morning: prescription.medications.filter((m) =>
        m.timesOfDay.includes("morning")
      ),
      afternoon: prescription.medications.filter((m) =>
        m.timesOfDay.includes("afternoon")
      ),
      night: prescription.medications.filter((m) =>
        m.timesOfDay.includes("night")
      ),
    }),
    [prescription.medications]
  );

  // Only scheduled (non-PRN) doses count toward the mandatory daily adherence target
  const scheduledDoseKeys = useMemo(() => {
    const keys: string[] = [];
    for (const block of TIME_BLOCKS) {
      for (const med of groupedByTime[block.key]) {
        if (!med.asNeeded) {
          keys.push(getDoseKey(block.key, med));
        }
      }
    }
    return keys;
  }, [groupedByTime]);

  const takenCount = scheduledDoseKeys.filter((k) => takenMap[k]).length;
  const totalDoses = scheduledDoseKeys.length;
  const progressPct =
    totalDoses > 0 ? Math.round((takenCount / totalDoses) * 100) : 0;

  const pharmacistQuestions = useMemo(
    () => buildPharmacistQuestions(prescription, language),
    [prescription, language]
  );

  const decodedTerms = useMemo(
    () => extractDecodedShorthandTerms(prescription),
    [prescription]
  );

  const hasOriginalPreview = Boolean(originalRxText || uploadedPreviewUrl);

  const isReadingAll = speakingId === "full-schedule";

  return (
    <section className="print-card-container space-y-6">
      {/* Print-only Fridge Card Header with Patient & Pharmacy Fill-In Lines */}
      <div className="print-only space-y-2 border-b-2 border-teal-700 pb-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-teal-900">
              {t.fridgeCardHeader}
            </h1>
            <p className="text-sm text-slate-700">{t.fridgeCardSubheader}</p>
          </div>
          <div className="text-end text-xs font-semibold text-slate-600">
            {new Date().toLocaleDateString()}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-1 text-xs font-bold text-slate-800">
          <div className="border-b border-slate-400 pb-1">
            {t.printPatientName}
          </div>
          <div className="border-b border-slate-400 pb-1">
            {t.printPharmacyPhone}
          </div>
        </div>
      </div>

      {/* Screen Header, Daily Progress & Action Controls */}
      <div className="no-print flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {t.scheduleTitle}
              </h2>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold text-teal-800 ring-1 ring-teal-200">
                {t.medicationCount(prescription.medications.length)}
              </span>
            </div>
            {prescription.summary && (
              <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
                {prescription.summary}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200/80">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                {t.clinicalVerifiedBadge}
              </span>
              {decodedTerms.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900 ring-1 ring-teal-200/80">
                  <Sparkles className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  {t.jargonDecodedBadge(decodedTerms)}
                </span>
              )}
              {hasOriginalPreview && (
                <button
                  type="button"
                  onClick={() => setShowOriginalRx((v) => !v)}
                  aria-expanded={showOriginalRx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900"
                >
                  <FileSearch className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  {showOriginalRx ? t.hideOriginalRx : t.viewOriginalRx}
                </button>
              )}
              {prescription.demoMode && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  <Info className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  {t.demoModeBadge}
                </span>
              )}
            </div>
          </div>

          {uploadedPreviewUrl && (
            <button
              type="button"
              onClick={() => setShowOriginalRx((v) => !v)}
              title={showOriginalRx ? t.hideOriginalRx : t.viewOriginalRx}
              className="group relative shrink-0 overflow-hidden rounded-xl border-2 border-slate-200 transition-all hover:border-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={uploadedPreviewUrl}
                alt={t.imagePreviewLabel}
                className="h-20 w-24 object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <span className="absolute bottom-1 end-1 flex h-6 w-6 items-center justify-center rounded-md bg-slate-900/75 text-white">
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>

        {/* Collapsible "Before vs. After" Original Prescription Preview */}
        {showOriginalRx && hasOriginalPreview && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
              {t.originalRxTitle}
            </p>
            {originalRxText && (
              <pre
                dir="ltr"
                className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-800 sm:text-sm"
              >
                {originalRxText}
              </pre>
            )}
            {uploadedPreviewUrl && (
              <div className="mt-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={uploadedPreviewUrl}
                  alt={t.imagePreviewLabel}
                  className="max-h-72 rounded-xl border border-slate-200 object-contain"
                />
              </div>
            )}
          </div>
        )}

        {/* Interactive Daily Adherence Progress Bar (scheduled doses only) */}
        {totalDoses > 0 && (
          <div className="rounded-2xl border border-teal-100 bg-teal-50/50 px-4 py-3">
            <div className="mb-1.5 flex items-center justify-between text-sm font-bold text-teal-950">
              <span>{t.progressLabel(takenCount, totalDoses)}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-teal-100">
              <div
                className="h-full rounded-full bg-teal-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Primary & Secondary Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleToggleFullSpeech}
            className={`inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-base font-bold shadow-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 sm:flex-none ${
              isReadingAll
                ? "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600"
                : "bg-teal-700 text-white hover:bg-teal-800 focus-visible:outline-teal-700"
            }`}
          >
            {isReadingAll ? (
              <>
                <Square className="h-5 w-5 fill-current" aria-hidden="true" />
                {t.stopReading}
              </>
            ) : (
              <>
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                {t.listenAloud}
              </>
            )}
          </button>

          {/* Voice Speed Toggle (Slow 0.8x / Normal 1.0x) */}
          <div className="inline-flex min-h-[50px] items-center rounded-2xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setSpeechRate(0.8)}
              aria-pressed={speechRate === 0.8}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                speechRate === 0.8
                  ? "bg-white text-teal-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.voiceSpeedSlow}
            </button>
            <button
              type="button"
              onClick={() => setSpeechRate(1.0)}
              aria-pressed={speechRate === 1.0}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                speechRate === 1.0
                  ? "bg-white text-teal-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.voiceSpeedNormal}
            </button>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 transition-colors hover:border-teal-700 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:text-base"
          >
            <Printer className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            {t.printFridgeCard}
          </button>

          <button
            type="button"
            onClick={handleDownloadCalendar}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            {t.downloadCalendar}
          </button>

          <button
            type="button"
            onClick={handleCopyForFamily}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span className="text-emerald-700">{t.copiedSchedule}</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                {t.shareCaregiver}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:ms-auto sm:text-base"
          >
            <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            {t.newPrescription}
          </button>
        </div>

        {speechError && (
          <p className="text-sm font-medium text-amber-800" role="status">
            {speechError}
          </p>
        )}
      </div>

      {/* Prominent Red/Amber Pharmacist Warning Banner */}
      {prescription.interactions.length > 0 && (
        <div className="space-y-3" role="alert" aria-live="assertive">
          {prescription.interactions.map((warning, idx) => {
            const isHigh = warning.severity === "high";
            return (
              <div
                key={`${warning.title}-${idx}`}
                className={`print-avoid-break rounded-2xl border-2 p-5 shadow-xs ${
                  isHigh
                    ? "border-red-500 bg-red-50 text-red-950"
                    : "border-amber-500 bg-amber-50 text-amber-950"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isHigh
                        ? "bg-red-600 text-white"
                        : "bg-amber-500 text-white"
                    }`}
                  >
                    {isHigh ? (
                      <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide ${
                          isHigh
                            ? "bg-red-600 text-white"
                            : "bg-amber-600 text-white"
                        }`}
                      >
                        {isHigh ? t.warningHighBadge : t.warningModerateBadge}
                      </span>
                      <span className="text-sm font-bold opacity-85">
                        {t.warningBannerTitle}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold">{warning.title}</h3>

                    {warning.medicationsInvolved.length > 0 && (
                      <p className="text-sm font-bold">
                        {t.warningMedicationsLabel}{" "}
                        <span className="underline decoration-2 underline-offset-2">
                          {warning.medicationsInvolved.join(" + ")}
                        </span>
                      </p>
                    )}

                    <p className="text-base leading-relaxed">
                      {warning.description}
                    </p>

                    <div
                      className={`rounded-xl px-4 py-2.5 text-base font-bold ${
                        isHigh
                          ? "bg-red-100/90 text-red-950"
                          : "bg-amber-100/90 text-amber-950"
                      }`}
                    >
                      {warning.action}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3 Color-Coded Visual Daily Time Blocks */}
      <div className="print-schedule-grid grid grid-cols-1 gap-5 lg:grid-cols-3">
        {TIME_BLOCKS.map((block) => {
          const Icon = block.icon;
          const meds = groupedByTime[block.key];
          const timeStrings = t.times[block.key];

          return (
            <div
              key={block.key}
              className={`flex flex-col overflow-hidden rounded-3xl border-2 bg-white shadow-xs ${block.borderColor}`}
            >
              {/* Time Block Header */}
              <div className={`px-5 py-4 ${block.headerBg}`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${block.iconBg}`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold leading-tight">
                        {timeStrings.title}
                      </h3>
                      <p className="text-xs font-medium opacity-80 sm:text-sm">
                        {timeStrings.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${block.badgeBg}`}
                  >
                    {meds.length}
                  </span>
                </div>
              </div>

              {/* Medication Cards List */}
              <div className="flex flex-1 flex-col gap-3.5 p-4">
                {meds.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-sm font-medium text-slate-500">
                    {timeStrings.empty}
                  </div>
                ) : (
                  meds.map((med) => {
                    const doseKey = getDoseKey(block.key, med);
                    const isTaken = Boolean(takenMap[doseKey]);
                    const isThisSpeaking = speakingId === doseKey;

                    return (
                      <article
                        key={doseKey}
                        className={`print-avoid-break rounded-2xl border p-4 transition-all ${
                          isTaken
                            ? "border-emerald-300 bg-emerald-50/40"
                            : "border-slate-200 bg-slate-50/50 hover:border-teal-300 hover:bg-white"
                        }`}
                      >
                        {/* Drug Name, Strength & Per-Card Speaker */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Pill
                              className="h-5 w-5 shrink-0 text-teal-700"
                              aria-hidden="true"
                            />
                            <h4 className="text-lg font-extrabold text-slate-900">
                              {med.name}
                            </h4>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {med.strength && (
                              <span className="rounded-lg bg-slate-200/80 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                                {med.strength}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleSpeakSingleMed(med, block.key)}
                              aria-label={t.speakCardLabel}
                              title={t.speakCardLabel}
                              className={`no-print inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                                isThisSpeaking
                                  ? "border-red-500 bg-red-600 text-white"
                                  : "border-slate-200 bg-white text-teal-700 hover:border-teal-400 hover:bg-teal-50"
                              }`}
                            >
                              {isThisSpeaking ? (
                                <Square
                                  className="h-3.5 w-3.5 fill-current"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Volume2
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Pill Count / Dosage */}
                        <div className="mt-2.5 rounded-xl bg-teal-50/90 px-3.5 py-2 text-base font-extrabold text-teal-950 ring-1 ring-teal-200/70">
                          {med.dosageInstruction}
                        </div>

                        {/* Food Badge, Optional PRN Badge & Mark Taken Toggle */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <FoodBadge
                              instruction={med.foodInstruction}
                              label={t.food[med.foodInstruction]}
                            />
                            {med.asNeeded && (
                              <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-900">
                                {t.asNeededBadge}
                              </span>
                            )}
                          </div>
                          {!med.asNeeded && (
                            <button
                              type="button"
                              onClick={() => handleToggleTaken(doseKey)}
                              aria-pressed={isTaken}
                              className={`no-print inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                                isTaken
                                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                  : "border border-slate-300 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-800"
                              }`}
                            >
                              {isTaken ? (
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              {isTaken ? t.markedTaken : t.markTaken}
                            </button>
                          )}
                        </div>

                        {/* Plain-Language Purpose */}
                        <p className="mt-3 text-base leading-snug text-slate-800">
                          <span className="font-bold text-slate-600">
                            {t.purposeLabel}{" "}
                          </span>
                          {med.purpose}
                        </p>

                        {/* Optional Food / Timing Note */}
                        {med.foodNote && (
                          <p className="mt-1.5 text-sm text-slate-600">
                            {med.foodNote}
                          </p>
                        )}

                        {/* Optional Special Tip */}
                        {med.specialNote && (
                          <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-sm font-semibold text-amber-950">
                            <span className="font-bold">{t.noteLabel} </span>
                            {med.specialNote}
                          </div>
                        )}

                        {/* Original Shorthand & NIH Reference Link (screen only) */}
                        <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs">
                          {med.originalShorthand ? (
                            <p className="text-slate-500">
                              <span className="font-semibold">
                                {t.shorthandLabel}{" "}
                              </span>
                              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">
                                {med.originalShorthand}
                              </code>
                            </p>
                          ) : (
                            <span />
                          )}
                          <div className="flex flex-wrap items-center gap-3">
                            <a
                              href={
                                getMedicationReferenceLinks(med.name)
                                  .medlinePlusUrl
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900 hover:underline"
                            >
                              {t.verifyMedlineLabel}
                              <ExternalLink
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </a>
                            <a
                              href={
                                getMedicationReferenceLinks(med.name).dailyMedUrl
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-teal-800 hover:underline"
                            >
                              FDA DailyMed
                              <ExternalLink
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </a>
                          </div>
                        </div>

                        {/* Print-only 7-day fridge check-off boxes */}
                        <div className="print-only mt-3 border-t border-slate-300 pt-2">
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-700">
                            <span>{t.fridgeCardChecklist}:</span>
                            <div className="flex gap-1.5">
                              {["M", "T", "W", "T", "F", "S", "S"].map(
                                (day, i) => (
                                  <span
                                    key={`${day}-${i}`}
                                    className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-500 text-[9px]"
                                  >
                                    {day}
                                  </span>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Auto-Generated "Questions to Ask Your Pharmacist" Card */}
      {pharmacistQuestions.length > 0 && (
        <div className="no-print rounded-3xl border border-teal-200/80 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {t.pharmacistQuestionsTitle}
            </h3>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {pharmacistQuestions.map((q, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3 text-sm font-medium leading-snug text-slate-800 sm:text-base"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
