import type {
  DecodedMedication,
  InteractionWarning,
  LanguageCode,
} from "@/types/prescription";

/**
 * Ultra-lean base clinical reference (~145 tokens) sent on every call
 * to keep time-to-first-token (TTFT) and free-tier token usage minimal.
 */
export const BASE_CLINICAL_REFERENCE = `
SHORTHAND (ISMP/USP): PO=by mouth, QD=1x/day, BID=2x/day(morning+night), TID=3x/day(morning+afternoon+night), QID=4x/day, QHS=bedtime(night), QAM=morning, QPM=evening, PRN=only if needed(asNeeded:true), AC=before meals(empty_stomach), PC/c food=with_food, tsp=5mL, gtt=drops, SL=under tongue, HTN=blood pressure, T2DM=diabetes, HLD=cholesterol.
HIGH-ALERT CHECKS (FDA/Beers): Flag Anticoagulants+NSAIDs(bleeding), Opioids+Benzos(breathing), ACEi/ARB+Spironolactone/K+/full-dose NSAIDs(kidney/K+; low-dose Aspirin 81mg with ACEi is clinically safe—do NOT flag), Duplicate NSAIDs/Acetaminophen(overdose), Statins+Clarithromycin(muscle), SSRIs+Tramadol/MAOIs(serotonin), Lithium+NSAIDs(toxicity), Digoxin+Amiodarone(toxicity).
`.trim();

/**
 * Targeted clinical pearls dynamically appended ONLY when matching drugs appear
 * in text prescriptions — boosts clinical accuracy without bloating every prompt.
 */
const DYNAMIC_CLINICAL_PEARLS: Array<{ match: RegExp; pearl: string }> = [
  {
    match: /\b(warfarin|apixaban|rivaroxaban|dabigatran|clopidogrel)\b/i,
    pearl:
      "Blood thinner pearl: take at same time daily; watch for unusual bruising/bleeding; avoid NSAIDs.",
  },
  {
    match: /\b(metformin|glipizide|glyburide|insulin)\b/i,
    pearl:
      "Diabetes pearl: take Metformin with meals to prevent stomach upset; watch for low blood sugar symptoms.",
  },
  {
    match: /\b(amoxicillin|azithromycin|cephalexin|doxycycline|ciprofloxacin)\b/i,
    pearl:
      "Antibiotic pearl: finish the entire prescribed course even if feeling better; shake liquid suspensions well.",
  },
  {
    match: /\b(atorvastatin|simvastatin|rosuvastatin|pravastatin)\b/i,
    pearl:
      "Statin pearl: report unexplained muscle pain/weakness; avoid large amounts of grapefruit juice.",
  },
  {
    match: /\b(levothyroxine|alendronate|omeprazole|pantoprazole)\b/i,
    pearl:
      "Empty-stomach pearl: take on an empty stomach with water 30-60 min before breakfast.",
  },
  {
    match: /\b(acetaminophen|tylenol|paracetamol)\b/i,
    pearl:
      "Acetaminophen pearl: check other cold/pain products to avoid accidental liver overdose; use dosing syringe for children.",
  },
];

export function buildDynamicClinicalContext(textInput?: string): string {
  if (!textInput) return BASE_CLINICAL_REFERENCE;
  const matched = DYNAMIC_CLINICAL_PEARLS.filter((p) =>
    p.match.test(textInput)
  ).map((p) => `- ${p.pearl}`);

  if (matched.length === 0) return BASE_CLINICAL_REFERENCE;
  return `${BASE_CLINICAL_REFERENCE}\nRELEVANT CLINICAL PEARLS:\n${matched.slice(0, 3).join("\n")}`;
}

export interface TrustedResource {
  name: string;
  organization: string;
  url: string;
  description: Record<LanguageCode, string>;
}

