import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const maxDuration = 30;
import {
  buildDynamicClinicalContext,
  mergeLocalClinicalSafetyChecks,
} from "@/lib/clinical-knowledge";
import {
  buildDecodeCacheKey,
  getCachedDecode,
  getInFlightDecode,
  setCachedDecode,
  setInFlightDecode,
} from "@/lib/decode-cache";
import { getFallbackSampleResult, getSampleById } from "@/lib/samples";
import type {
  DecodedMedication,
  DecodedPrescription,
  FoodInstruction,
  InteractionWarning,
  LanguageCode,
  TimeOfDay,
  WarningSeverity,
} from "@/types/prescription";

/**
 * Ordered model fallback chain optimized for lowest latency & free-tier token efficiency:
 * 1. gemini-3.1-flash-lite: fastest (~600ms-1.5s), 0 thought tokens, lowest cost
 * 2. gemini-3.5-flash-lite: fast fallback if 3.1-flash-lite is rate-limited
 * 3. gemini-helium: high-capability general fallback
 */
const MODEL_FALLBACK_CHAIN = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-helium",
] as const;

const MAX_IMAGE_BASE64_CHARS = 5_500_000; // ~4 MB decoded
const MAX_TEXT_INPUT_CHARS = 4_000;

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: "English",
  ar: "Arabic (clear Modern Standard Arabic)",
  es: "Spanish (plain everyday Spanish)",
  fr: "French (plain everyday French)",
};

const VALID_LANGUAGES = new Set<LanguageCode>(["en", "ar", "es", "fr"]);
const VALID_TIMES = new Set<TimeOfDay>(["morning", "afternoon", "night"]);
const VALID_FOOD = new Set<FoodInstruction>([
  "with_food",
  "empty_stomach",
  "anytime",
]);

/**
 * Compact JSON Schema to minimize input schema token overhead while
 * guaranteeing strict, structured output from Gemini.
 */
const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    medications: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          strength: { type: "string" },
          dosageInstruction: { type: "string" },
          purpose: { type: "string" },
          timesOfDay: {
            type: "array",
            items: { type: "string", enum: ["morning", "afternoon", "night"] },
          },
          foodInstruction: {
            type: "string",
            enum: ["with_food", "empty_stomach", "anytime"],
          },
          foodNote: { type: "string" },
          originalShorthand: { type: "string" },
          specialNote: { type: "string" },
          asNeeded: { type: "boolean" },
        },
        required: [
          "id",
          "name",
          "strength",
          "dosageInstruction",
          "purpose",
          "timesOfDay",
          "foodInstruction",
        ],
      },
    },
    interactions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          severity: { type: "string", enum: ["high", "moderate"] },
          medicationsInvolved: { type: "array", items: { type: "string" } },
          title: { type: "string" },
          description: { type: "string" },
          action: { type: "string" },
        },
        required: [
          "severity",
          "medicationsInvolved",
          "title",
          "description",
          "action",
        ],
      },
    },
  },
  required: ["summary", "medications", "interactions"],
} as const;

interface DecodeRequestBody {
  language?: string;
  imageBase64?: string;
  mimeType?: string;
  sampleId?: string;
  prescriptionText?: string;
}

