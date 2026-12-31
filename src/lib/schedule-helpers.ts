import type { UIStrings } from "@/lib/i18n";
import type {
  DecodedPrescription,
  LanguageCode,
  TimeOfDay,
} from "@/types/prescription";

const TIME_SLOTS: Record<TimeOfDay, { hour: number; minute: number }> = {
  morning: { hour: 8, minute: 0 },
  afternoon: { hour: 13, minute: 0 },
  night: { hour: 20, minute: 0 },
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Generates a standards-compliant recurring .ics calendar file for Morning (8 AM),
 * Afternoon (1 PM), and Night (8 PM) medication reminders.
 * Works natively on iPhone, Android, Google Calendar, and Apple Calendar (0 AI tokens).
 */
export function generateScheduleIcs(
  prescription: DecodedPrescription,
  t: UIStrings
): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = pad2(now.getMonth() + 1);
  const d = pad2(now.getDate());
  const dtStamp = `${y}${m}${d}T${pad2(now.getHours())}${pad2(now.getMinutes())}00`;

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ClearDose//Medication Schedule//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  const blocks: TimeOfDay[] = ["morning", "afternoon", "night"];

  for (const block of blocks) {
    const meds = prescription.medications.filter((med) =>
      med.timesOfDay.includes(block)
    );
    if (meds.length === 0) continue;

    const slot = TIME_SLOTS[block];
    const startStr = `${y}${m}${d}T${pad2(slot.hour)}${pad2(slot.minute)}00`;
    const endStr = `${y}${m}${d}T${pad2(slot.hour)}${pad2(slot.minute + 15)}00`;

    const summary = `ClearDose — ${t.times[block].title} (${meds
      .map((x) => x.name)
      .join(", ")})`;

    const descLines = meds.map((med) => {
      const food = t.food[med.foodInstruction];
      return `• ${med.name} ${med.strength}: ${med.dosageInstruction} (${food}) — ${med.purpose}`;
    });

    if (prescription.interactions.length > 0) {
      descLines.push(
        "",
        `⚠️ ${t.warningBannerTitle}: ${prescription.interactions
          .map((w) => `${w.title} (${w.medicationsInvolved.join(" + ")})`)
          .join("; ")}`
      );
    }

    lines.push(
      "BEGIN:VEVENT",
      `UID:cleardose-${block}-${y}${m}${d}@cleardose.app`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      "RRULE:FREQ=DAILY",
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(descLines.join("\n"))}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT5M",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcsText(summary)}`,
      "END:VALARM",
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

/**
 * Formats the decoded schedule into a clean WhatsApp/SMS-ready message
 * for caregivers and family members (0 AI tokens).
 */
export function buildCaregiverShareText(
  prescription: DecodedPrescription,
  t: UIStrings
): string {
  const lines: string[] = [
    `💊 ${t.appName} — ${t.scheduleTitle}`,
    "",
  ];

  if (prescription.summary) {
    lines.push(prescription.summary, "");
  }

  if (prescription.interactions.length > 0) {
    lines.push(`⚠️ ${t.warningBannerTitle.toUpperCase()}:`);
    for (const w of prescription.interactions) {
      lines.push(
        `- ${w.title} (${w.medicationsInvolved.join(" + ")}): ${w.action}`
      );
    }
    lines.push("");
  }

  const blockIcons: Record<TimeOfDay, string> = {
    morning: "☀️",
    afternoon: "🌤️",
    night: "🌙",
  };

  for (const block of ["morning", "afternoon", "night"] as TimeOfDay[]) {
    const meds = prescription.medications.filter((m) =>
      m.timesOfDay.includes(block)
    );
    if (meds.length === 0) continue;

    lines.push(`${blockIcons[block]} ${t.times[block].title}:`);
    for (const med of meds) {
      lines.push(
        `• ${med.name}${med.strength ? ` (${med.strength})` : ""} — ${med.dosageInstruction} [${t.food[med.foodInstruction]}] • ${med.purpose}`
      );
    }
    lines.push("");
  }

  lines.push(`ℹ️ ${t.disclaimerText}`);
  return lines.join("\n");
}

/**
 * Generates concise, actionable questions a patient or caregiver can ask
 * their pharmacist based on the decoded schedule (0 AI tokens).
 */
export function buildPharmacistQuestions(
  prescription: DecodedPrescription,
  language: LanguageCode
): string[] {
  const questions: string[] = [];
  const hasInteraction = prescription.interactions.length > 0;
  const hasWithFood = prescription.medications.some(
    (m) => m.foodInstruction === "with_food"
  );
  const hasMultipleMeds = prescription.medications.length >= 2;

  const templates: Record<
    LanguageCode,
    {
      interaction: (meds: string) => string;
      missedDose: string;
      withFood: string;
      sideEffects: string;
      together: string;
    }
  > = {
    en: {
      interaction: (meds) =>
        `Is it safe to take ${meds} together, or is there a safer alternative?`,
      missedDose:
        "What should I do if I accidentally miss a dose of any of these medications?",
      withFood:
        "How much food do I need with my 'take with food' pills — is a small snack enough?",
      sideEffects:
        "Which side effects are normal, and which ones mean I should call my doctor right away?",
      together:
        "Can I swallow all my morning or night pills at the exact same time?",
    },
    ar: {
      interaction: (meds) =>
        `هل من الآمن تناول ${meds} معاً، أم يوجد بديل أكثر أماناً؟`,
      missedDose: "ماذا أفعل إذا نسيت تناول إحدى الجرعات بالخطأ؟",
      withFood:
        "ما كمية الطعام المطلوبة مع الأدوية التي تُؤخذ مع الأكل؟ هل تكفي وجبة خفيفة؟",
      sideEffects:
        "ما الآثار الجانبية الطبيعية، وما الأعراض التي تستدعي الاتصال بالطبيب فوراً؟",
      together:
        "هل يمكنني تناول جميع أدوية الصباح أو المساء في نفس اللحظة معاً؟",
    },
    es: {
      interaction: (meds) =>
        `¿Es seguro tomar ${meds} juntos o existe una opción más segura?`,
      missedDose:
        "¿Qué debo hacer si olvido tomar una dosis por accidente?",
      withFood:
        "¿Cuánta comida necesito para las pastillas que se toman con comida? ¿Basta un bocadillo?",
      sideEffects:
        "¿Qué efectos secundarios son normales y cuáles requieren llamar al médico de inmediato?",
      together:
        "¿Puedo tomar todas mis pastillas de la mañana o de la noche al mismo tiempo?",
    },
    fr: {
      interaction: (meds) =>
        `Est-il sûr de prendre ${meds} ensemble, ou existe-t-il une alternative plus sûre ?`,
      missedDose:
        "Que dois-je faire si j'oublie accidentellement une dose ?",
      withFood:
        "Quelle quantité de nourriture faut-il pour les médicaments à prendre avec un repas ?",
      sideEffects:
        "Quels effets secondaires sont normaux et lesquels nécessitent d'appeler le médecin ?",
      together:
        "Puis-je prendre tous mes comprimés du matin ou du soir exactement en même temps ?",
    },
  };

  const tpl = templates[language];

  if (hasInteraction) {
    for (const w of prescription.interactions) {
      questions.push(tpl.interaction(w.medicationsInvolved.join(" + ")));
    }
  }
  if (hasMultipleMeds) {
    questions.push(tpl.together);
  }
  if (hasWithFood) {
    questions.push(tpl.withFood);
  }
  questions.push(tpl.missedDose, tpl.sideEffects);

  return questions.slice(0, 4);
}

const MEDICAL_ABBREVIATIONS = [
  "PO",
  "QD",
  "BID",
  "TID",
  "QID",
  "QHS",
  "QAM",
  "QPM",
  "PRN",
  "Q6H",
  "Q8H",
  "Q4H",
  "AC",
  "PC",
  "SL",
  "HTN",
  "T2DM",
] as const;

/**
 * Extracts unique medical shorthand codes decoded from the prescription (0 AI tokens).
 */
export function extractDecodedShorthandTerms(
  prescription: DecodedPrescription
): string[] {
  const combined = prescription.medications
    .map((m) => m.originalShorthand ?? "")
    .join(" ");

  const found: string[] = [];
  for (const abbr of MEDICAL_ABBREVIATIONS) {
    const regex = new RegExp(`\\b${abbr}\\b`, "i");
    if (regex.test(combined)) {
      found.push(abbr);
    }
  }
  return found;
}