export const TRUSTED_MEDICAL_RESOURCES: TrustedResource[] = [
  {
    name: "MedlinePlus Drugs",
    organization: "NIH / U.S. National Library of Medicine",
    url: "https://medlineplus.gov/druginformation.html",
    description: {
      en: "Plain-language medication guides and side effects",
      ar: "أدلة دوائية مبسطة والآثار الجانبية من المكتبة الطبية الأمريكية",
      es: "Guías de medicamentos y efectos secundarios en lenguaje sencillo",
      fr: "Guides médicaments et effets secondaires en langage simple",
    },
  },
  {
    name: "DailyMed",
    organization: "NIH Official Drug Labels",
    url: "https://dailymed.nlm.nih.gov/dailymed/",
    description: {
      en: "Official FDA-approved prescription labeling",
      ar: "نشرات الأدوية الرسمية المعتمدة من إدارة الغذاء والدواء",
      es: "Etiquetas oficiales aprobadas por la FDA",
      fr: "Notices officielles de médicaments approuvées par la FDA",
    },
  },
  {
    name: "FDA Medication Guides",
    organization: "U.S. Food & Drug Administration",
    url: "https://www.fda.gov/drugs/drug-safety-and-availability/medication-guides",
    description: {
      en: "Official safety guides for high-alert medicines",
      ar: "أدلة السلامة الرسمية للأدوية عالية التنبيه",
      es: "Guías oficiales de seguridad para medicamentos importantes",
      fr: "Guides officiels de sécurité pour les médicaments à risque",
    },
  },
  {
    name: "ISMP Consumer MedSafety",
    organization: "Institute for Safe Medication Practices",
    url: "https://www.consumermedsafety.org/",
    description: {
      en: "Tips to avoid medication errors at home",
      ar: "نصائح عملية لتجنب أخطاء الأدوية في المنزل",
      es: "Consejos para evitar errores con medicamentos en casa",
      fr: "Conseils pour éviter les erreurs médicamenteuses à la maison",
    },
  },
  {
    name: "WHO Medication Without Harm",
    organization: "World Health Organization",
    url: "https://www.who.int/initiatives/medication-without-harm",
    description: {
      en: "Global patient safety guidance & 5 Moments for Medication Safety",
      ar: "إرشادات منظمة الصحة العالمية لسلامة الأدوية للمرضى",
      es: "Guía global de la OMS sobre seguridad de medicamentos",
      fr: "Guide mondial de l'OMS pour la sécurité des médicaments",
    },
  },
  {
    name: "AGS Beers Criteria",
    organization: "American Geriatrics Society",
    url: "https://www.healthinaging.org/medications-older-adults",
    description: {
      en: "Safe medication standards for older adults & caregivers",
      ar: "معايير السلامة الدوائية لكبار السن ومقدمي الرعاية",
      es: "Estándares de medicación segura para adultos mayores",
      fr: "Normes de sécurité médicamenteuse pour les personnes âgées",
    },
  },
];

/**
 * Generates direct NIH MedlinePlus & NIH DailyMed lookup URLs for a decoded medication.
 * Costs 0 AI tokens and gives caregivers authoritative verification links.
 */
export function getMedicationReferenceLinks(drugName: string): {
  medlinePlusUrl: string;
  dailyMedUrl: string;
} {
  const cleaned = drugName
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .trim();
  const query = encodeURIComponent(cleaned || drugName);

  return {
    medlinePlusUrl: `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&v%3Asources=medlineplus-bundle&query=${query}`,
    dailyMedUrl: `https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${query}`,
  };
}

interface LocalInteractionRule {
  id: string;
  severity: "high" | "moderate";
  groupA: RegExp;
  groupB: RegExp;
  copy: Record<
    LanguageCode,
    { title: string; description: string; action: string }
  >;
}