function normalizeDecodedPayload(
  raw: Record<string, unknown>,
  language: LanguageCode,
  modelUsed: string,
  tokenUsage?: { inputTokens: number; outputTokens: number; totalTokens: number },
  sourceLabel?: string
): DecodedPrescription {
  const rawMeds = Array.isArray(raw.medications) ? raw.medications : [];
  const medications: DecodedMedication[] = rawMeds.map((item, index) => {
    const m = (item ?? {}) as Record<string, unknown>;
    const rawTimes = Array.isArray(m.timesOfDay) ? m.timesOfDay : [];
    const timesOfDay = rawTimes.filter((t): t is TimeOfDay =>
      VALID_TIMES.has(t as TimeOfDay)
    );
    const foodInstruction: FoodInstruction = VALID_FOOD.has(
      m.foodInstruction as FoodInstruction
    )
      ? (m.foodInstruction as FoodInstruction)
      : "anytime";

    return {
      id:
        typeof m.id === "string" && m.id.trim()
          ? m.id.trim()
          : `med-${index + 1}`,
      name: typeof m.name === "string" ? m.name.trim() : "Unknown Medication",
      strength: typeof m.strength === "string" ? m.strength.trim() : "",
      dosageInstruction:
        typeof m.dosageInstruction === "string"
          ? m.dosageInstruction.trim()
          : "",
      purpose: typeof m.purpose === "string" ? m.purpose.trim() : "",
      timesOfDay: timesOfDay.length > 0 ? timesOfDay : ["morning"],
      foodInstruction,
      foodNote:
        typeof m.foodNote === "string" && m.foodNote.trim()
          ? m.foodNote.trim()
          : undefined,
      originalShorthand:
        typeof m.originalShorthand === "string" && m.originalShorthand.trim()
          ? m.originalShorthand.trim()
          : undefined,
      specialNote:
        typeof m.specialNote === "string" && m.specialNote.trim()
          ? m.specialNote.trim()
          : undefined,
      asNeeded:
        typeof m.asNeeded === "boolean"
          ? m.asNeeded
          : /\b(PRN|as needed|only if needed|عند الحاجة|عند اللزوم|si es necesario|si besoin)\b/i.test(
              `${m.originalShorthand ?? ""} ${m.dosageInstruction ?? ""}`
            ),
    };
  });

  const rawInteractions = Array.isArray(raw.interactions)
    ? raw.interactions
    : [];
  const aiInteractions: InteractionWarning[] = rawInteractions.map((item) => {
    const w = (item ?? {}) as Record<string, unknown>;
    const severity: WarningSeverity =
      w.severity === "high" ? "high" : "moderate";
    const meds = Array.isArray(w.medicationsInvolved)
      ? w.medicationsInvolved.filter((x): x is string => typeof x === "string")
      : [];
    return {
      severity,
      medicationsInvolved: meds,
      title:
        typeof w.title === "string" ? w.title.trim() : "Drug Interaction Warning",
      description:
        typeof w.description === "string" ? w.description.trim() : "",
      action:
        typeof w.action === "string"
          ? w.action.trim()
          : "Ask your doctor or pharmacist before taking these together.",
    };
  });

  // Deterministic clinical guardrail: guarantee high-alert interactions are never missed
  const interactions = mergeLocalClinicalSafetyChecks(
    medications,
    aiInteractions,
    language
  );

  return {
    summary: typeof raw.summary === "string" ? raw.summary.trim() : "",
    medications,
    interactions,
    decodedLanguage: language,
    sourceLabel,
    demoMode: false,
    modelUsed,
    cached: false,
    tokenUsage,
  };
}

function extractJsonObject(text: string): Record<string, unknown> {
  const trimmed = text.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(unfenced) as Record<string, unknown>;
}

