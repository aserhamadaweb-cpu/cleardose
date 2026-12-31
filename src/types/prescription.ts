export type LanguageCode = "en" | "ar" | "es" | "fr";

export type TimeOfDay = "morning" | "afternoon" | "night";

export type FoodInstruction = "with_food" | "empty_stomach" | "anytime";

export type WarningSeverity = "high" | "moderate";

export interface DecodedMedication {
  id: string;
  name: string;
  strength: string;
  dosageInstruction: string;
  purpose: string;
  timesOfDay: TimeOfDay[];
  foodInstruction: FoodInstruction;
  foodNote?: string;
  originalShorthand?: string;
  specialNote?: string;
  asNeeded?: boolean;
}

export interface InteractionWarning {
  severity: WarningSeverity;
  medicationsInvolved: string[];
  title: string;
  description: string;
  action: string;
}

export interface DecodedPrescription {
  summary: string;
  medications: DecodedMedication[];
  interactions: InteractionWarning[];
  decodedLanguage: LanguageCode;
  sourceLabel?: string;
  demoMode?: boolean;
  modelUsed?: string;
  cached?: boolean;
  tokenUsage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  };
}

export interface SamplePrescription {
  id: "bp-cholesterol" | "diabetes-interaction" | "pediatric-antibiotic";
  badgeColor: "teal" | "amber" | "sky";
  hasInteractionWarning: boolean;
  imageUrl: string;
  rawPrescriptionText: string;
}
