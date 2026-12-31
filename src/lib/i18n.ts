import type { FoodInstruction, LanguageCode, TimeOfDay } from "@/types/prescription";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
  speechLang: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English", dir: "ltr", speechLang: "en-US" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", dir: "rtl", speechLang: "ar-SA" },
  { code: "es", label: "Spanish", nativeLabel: "Español", dir: "ltr", speechLang: "es-ES" },
  { code: "fr", label: "French", nativeLabel: "Français", dir: "ltr", speechLang: "fr-FR" },
];

export interface UIStrings {
  appName: string;
  tagline: string;
  languageLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  uploadTitle: string;
  uploadSubtitle: string;
  uploadButton: string;
  cameraButton: string;
  uploadFormats: string;
  orTrySample: string;
  sample1Title: string;
  sample1Desc: string;
  sample2Title: string;
  sample2Desc: string;
  sample3Title: string;
  sample3Desc: string;
  decodingTitle: string;
  decodingSubtitle: string;
  scheduleTitle: string;
  newPrescription: string;
  listenAloud: string;
  stopReading: string;
  printFridgeCard: string;
  speechUnsupported: string;
  warningBannerTitle: string;
  warningHighBadge: string;
  warningModerateBadge: string;
  warningMedicationsLabel: string;
  times: Record<TimeOfDay, { title: string; subtitle: string; empty: string }>;
  food: Record<FoodInstruction, string>;
  shorthandLabel: string;
  purposeLabel: string;
  noteLabel: string;
  verifyMedlineLabel: string;
  trustedResourcesTitle: string;
  largeTextLabel: string;
  photoTabLabel: string;
  textTabLabel: string;
  pastePlaceholder: string;
  decodeTextButton: string;
  evidenceTitle: string;
  evidenceStats: Array<{ stat: string; label: string; source: string }>;
  progressLabel: (done: number, total: number) => string;
  markTaken: string;
  markedTaken: string;
  speakCardLabel: string;
  downloadCalendar: string;
  shareCaregiver: string;
  copiedSchedule: string;
  pharmacistQuestionsTitle: string;
  privacyBadge: string;
  asNeededBadge: string;
  clinicalVerifiedBadge: string;
  printPatientName: string;
  printPharmacyPhone: string;
  viewOriginalRx: string;
  hideOriginalRx: string;
  originalRxTitle: string;
  jargonDecodedBadge: (terms: string[]) => string;
  voiceSpeedSlow: string;
  voiceSpeedNormal: string;
  howItWorksSteps: Array<{ title: string; desc: string }>;
  hackathonBadge: string;
  poweredByText: string;
  fridgeCardHeader: string;
  fridgeCardSubheader: string;
  fridgeCardChecklist: string;
  disclaimerTitle: string;
  disclaimerText: string;
  errorTitle: string;
  errorFallback: string;
  demoModeBadge: string;
  imagePreviewLabel: string;
  medicationCount: (n: number) => string;
  speechIntro: string;
  speechWarningIntro: string;
  speechNoMedsForBlock: string;
  speechOutro: string;
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: {
    appName: "ClearDose",
    tagline: "Visual & Voice Prescription Decoder",
    languageLabel: "Language",
    heroTitle: "Understand every pill, every day.",
    heroSubtitle:
      "Upload a photo of a prescription or pill bottle to get a simple visual daily schedule you can hear aloud or print for your fridge.",
    uploadTitle: "Upload prescription or pill bottle photo",
    uploadSubtitle: "Drag and drop a photo here, or tap a button below",
    uploadButton: "Choose Photo",
    cameraButton: "Take Photo",
    uploadFormats: "Supports JPG, PNG, WEBP, HEIC up to 10 MB",
    orTrySample: "Or try a sample prescription in one click",
    sample1Title: "Sample 1: Blood Pressure & Cholesterol",
    sample1Desc: "Lisinopril, Atorvastatin & Low-Dose Aspirin",
    sample2Title: "Sample 2: Diabetes + Interaction Warning",
    sample2Desc: "Metformin, Warfarin & Ibuprofen (Warning!)",
    sample3Title: "Sample 3: Pediatric Antibiotic",
    sample3Desc: "Amoxicillin Suspension & Children's Fever Relief",
    decodingTitle: "Decoding your prescription...",
    decodingSubtitle: "Translating medical shorthand into clear, easy-to-follow daily steps.",
    scheduleTitle: "Your Daily Medication Schedule",
    newPrescription: "Decode Another",
    listenAloud: "Read Schedule Aloud",
    stopReading: "Stop Reading",
    printFridgeCard: "Print Fridge Card",
    speechUnsupported: "Voice read-aloud is not supported in this browser.",
    warningBannerTitle: "Pharmacist Safety Warning",
    warningHighBadge: "Important Interaction",
    warningModerateBadge: "Caution",
    warningMedicationsLabel: "Medications involved:",
    times: {
      morning: {
        title: "Morning",
        subtitle: "After waking up / with breakfast",
        empty: "No medications scheduled for morning.",
      },
      afternoon: {
        title: "Afternoon",
        subtitle: "Midday / around lunch",
        empty: "No medications scheduled for afternoon.",
      },
      night: {
        title: "Night",
        subtitle: "Evening / before bedtime",
        empty: "No medications scheduled for night.",
      },
    },
    food: {
      with_food: "Take with food",
      empty_stomach: "Empty stomach",
      anytime: "With or without food",
    },
    shorthandLabel: "Decoded from:",
    purposeLabel: "What it's for:",
    noteLabel: "Helpful tip:",
    verifyMedlineLabel: "NIH MedlinePlus Guide",
    trustedResourcesTitle: "Trusted Medical References",
    largeTextLabel: "Large Text",
    photoTabLabel: "Upload Photo",
    textTabLabel: "Type / Paste Rx",
    pastePlaceholder:
      "Example: Metformin 500 mg — 1 tab PO BID with meals\nLisinopril 10 mg — 1 tab PO QD in AM",
    decodeTextButton: "Decode Prescription Text",
    evidenceTitle: "Why Medication Clarity Matters",
    evidenceStats: [
      {
        stat: "~50%",
        label: "of chronic-disease prescriptions are not taken as directed",
        source: "World Health Organization (WHO)",
      },
      {
        stat: "46%",
        label: "of adults misunderstand at least one prescription label instruction",
        source: "Annals of Internal Medicine",
      },
      {
        stat: "1.5M+",
        label: "preventable adverse drug events occur each year in the U.S.",
        source: "Institute of Medicine / FDA",
      },
    ],
    progressLabel: (done, total) => `${done} of ${total} doses taken today`,
    markTaken: "Mark Taken",
    markedTaken: "Taken Today",
    speakCardLabel: "Hear this medication",
    downloadCalendar: "Add to Calendar (.ics)",
    shareCaregiver: "Copy for Family",
    copiedSchedule: "Copied!",
    pharmacistQuestionsTitle: "Questions to Ask Your Pharmacist",
    privacyBadge: "Private & Zero-Storage — Prescription photos are never saved on our servers",
    asNeededBadge: "Only if needed (PRN)",
    clinicalVerifiedBadge: "Checked with ISMP & Beers Criteria safety rules",
    printPatientName: "Patient Name:",
    printPharmacyPhone: "Doctor / Pharmacy Phone:",
    viewOriginalRx: "View Original Rx Label",
    hideOriginalRx: "Hide Original Rx",
    originalRxTitle: "Original Prescription (Before ClearDose)",
    jargonDecodedBadge: (terms) =>
      `${terms.length} medical terms decoded (${terms.slice(0, 5).join(", ")}) • 5th-grade reading level`,
    voiceSpeedSlow: "Slow 0.8×",
    voiceSpeedNormal: "Normal 1.0×",
    howItWorksSteps: [
      {
        title: "1. Snap or Pick a Bottle",
        desc: "Upload a photo, paste text, or click a sample bottle.",
      },
      {
        title: "2. Plain-Language Schedule",
        desc: "AI decodes shorthand & checks drug interactions.",
      },
      {
        title: "3. Listen, Track & Print",
        desc: "Hear doses aloud, check them off, or print for your fridge.",
      },
    ],
    hackathonBadge: "Built for HackTheCure • Healthcare Access & Equity",
    poweredByText: "Powered by ASER HAMADA • Built for HackTheCure (Devpost)",
    fridgeCardHeader: "ClearDose — Daily Medication Fridge Card",
    fridgeCardSubheader: "Keep this card on your refrigerator for quick daily reference.",
    fridgeCardChecklist: "Daily check-off",
    disclaimerTitle: "Medical Safety Notice",
    disclaimerText:
      "ClearDose is an educational clarity tool and does not replace medical advice. Always verify dosages and interactions with your doctor or pharmacist.",
    errorTitle: "Could not decode prescription",
    errorFallback: "Something went wrong while reading the prescription. Please try again.",
    demoModeBadge: "Sample Preview Mode (Add GEMINI_API_KEY for live AI decoding)",
    imagePreviewLabel: "Uploaded prescription photo",
    medicationCount: (n) => (n === 1 ? "1 medication" : `${n} medications`),
    speechIntro: "Here is your ClearDose daily medication schedule.",
    speechWarningIntro: "Important pharmacist warning.",
    speechNoMedsForBlock: "No medications for this time.",
    speechOutro:
      "Remember to always confirm your doses with your doctor or pharmacist.",
  },
  ar: {
    appName: "ClearDose",
    tagline: "مُفسّر الوصفات الطبية بالصوت والصورة",
    languageLabel: "اللغة",
    heroTitle: "افهم كل دواء بوضوح، كل يوم.",
    heroSubtitle:
      "ارفع صورة للوصفة الطبية أو علبة الدواء للحصول على جدول يومي مرئي وبسيط يمكنك الاستماع إليه أو طباعته وتثبيته على الثلاجة.",
    uploadTitle: "ارفع صورة الوصفة الطبية أو علبة الدواء",
    uploadSubtitle: "اسحب الصورة وأفلتها هنا، أو اضغط على أحد الأزرار أدناه",
    uploadButton: "اختر صورة",
    cameraButton: "التقط صورة",
    uploadFormats: "يدعم صور JPG و PNG و WEBP حتى 10 ميجابايت",
    orTrySample: "أو جرّب وصفة طبية تجريبية بنقرة واحدة",
    sample1Title: "نموذج 1: ضغط الدم والكوليسترول",
    sample1Desc: "ليسينوبريل، أتورفاستاتين وأسبرين بجرعة منخفضة",
    sample2Title: "نموذج 2: السكري + تحذير تداخل دوائي",
    sample2Desc: "ميتفورمين، وارفارين وإيبوبروفين (تحذير!)",
    sample3Title: "نموذج 3: مضاد حيوي للأطفال",
    sample3Desc: "شراب أموكسيسيلين وخافض حرارة للأطفال",
    decodingTitle: "جارٍ قراءة وتبسيط الوصفة الطبية...",
    decodingSubtitle: "نحوّل الرموز الطبية إلى خطوات يومية سهلة وواضحة.",
    scheduleTitle: "جدول أدويتك اليومي",
    newPrescription: "فحص وصفة أخرى",
    listenAloud: "استمع للجدول بصوت عالٍ",
    stopReading: "إيقاف القراءة",
    printFridgeCard: "طباعة بطاقة الثلاجة",
    speechUnsupported: "القراءة الصوتية غير مدعومة في هذا المتصفح.",
    warningBannerTitle: "تحذير مهم من الصيدلي",
    warningHighBadge: "تداخل دوائي مهم",
    warningModerateBadge: "تنبيه",
    warningMedicationsLabel: "الأدوية المعنية:",
    times: {
      morning: {
        title: "الصباح",
        subtitle: "بعد الاستيقاظ / مع وجبة الإفطار",
        empty: "لا توجد أدوية مجدولة في الصباح.",
      },
      afternoon: {
        title: "الظهر",
        subtitle: "منتصف اليوم / وقت الغداء",
        empty: "لا توجد أدوية مجدولة في الظهر.",
      },
      night: {
        title: "المساء والليل",
        subtitle: "المساء / قبل النوم",
        empty: "لا توجد أدوية مجدولة في المساء.",
      },
    },
    food: {
      with_food: "يُؤخذ مع الطعام",
      empty_stomach: "على معدة فارغة",
      anytime: "مع الطعام أو بدونه",
    },
    shorthandLabel: "الرمز الطبي الأصلي:",
    purposeLabel: "دواعي الاستعمال:",
    noteLabel: "ملاحظة مهمة:",
    verifyMedlineLabel: "دليل الدواء (NIH MedlinePlus)",
    trustedResourcesTitle: "مصادر طبية موثوقة",
    largeTextLabel: "خط كبير",
    photoTabLabel: "رفع صورة",
    textTabLabel: "كتابة / لصق الوصفة",
    pastePlaceholder:
      "مثال: Metformin 500 mg — 1 tab PO BID with meals\nLisinopril 10 mg — 1 tab PO QD in AM",
    decodeTextButton: "تبسيط نص الوصفة",
    evidenceTitle: "لماذا وضوح الوصفة الطبية مهم؟",
    evidenceStats: [
      {
        stat: "~50%",
        label: "من وصفات الأمراض المزمنة لا تُؤخذ بالطريقة الصحيحة",
        source: "منظمة الصحة العالمية (WHO)",
      },
      {
        stat: "46%",
        label: "من البالغين يسيئون فهم تعليمة واحدة على الأقل على علبة الدواء",
        source: "Annals of Internal Medicine",
      },
      {
        stat: "+1.5M",
        label: "خطأ دوائي يمكن الوقاية منه يحدث سنوياً",
        source: "Institute of Medicine / FDA",
      },
    ],
    progressLabel: (done, total) => `تم أخذ ${done} من أصل ${total} جرعات اليوم`,
    markTaken: "تم الأخذ",
    markedTaken: "أُخذت اليوم",
    speakCardLabel: "استمع لهذا الدواء",
    downloadCalendar: "إضافة للتقويم (.ics)",
    shareCaregiver: "نسخ للعائلة",
    copiedSchedule: "تم النسخ!",
    pharmacistQuestionsTitle: "أسئلة مهمة تسألها للصيدلي",
    privacyBadge: "خصوصية تامة — لا يتم حفظ صور الوصفات الطبية على الخوادم",
    asNeededBadge: "عند اللزوم فقط (PRN)",
    clinicalVerifiedBadge: "مفحوص وفق قواعد سلامة ISMP و Beers Criteria",
    printPatientName: "اسم المريض:",
    printPharmacyPhone: "هاتف الطبيب / الصيدلية:",
    viewOriginalRx: "عرض الوصفة الأصلية",
    hideOriginalRx: "إخفاء الوصفة الأصلية",
    originalRxTitle: "الوصفة الطبية الأصلية (قبل التبسيط)",
    jargonDecodedBadge: (terms) =>
      `تم فك ${terms.length} رموز طبية (${terms.slice(0, 5).join("، ")}) • بلغة سهلة ومبسطة`,
    voiceSpeedSlow: "بطيء 0.8×",
    voiceSpeedNormal: "عادي 1.0×",
    howItWorksSteps: [
      {
        title: "1. صوّر أو اختر علبة الدواء",
        desc: "ارفع صورة أو الصق النص أو جرّب نموذجاً جاهزاً.",
      },
      {
        title: "2. جدول واضح ومبسط",
        desc: "الذكاء الاصطناعي يفك الرموز ويفحص التداخلات الدوائية.",
      },
      {
        title: "3. استمع وتابع واطبع",
        desc: "استمع للجرعات بصوت واضح أو اطبع بطاقة للثلاجة.",
      },
    ],
    hackathonBadge: "مُصمَّم لهاكاثون HackTheCure • الوصول العادل للرعاية الصحية",
    poweredByText: "Powered by ASER HAMADA • Built for HackTheCure (Devpost)",
    fridgeCardHeader: "ClearDose — بطاقة جدول الأدوية للثلاجة",
    fridgeCardSubheader: "ثبّت هذه البطاقة على باب الثلاجة لمتابعة أدويتك يومياً بسهولة.",
    fridgeCardChecklist: "المتابعة اليومية",
    disclaimerTitle: "تنبيه طبي مهم",
    disclaimerText:
      "ClearDose أداة تعليمية للتوضيح ولا تغني عن الاستشارة الطبية. تحقّق دائماً من الجرعات والتداخلات الدوائية مع طبيبك أو الصيدلي.",
    errorTitle: "تعذّرت قراءة الوصفة الطبية",
    errorFallback: "حدث خطأ أثناء تحليل الوصفة الطبية. يرجى المحاولة مرة أخرى.",
    demoModeBadge: "وضع المعاينة التجريبية (أضف GEMINI_API_KEY للتشغيل المباشر بالذكاء الاصطناعي)",
    imagePreviewLabel: "صورة الوصفة الطبية المرفوعة",
    medicationCount: (n) => (n === 1 ? "دواء واحد" : `${n} أدوية`),
    speechIntro: "إليك جدول أدويتك اليومي من كلير دوز.",
    speechWarningIntro: "تحذير صيدلاني مهم.",
    speechNoMedsForBlock: "لا توجد أدوية في هذا الوقت.",
    speechOutro: "تذكّر دائماً التأكد من الجرعات مع طبيبك أو الصيدلي.",
  },
  es: {
    appName: "ClearDose",
    tagline: "Traductor Visual y de Voz para Recetas",
    languageLabel: "Idioma",
    heroTitle: "Entienda cada pastilla, cada día.",
    heroSubtitle:
      "Suba una foto de su receta o frasco de medicina para obtener un horario diario visual, fácil de escuchar en voz alta o imprimir para su refrigerador.",
    uploadTitle: "Suba una foto de la receta o frasco",
    uploadSubtitle: "Arrastre y suelte una foto aquí, o toque un botón abajo",
    uploadButton: "Elegir Foto",
    cameraButton: "Tomar Foto",
    uploadFormats: "Acepta JPG, PNG, WEBP, HEIC hasta 10 MB",
    orTrySample: "O pruebe una receta de ejemplo con un clic",
    sample1Title: "Ejemplo 1: Presión Arterial y Colesterol",
    sample1Desc: "Lisinopril, Atorvastatina y Aspirina dosis baja",
    sample2Title: "Ejemplo 2: Diabetes + Alerta de Interacción",
    sample2Desc: "Metformina, Warfarina e Ibuprofeno (¡Alerta!)",
    sample3Title: "Ejemplo 3: Antibiótico Pediátrico",
    sample3Desc: "Amoxicilina en suspensión y alivio de fiebre infantil",
    decodingTitle: "Descifrando su receta...",
    decodingSubtitle: "Convirtiendo abreviaturas médicas en pasos diarios claros y sencillos.",
    scheduleTitle: "Su Horario Diario de Medicamentos",
    newPrescription: "Leer Otra Receta",
    listenAloud: "Escuchar Horario en Voz Alta",
    stopReading: "Detener Lectura",
    printFridgeCard: "Imprimir Tarjeta para Nevera",
    speechUnsupported: "La lectura en voz alta no está disponible en este navegador.",
    warningBannerTitle: "Advertencia de Seguridad Farmacéutica",
    warningHighBadge: "Interacción Importante",
    warningModerateBadge: "Precaución",
    warningMedicationsLabel: "Medicamentos involucrados:",
    times: {
      morning: {
        title: "Mañana",
        subtitle: "Al despertar / con el desayuno",
        empty: "No hay medicamentos programados para la mañana.",
      },
      afternoon: {
        title: "Tarde",
        subtitle: "Mediodía / cerca del almuerzo",
        empty: "No hay medicamentos programados para la tarde.",
      },
      night: {
        title: "Noche",
        subtitle: "Cena / antes de acostarse",
        empty: "No hay medicamentos programados para la noche.",
      },
    },
    food: {
      with_food: "Tomar con comida",
      empty_stomach: "Con el estómago vacío",
      anytime: "Con o sin comida",
    },
    shorthandLabel: "Traducido de:",
    purposeLabel: "Para qué sirve:",
    noteLabel: "Consejo útil:",
    verifyMedlineLabel: "Guía NIH MedlinePlus",
    trustedResourcesTitle: "Referencias Médicas Confiables",
    largeTextLabel: "Texto Grande",
    photoTabLabel: "Subir Foto",
    textTabLabel: "Escribir / Pegar",
    pastePlaceholder:
      "Ejemplo: Metformin 500 mg — 1 tab PO BID with meals\nLisinopril 10 mg — 1 tab PO QD in AM",
    decodeTextButton: "Traducir Texto de Receta",
    evidenceTitle: "Por Qué Importa la Claridad Médica",
    evidenceStats: [
      {
        stat: "~50%",
        label: "de los medicamentos crónicos no se toman según lo recetado",
        source: "Organización Mundial de la Salud (OMS)",
      },
      {
        stat: "46%",
        label: "de los adultos malinterpretan al menos una instrucción del frasco",
        source: "Annals of Internal Medicine",
      },
      {
        stat: "1.5M+",
        label: "eventos adversos prevenibles por medicamentos ocurren cada año",
        source: "Institute of Medicine / FDA",
      },
    ],
    progressLabel: (done, total) => `${done} de ${total} dosis tomadas hoy`,
    markTaken: "Marcar Tomada",
    markedTaken: "Tomada Hoy",
    speakCardLabel: "Escuchar este medicamento",
    downloadCalendar: "Añadir al Calendario (.ics)",
    shareCaregiver: "Copiar para Familia",
    copiedSchedule: "¡Copiado!",
    pharmacistQuestionsTitle: "Preguntas para su Farmacéutico",
    privacyBadge: "Privado y sin almacenamiento — Sus fotos nunca se guardan en servidores",
    asNeededBadge: "Solo si es necesario (PRN)",
    clinicalVerifiedBadge: "Verificado con reglas de seguridad ISMP y Beers Criteria",
    printPatientName: "Nombre del paciente:",
    printPharmacyPhone: "Teléfono del médico / farmacia:",
    viewOriginalRx: "Ver Receta Original",
    hideOriginalRx: "Ocultar Receta Original",
    originalRxTitle: "Receta Original (Antes de ClearDose)",
    jargonDecodedBadge: (terms) =>
      `${terms.length} abreviaturas médicas traducidas (${terms.slice(0, 5).join(", ")}) • Lectura sencilla`,
    voiceSpeedSlow: "Lento 0.8×",
    voiceSpeedNormal: "Normal 1.0×",
    howItWorksSteps: [
      {
        title: "1. Tome o Elija una Foto",
        desc: "Suba una foto, pegue texto o pruebe un ejemplo.",
      },
      {
        title: "2. Horario Claro y Seguro",
        desc: "La IA traduce abreviaturas y detecta interacciones.",
      },
      {
        title: "3. Escuche, Marque e Imprima",
        desc: "Escuche las dosis o imprima su tarjeta para la nevera.",
      },
    ],
    hackathonBadge: "Creado para HackTheCure • Acceso y Equidad en Salud",
    poweredByText: "Powered by ASER HAMADA • Built for HackTheCure (Devpost)",
    fridgeCardHeader: "ClearDose — Tarjeta Diaria para el Refrigerador",
    fridgeCardSubheader: "Pegue esta tarjeta en su refrigerador para consultarla todos los días.",
    fridgeCardChecklist: "Control diario",
    disclaimerTitle: "Aviso de Seguridad Médica",
    disclaimerText:
      "ClearDose es una herramienta educativa de claridad y no reemplaza el consejo médico. Verifique siempre las dosis e interacciones con su médico o farmacéutico.",
    errorTitle: "No se pudo leer la receta",
    errorFallback: "Ocurrió un error al analizar la receta. Por favor, inténtelo de nuevo.",
    demoModeBadge: "Modo de muestra (Agregue GEMINI_API_KEY para usar IA en vivo)",
    imagePreviewLabel: "Foto de receta subida",
    medicationCount: (n) => (n === 1 ? "1 medicamento" : `${n} medicamentos`),
    speechIntro: "Aquí está su horario diario de medicamentos de ClearDose.",
    speechWarningIntro: "Advertencia importante del farmacéutico.",
    speechNoMedsForBlock: "No hay medicamentos para este horario.",
    speechOutro: "Recuerde confirmar siempre sus dosis con su médico o farmacéutico.",
  },
  fr: {
    appName: "ClearDose",
    tagline: "Décodeur Visuel et Vocal d'Ordonnances",
    languageLabel: "Langue",
    heroTitle: "Comprenez chaque médicament, chaque jour.",
    heroSubtitle:
      "Importez la photo d'une ordonnance ou d'un flacon pour obtenir un planning quotidien visuel, lisible à voix haute ou imprimable pour le réfrigérateur.",
    uploadTitle: "Importer la photo d'une ordonnance ou d'un flacon",
    uploadSubtitle: "Glissez-déposez une image ici ou appuyez sur un bouton ci-dessous",
    uploadButton: "Choisir une Photo",
    cameraButton: "Prendre une Photo",
    uploadFormats: "Prend en charge JPG, PNG, WEBP, HEIC jusqu'à 10 Mo",
    orTrySample: "Ou essayez une ordonnance exemple en un clic",
    sample1Title: "Exemple 1 : Tension et Cholestérol",
    sample1Desc: "Lisinopril, Atorvastatine et Aspirine faible dose",
    sample2Title: "Exemple 2 : Diabète + Alerte d'Interaction",
    sample2Desc: "Metformine, Warfarine et Ibuprofène (Alerte !)",
    sample3Title: "Exemple 3 : Antibiotique Pédiatrique",
    sample3Desc: "Amoxicilline en suspension et antipyrétique enfant",
    decodingTitle: "Décodage de votre ordonnance...",
    decodingSubtitle: "Traduction des abréviations médicales en étapes simples et claires.",
    scheduleTitle: "Votre Planning Quotidien de Médicaments",
    newPrescription: "Analyser une Autre",
    listenAloud: "Écouter le Planning",
    stopReading: "Arrêter la Lecture",
    printFridgeCard: "Imprimer la Fiche Frigo",
    speechUnsupported: "La lecture vocale n'est pas prise en charge par ce navigateur.",
    warningBannerTitle: "Alerte de Sécurité Pharmaceutique",
    warningHighBadge: "Interaction Importante",
    warningModerateBadge: "Prudence",
    warningMedicationsLabel: "Médicaments concernés :",
    times: {
      morning: {
        title: "Matin",
        subtitle: "Au réveil / avec le petit-déjeuner",
        empty: "Aucun médicament prévu le matin.",
      },
      afternoon: {
        title: "Après-midi",
        subtitle: "Midi / vers le déjeuner",
        empty: "Aucun médicament prévu l'après-midi.",
      },
      night: {
        title: "Soir et Nuit",
        subtitle: "Dîner / avant de dormir",
        empty: "Aucun médicament prévu le soir.",
      },
    },
    food: {
      with_food: "Prendre avec un repas",
      empty_stomach: "À jeun",
      anytime: "Avec ou sans repas",
    },
    shorthandLabel: "Décodé depuis :",
    purposeLabel: "À quoi il sert :",
    noteLabel: "Conseil utile :",
    verifyMedlineLabel: "Fiche NIH MedlinePlus",
    trustedResourcesTitle: "Ressources Médicales Fiables",
    largeTextLabel: "Grand Texte",
    photoTabLabel: "Photo",
    textTabLabel: "Saisir / Coller",
    pastePlaceholder:
      "Exemple : Metformin 500 mg — 1 tab PO BID with meals\nLisinopril 10 mg — 1 tab PO QD in AM",
    decodeTextButton: "Décoder le Texte",
    evidenceTitle: "Pourquoi la Clarté des Ordonnances Compte",
    evidenceStats: [
      {
        stat: "~50%",
        label: "des traitements chroniques ne sont pas pris comme prescrit",
        source: "Organisation Mondiale de la Santé (OMS)",
      },
      {
        stat: "46%",
        label: "des adultes comprennent mal au moins une consigne sur le flacon",
        source: "Annals of Internal Medicine",
      },
      {
        stat: "1,5M+",
        label: "erreurs médicamenteuses évitables surviennent chaque année",
        source: "Institute of Medicine / FDA",
      },
    ],
    progressLabel: (done, total) => `${done} sur ${total} prises effectuées aujourd'hui`,
    markTaken: "Marquer Pris",
    markedTaken: "Pris Aujourd'hui",
    speakCardLabel: "Écouter ce médicament",
    downloadCalendar: "Ajouter au Calendrier (.ics)",
    shareCaregiver: "Copier pour la Famille",
    copiedSchedule: "Copié !",
    pharmacistQuestionsTitle: "Questions à Poser au Pharmacien",
    privacyBadge: "Privé et sans stockage — Aucune photo d'ordonnance n'est conservée",
    asNeededBadge: "Si besoin uniquement (PRN)",
    clinicalVerifiedBadge: "Vérifié selon les règles ISMP et Beers Criteria",
    printPatientName: "Nom du patient :",
    printPharmacyPhone: "Téléphone médecin / pharmacie :",
    viewOriginalRx: "Voir l'Ordonnance Originale",
    hideOriginalRx: "Masquer l'Originale",
    originalRxTitle: "Ordonnance Originale (Avant ClearDose)",
    jargonDecodedBadge: (terms) =>
      `${terms.length} abréviations médicales traduites (${terms.slice(0, 5).join(", ")}) • Langage simple`,
    voiceSpeedSlow: "Lent 0.8×",
    voiceSpeedNormal: "Normal 1.0×",
    howItWorksSteps: [
      {
        title: "1. Photographiez ou Choisissez",
        desc: "Importez une photo, collez le texte ou testez un exemple.",
      },
      {
        title: "2. Planning Clair et Sûr",
        desc: "L'IA traduit les abréviations et vérifie les interactions.",
      },
      {
        title: "3. Écoutez, Suivez et Imprimez",
        desc: "Écoutez à voix haute ou imprimez votre fiche frigo.",
      },
    ],
    hackathonBadge: "Créé pour HackTheCure • Accès et Équité en Santé",
    poweredByText: "Powered by ASER HAMADA • Built for HackTheCure (Devpost)",
    fridgeCardHeader: "ClearDose — Fiche Quotidienne pour le Frigo",
    fridgeCardSubheader: "Collez cette fiche sur votre réfrigérateur pour un suivi quotidien facile.",
    fridgeCardChecklist: "Suivi quotidien",
    disclaimerTitle: "Avis de Sécurité Médicale",
    disclaimerText:
      "ClearDose est un outil éducatif de clarification et ne remplace pas un avis médical. Vérifiez toujours les doses et interactions avec votre médecin ou pharmacien.",
    errorTitle: "Impossible de décoder l'ordonnance",
    errorFallback: "Une erreur est survenue lors de l'analyse. Veuillez réessayer.",
    demoModeBadge: "Mode Aperçu (Ajoutez GEMINI_API_KEY pour l'IA en direct)",
    imagePreviewLabel: "Photo de l'ordonnance importée",
    medicationCount: (n) => (n === 1 ? "1 médicament" : `${n} médicaments`),
    speechIntro: "Voici votre planning quotidien de médicaments ClearDose.",
    speechWarningIntro: "Alerte importante du pharmacien.",
    speechNoMedsForBlock: "Aucun médicament pour ce moment de la journée.",
    speechOutro: "N'oubliez pas de confirmer vos doses avec votre médecin ou pharmacien.",
  },
};

export function getLanguageMeta(code: LanguageCode): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}