async function callGeminiWithFallback(
  ai: GoogleGenAI,
  systemInstruction: string,
  input:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image"; data: string; mime_type: string }
      >
) {
  let lastError: unknown = null;

  for (let i = 0; i < MODEL_FALLBACK_CHAIN.length; i++) {
    const model = MODEL_FALLBACK_CHAIN[i];
    try {
      const interaction = await ai.interactions.create({
        model,
        system_instruction: systemInstruction,
        input,
        generation_config: {
          temperature: 0.1,
          max_output_tokens: 950,
          ...(model === "gemini-helium" ? { thinking_level: "minimal" } : {}),
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESPONSE_SCHEMA as unknown as Record<string, unknown>,
        },
        store: false,
      });

      if (!interaction.output_text) {
        throw new Error(`Empty response from ${model}`);
      }

      const parsed = extractJsonObject(interaction.output_text);
      return { interaction, parsed, modelUsed: model };
    } catch (err) {
      lastError = err;
      const errObj = err as { status?: number; code?: number; message?: string };
      const status = errObj?.status ?? errObj?.code;
      const msg = errObj?.message ?? String(err);

      // Do not retry on invalid API key or client auth errors
      if (status === 401 || status === 403 || msg.includes("API_KEY_INVALID")) {
        throw err;
      }

      // Brief backoff before trying the next model in the fallback chain
      if (i < MODEL_FALLBACK_CHAIN.length - 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
  }

  throw lastError ?? new Error("All Gemini models failed to respond.");
}

export async function POST(request: Request) {
  try {
    let body: DecodeRequestBody;
    try {
      body = (await request.json()) as DecodeRequestBody;
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const language: LanguageCode = VALID_LANGUAGES.has(
      body.language as LanguageCode
    )
      ? (body.language as LanguageCode)
      : "en";

    const sample = body.sampleId ? getSampleById(body.sampleId) : undefined;
    const rawImage =
      typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
    const hasImage = rawImage.length > 0;
    const cleanedBase64 = hasImage
      ? rawImage.replace(/^data:[^;]+;base64,/, "")
      : "";

    if (hasImage && cleanedBase64.length > MAX_IMAGE_BASE64_CHARS) {
      return NextResponse.json(
        {
          error:
            "Image is too large. Please upload a photo smaller than 4 MB.",
        },
        { status: 413 }
      );
    }

    const textInput = (
      sample?.rawPrescriptionText ??
      (typeof body.prescriptionText === "string"
        ? body.prescriptionText.trim()
        : "")
    ).slice(0, MAX_TEXT_INPUT_CHARS);

    if (!hasImage && !textInput) {
      return NextResponse.json(
        { error: "Please upload a prescription photo or choose a sample." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const isKeyConfigured =
      Boolean(apiKey) && apiKey !== "your_gemini_api_key_here";

    if (!isKeyConfigured) {
      if (sample) {
        return NextResponse.json(getFallbackSampleResult(sample.id, language));
      }
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY to your .env.local file to decode uploaded photos.",
        },
        { status: 503 }
      );
    }

    // 1. Check LRU cache (0 Gemini tokens consumed on hit!)
    const cacheKey = buildDecodeCacheKey({
      language,
      sampleId: sample?.id,
      textInput: hasImage ? undefined : textInput,
      imageBase64: hasImage ? cleanedBase64 : undefined,
    });

    const cachedResult = getCachedDecode(cacheKey);
    if (cachedResult) {
      return NextResponse.json(cachedResult, {
        headers: { "X-ClearDose-Cache": "HIT" },
      });
    }

    // 2. Deduplicate concurrent identical requests (prevents double-click token waste)
    const existingPromise = getInFlightDecode(cacheKey);
    if (existingPromise) {
      const result = await existingPromise;
      return NextResponse.json(
        { ...result, cached: true },
        { headers: { "X-ClearDose-Cache": "COALESCED" } }
      );
    }

    const targetLanguageName = LANGUAGE_NAMES[language];
    const clinicalContext = buildDynamicClinicalContext(
      hasImage ? undefined : textInput
    );
    const systemInstruction = [
      `You are ClearDose, a clinical pharmacist assistant for elderly patients and caregivers.`,
      `Write all user-facing fields in ${targetLanguageName} at a simple 5th-grade reading level. Be ultra-concise (6-12 words per field) for fast reading.`,
      clinicalContext,
      `Rules: Never invent unlisted drugs. Always include all applicable timesOfDay. Set asNeeded=true for PRN drugs. Return valid JSON only.`,
    ].join("\n");

    const promptText = hasImage
      ? `Decode this prescription/pill bottle image into a daily schedule in ${targetLanguageName}.`
      : `Decode this prescription into a daily schedule in ${targetLanguageName}:\n${textInput}`;

    const ai = new GoogleGenAI({ apiKey });

    let input:
      | string
      | Array<
          | { type: "text"; text: string }
          | { type: "image"; data: string; mime_type: string }
        > = promptText;

    if (hasImage) {
      const mimeType =
        typeof body.mimeType === "string" && body.mimeType.startsWith("image/")
          ? body.mimeType
          : "image/jpeg";

      input = [
        { type: "text", text: promptText },
        {
          type: "image",
          data: cleanedBase64,
          mime_type: mimeType,
        },
      ];
    }

    const decodePromise = (async (): Promise<DecodedPrescription> => {
      const { interaction, parsed, modelUsed } = await callGeminiWithFallback(
        ai,
        systemInstruction,
        input
      );

      const usage = interaction.usage;
      const tokenUsage = usage
        ? {
            inputTokens: usage.total_input_tokens ?? 0,
            outputTokens: usage.total_output_tokens ?? 0,
            totalTokens: usage.total_tokens ?? 0,
          }
        : undefined;

      const normalized = normalizeDecodedPayload(
        parsed,
        language,
        modelUsed,
        tokenUsage,
        sample ? sample.id : undefined
      );

      setCachedDecode(cacheKey, normalized);
      return normalized;
    })();

    setInFlightDecode(cacheKey, decodePromise);
    const result = await decodePromise;

    return NextResponse.json(result, {
      headers: { "X-ClearDose-Cache": "MISS" },
    });
  } catch (error) {
    console.error("[/api/decode] Error decoding prescription:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unexpected error decoding prescription.";
    const status = message.includes("429") || message.includes("RESOURCE_EXHAUSTED")
      ? 429
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