const LOCAL_INTERACTION_RULES: LocalInteractionRule[] = [
  {
    id: "anticoagulant-nsaid",
    severity: "high",
    groupA:
      /\b(warfarin|coumadin|apixaban|eliquis|rivaroxaban|xarelto|dabigatran|clopidogrel|plavix|وارفارين|warfarina|warfarine)\b/i,
    groupB:
      /\b(ibuprofen|advil|motrin|naproxen|aleve|diclofenac|meloxicam|celecoxib|ketorolac|إيبوبروفين|ايبوبروفين|ibuprofeno|ibuprofène)\b/i,
    copy: {
      en: {
        title: "High Risk of Bleeding",
        description:
          "Taking a blood thinner together with an NSAID pain reliever greatly increases the risk of serious stomach bleeding.",
        action:
          "Do not take these together before talking to your doctor or pharmacist. Ask about a safer pain reliever.",
      },
      ar: {
        title: "خطر مرتفع للنزيف",
        description:
          "تناول دواء مُسيّل للدم مع مسكّن من مضادات الالتهاب (مثل الإيبوبروفين) يزيد بشكل كبير من خطر نزيف المعدة.",
        action:
          "لا تتناولهما معاً قبل استشارة طبيبك أو الصيدلي. اسأل عن مسكّن أكثر أماناً.",
      },
      es: {
        title: "Alto Riesgo de Sangrado",
        description:
          "Tomar un anticoagulante junto con un antiinflamatorio (como Ibuprofeno) aumenta mucho el riesgo de sangrado estomacal grave.",
        action:
          "No los tome juntos sin consultar antes con su médico o farmacéutico.",
      },
      fr: {
        title: "Risque Élevé de Saignement",
        description:
          "Prendre un anticoagulant avec un anti-inflammatoire (comme l'Ibuprofène) augmente fortement le risque de saignement grave de l'estomac.",
        action:
          "Ne les prenez pas ensemble sans l'avis de votre médecin ou pharmacien.",
      },
    },
  },
  {
    id: "opioid-benzo",
    severity: "high",
    groupA:
      /\b(oxycodone|hydrocodone|tramadol|morphine|codeine|fentanyl|hydromorphone|أوكسيكودون|ترامادول|مورفين)\b/i,
    groupB:
      /\b(alprazolam|xanax|lorazepam|ativan|diazepam|valium|clonazepam|zolpidem|ألبرازولام|لورازيبام|ديازيبام)\b/i,
    copy: {
      en: {
        title: "Dangerous Breathing & Drowsiness Risk",
        description:
          "Combining opioid pain medicine with sedative anxiety or sleep medicine can cause extreme drowsiness and dangerously slow breathing.",
        action:
          "Contact your doctor or pharmacist right away before taking these together.",
      },
      ar: {
        title: "خطر شديد على التنفس والنعاس المفرط",
        description:
          "الجمع بين مسكنات الألم الأفيونية وأدوية القلق أو النوم المهدئة قد يسبب نعاساً شديداً وبطئاً خطيراً في التنفس.",
        action: "تواصل مع طبيبك أو الصيدلي فوراً قبل تناولهما معاً.",
      },
      es: {
        title: "Riesgo Grave de Respiración Lenta",
        description:
          "Combinar analgésicos opioides con calmantes o pastillas para dormir puede causar somnolencia extrema y respiración peligrosamente lenta.",
        action:
          "Consulte a su médico o farmacéutico de inmediato antes de tomarlos juntos.",
      },
      fr: {
        title: "Risque Grave de Somnolence et Respiration Lente",
        description:
          "Associer un antalgique opioïde à un calmant ou somnifère peut provoquer une somnolence extrême et ralentir dangereusement la respiration.",
        action:
          "Contactez immédiatement votre médecin ou pharmacien avant de les prendre ensemble.",
      },
    },
  },
  {
    id: "acei-potassium-spironolactone",
    severity: "moderate",
    groupA:
      /\b(lisinopril|enalapril|ramipril|benazepril|losartan|valsartan|irbesartan|ليسينوبريل|لوسارتان)\b/i,
    groupB:
      /\b(spironolactone|eplerenone|potassium|k-dur|سبيرونولاكتون|بوتاسيوم)\b/i,
    copy: {
      en: {
        title: "High Potassium Risk",
        description:
          "Taking this blood pressure medicine with potassium or spironolactone can raise potassium levels too high in your blood.",
        action:
          "Ask your doctor or pharmacist if your potassium levels need to be checked.",
      },
      ar: {
        title: "خطر ارتفاع البوتاسيوم في الدم",
        description:
          "تناول دواء ضغط الدم هذا مع البوتاسيوم أو سبيرونولاكتون قد يرفع مستوى البوتاسيوم في الدم بشكل غير آمن.",
        action:
          "اسأل طبيبك أو الصيدلي عما إذا كنت بحاجة لفحص مستوى البوتاسيوم.",
      },
      es: {
        title: "Riesgo de Potasio Alto",
        description:
          "Tomar este medicamento para la presión con potasio o espironolactona puede elevar demasiado el potasio en la sangre.",
        action:
          "Pregunte a su médico o farmacéutico si debe revisar sus niveles de potasio.",
      },
      fr: {
        title: "Risque de Potassium Élevé",
        description:
          "Prendre ce médicament contre la tension avec du potassium ou de la spironolactone peut faire monter le potassium trop haut.",
        action:
          "Demandez à votre médecin ou pharmacien s'il faut surveiller votre potassium.",
      },
    },
  },
  {
    id: "statin-macrolide",
    severity: "high",
    groupA: /\b(simvastatin|atorvastatin|lovastatin|سيمفاستاتين|أتورفاستاتين)\b/i,
    groupB: /\b(clarithromycin|erythromycin|ketoconazole|itraconazole|كلاريثروميسين)\b/i,
    copy: {
      en: {
        title: "Risk of Serious Muscle Injury",
        description:
          "This antibiotic or antifungal can cause cholesterol medicine to build up in your body, raising the risk of severe muscle pain or injury.",
        action:
          "Ask your doctor or pharmacist if you should pause your cholesterol pill while taking this medicine.",
      },
      ar: {
        title: "خطر إصابة العضلات",
        description:
          "هذا المضاد الحيوي قد يرفع مستوى دواء الكوليسترول في الجسم، مما يزيد خطر ألم أو تلف العضلات.",
        action:
          "اسأل طبيبك أو الصيدلي عما إذا كان يجب إيقاف دواء الكوليسترول مؤقتاً.",
      },
      es: {
        title: "Riesgo de Daño Muscular",
        description:
          "Este antibiótico puede hacer que el medicamento del colesterol se acumule y cause dolor o daño muscular grave.",
        action:
          "Pregunte a su médico o farmacéutico si debe pausar su pastilla del colesterol.",
      },
      fr: {
        title: "Risque d'Atteinte Musculaire",
        description:
          "Cet antibiotique peut faire augmenter le taux du médicament contre le cholestérol et provoquer des douleurs musculaires graves.",
        action:
          "Demandez à votre médecin ou pharmacien s'il faut suspendre temporairement la statine.",
      },
    },
  },
  {
    id: "ssri-tramadol-maoi",
    severity: "high",
    groupA:
      /\b(sertraline|fluoxetine|citalopram|escitalopram|paroxetine|venlafaxine|duloxetine|سيرترالين|فلوكسيتين)\b/i,
    groupB: /\b(tramadol|linezolid|phenelzine|selegiline|ترامادول)\b/i,
    copy: {
      en: {
        title: "Serotonin Warning",
        description:
          "Taking these medicines together can raise serotonin too high, causing confusion, fast heartbeat, sweating, or shaking.",
        action:
          "Check with your doctor or pharmacist before taking these two medicines together.",
      },
      ar: {
        title: "تحذير ارتفاع السيروتونين",
        description:
          "تناول هذين الدواءين معاً قد يرفع السيروتونين بشكل خطير مسبباً ارتباكاً أو تسارع نبض القلب أو تعرقاً شديداً.",
        action: "استشر طبيبك أو الصيدلي قبل تناولهما معاً.",
      },
      es: {
        title: "Alerta de Serotonina",
        description:
          "Tomar estos medicamentos juntos puede elevar demasiado la serotonina y causar confusión, latidos rápidos o temblores.",
        action:
          "Consulte con su médico o farmacéutico antes de tomarlos juntos.",
      },
      fr: {
        title: "Alerte Sérotonine",
        description:
          "Prendre ces deux médicaments ensemble peut trop augmenter la sérotonine et causer confusion, palpitations ou tremblements.",
        action:
          "Demandez l'avis de votre médecin ou pharmacien avant de les associer.",
      },
    },
  },
  {
    id: "lithium-nsaid",
    severity: "high",
    groupA: /\b(lithium|ليثيوم|litio)\b/i,
    groupB:
      /\b(ibuprofen|naproxen|diclofenac|meloxicam|celecoxib|lisinopril|hydrochlorothiazide|إيبوبروفين|ليسينوبريل)\b/i,
    copy: {
      en: {
        title: "High Lithium Level Risk",
        description:
          "This pain or blood pressure medicine can make lithium build up to unsafe levels in your blood.",
        action:
          "Talk to your doctor or pharmacist before combining these medicines.",
      },
      ar: {
        title: "خطر ارتفاع مستوى الليثيوم",
        description:
          "هذا الدواء قد يرفع مستوى الليثيوم في الدم إلى حد غير آمن.",
        action: "استشر طبيبك أو الصيدلي قبل الجمع بينهما.",
      },
      es: {
        title: "Riesgo de Litio Elevado",
        description:
          "Este medicamento puede hacer que el litio suba a niveles peligrosos en la sangre.",
        action: "Consulte a su médico o farmacéutico antes de combinarlos.",
      },
      fr: {
        title: "Risque de Surdosage en Lithium",
        description:
          "Ce médicament peut faire monter le taux de lithium à un niveau dangereux dans le sang.",
        action: "Parlez-en à votre médecin ou pharmacien avant de les prendre ensemble.",
      },
    },
  },
  {
    id: "digoxin-amiodarone",
    severity: "high",
    groupA: /\b(digoxin|lanoxin|ديجوكسين|digoxina|digoxine)\b/i,
    groupB: /\b(amiodarone|verapamil|clarithromycin|أميودارون|فيراباميل)\b/i,
    copy: {
      en: {
        title: "Heart Medicine Buildup Risk",
        description:
          "Taking these two heart medicines together can raise digoxin levels too high, causing nausea, vision changes, or irregular heartbeat.",
        action:
          "Confirm with your doctor or pharmacist whether your digoxin dose needs adjustment.",
      },
      ar: {
        title: "خطر تراكم دواء القلب (ديجوكسين)",
        description:
          "تناول هذين الدواءين معاً قد يرفع مستوى الديجوكسين بشكل غير آمن مما يسبب غثياناً أو اضطراب نبض القلب.",
        action: "تأكد مع طبيبك أو الصيدلي من حاجة الجرعة للتعديل.",
      },
      es: {
        title: "Riesgo de Acumulación de Digoxina",
        description:
          "Tomar estos medicamentos juntos puede elevar demasiado la digoxina y causar náuseas o latidos irregulares.",
        action:
          "Confirme con su médico o farmacéutico si se debe ajustar la dosis.",
      },
      fr: {
        title: "Risque d'Accumulation de Digoxine",
        description:
          "Associer ces médicaments peut trop augmenter la digoxine et provoquer nausées ou rythme cardiaque irrégulier.",
        action:
          "Vérifiez avec votre médecin ou pharmacien si la dose doit être ajustée.",
      },
    },
  },
  {
    id: "nitrates-pde5",
    severity: "high",
    groupA: /\b(nitroglycerin|isosorbide|نتروجليسرين|nitroglicerina)\b/i,
    groupB: /\b(sildenafil|tadalafil|vardenafil|viagra|cialis|سيلدينافيل)\b/i,
    copy: {
      en: {
        title: "Dangerous Blood Pressure Drop",
        description:
          "Combining nitrate chest-pain medicine with sildenafil or tadalafil can cause a sudden, life-threatening drop in blood pressure.",
        action: "NEVER take these medicines together. Contact your doctor immediately.",
      },
      ar: {
        title: "خطر هبوط حاد في ضغط الدم",
        description:
          "الجمع بين أدوية النترات للقلب وسيلدينافيل أو تادالافيل قد يسبب هبوطاً خطيراً ومفاجئاً في ضغط الدم.",
        action: "لا تتناولهما معاً أبداً. تواصل مع طبيبك فوراً.",
      },
      es: {
        title: "Caída Peligrosa de la Presión Arterial",
        description:
          "Combinar nitratos para el pecho con sildenafilo o tadalafilo puede causar una caída peligrosa de la presión arterial.",
        action: "NUNCA los tome juntos. Contacte a su médico de inmediato.",
      },
      fr: {
        title: "Chute Dangereuse de la Tension",
        description:
          "Associer des dérivés nitrés au sildénafil ou tadalafil peut provoquer une chute brutale et dangereuse de la tension artérielle.",
        action: "Ne les prenez JAMAIS ensemble. Contactez votre médecin immédiatement.",
      },
    },
  },
];

/**
 * Deterministic safety net: cross-checks decoded medications against 8 high-alert
 * clinical interaction rules and appends any missed critical warning without
 * spending extra AI tokens.
 */
export function mergeLocalClinicalSafetyChecks(
  medications: DecodedMedication[],
  existingInteractions: InteractionWarning[],
  language: LanguageCode
): InteractionWarning[] {
  const merged = [...existingInteractions];

  for (const rule of LOCAL_INTERACTION_RULES) {
    const matchA = medications.find((m) =>
      rule.groupA.test(`${m.name} ${m.originalShorthand ?? ""}`)
    );
    const matchB = medications.find(
      (m) =>
        m.id !== matchA?.id &&
        rule.groupB.test(`${m.name} ${m.originalShorthand ?? ""}`)
    );

    if (!matchA || !matchB) continue;

    const alreadyCovered = merged.some((w) => {
      const joined = w.medicationsInvolved.join(" ");
      return rule.groupA.test(joined) && rule.groupB.test(joined);
    });

    if (!alreadyCovered) {
      const localized = rule.copy[language];
      merged.unshift({
        severity: rule.severity,
        medicationsInvolved: [
          `${matchA.name}${matchA.strength ? ` ${matchA.strength}` : ""}`,
          `${matchB.name}${matchB.strength ? ` ${matchB.strength}` : ""}`,
        ],
        title: localized.title,
        description: localized.description,
        action: localized.action,
      });
    }
  }

  return merged;
}
