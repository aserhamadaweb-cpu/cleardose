<div align="center">

# ClearDose — Visual & Voice Prescription Decoder

**Understand every pill, every day.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-cleardose--fawn.vercel.app-0f766e?style=for-the-badge&logo=vercel)](https://cleardose-fawn.vercel.app)
[![HackTheCure](https://img.shields.io/badge/Hackathon-HackTheCure%20(Devpost)-0f766e?style=for-the-badge)](https://devpost.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16%20App%20Router-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini AI](https://img.shields.io/badge/Google%20Gemini-Multimodal%20AI-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)

**Powered by ASER HAMADA**  
**Tracks:** *Healthcare Access & Equity* · *Health Education & Misinformation*

### 🚀 [Try ClearDose Live → https://cleardose-fawn.vercel.app](https://cleardose-fawn.vercel.app)

</div>

---

## 60-Second Judge Walkthrough

1. Open **[cleardose-fawn.vercel.app](https://cleardose-fawn.vercel.app)** (works on desktop and mobile, no login required).
2. Click **Sample 2: Diabetes + Interaction Warning** (real 3-bottle pharmacy photo) — watch Gemini Vision read all 3 labels and immediately surface the **Red Pharmacist Warning Banner** for **Warfarin + Ibuprofen** bleeding risk.
3. Click **View Original Rx Label** to compare the raw clinical bottle photo against the plain-language Morning / Afternoon / Night schedule.
4. Switch the language bar to **العربية (Arabic)** for instant RTL layout + full clinical translation, toggle **`A+` Large Text**, tap **Read Schedule Aloud** (`Slow 0.8×`), and click **Print Fridge Card** to preview the single-page 7-day refrigerator sheet.

---

## The Problem (Evidence-Backed Health Impact)

Prescription labels are packed with cryptic Latin shorthand (`PO`, `BID`, `TID`, `QHS`, `PRN`, `c̄ food`) printed in tiny fonts. For elderly patients on multiple medications, low-literacy caregivers, and non-English speakers, misunderstanding a single label can lead to hospital visits or life-threatening drug interactions.

| Statistic | Public Health Impact | Source |
| :--- | :--- | :--- |
| **~50%** | of chronic-disease prescriptions are **not taken as directed** | World Health Organization (WHO) |
| **46%** | of adults **misunderstand at least one** prescription bottle instruction | *Annals of Internal Medicine* (Wolf et al.) |
| **1.5M+** | **preventable adverse drug events** occur every year in the U.S. | Institute of Medicine (IOM) / FDA |

---

## Our Solution: ClearDose

**ClearDose** transforms any photo of a prescription or pill bottle (or pasted Rx text) into a calm, high-contrast **Visual Daily Medication Schedule** at a 5th-grade reading level — in **~1.1–2.8 seconds**, with **zero account creation** and **zero patient data stored on servers**.

### Core Features

- **Visual Daily Schedule (Not a Wall of Text):** Medications are automatically grouped into 3 color-coded visual blocks — **Morning** (Amber), **Afternoon** (Sky), and **Night** (Indigo) — showing dosage, food badge (`Take with food`, `Empty stomach`, `With or without food`), plain-language purpose, and **Only if needed (PRN)** distinction.
- **Two-Layer Clinical Safety & Drug-Interaction Guardrails:**
  - **Layer 1 (Multimodal Gemini AI):** Grounded with ISMP/USP shorthand decoding rules, AGS Beers Criteria, and dynamic drug-class clinical pearls.
  - **Layer 2 (Deterministic Safety Net):** Zero-token local clinical cross-checker covering **8 high-alert interaction classes** (Anticoagulants + NSAIDs, Opioids + Benzodiazepines, ACEi/ARB + Potassium/Spironolactone, Statins + Macrolides, SSRIs + Tramadol/MAOIs, Lithium + NSAIDs, Digoxin + Amiodarone, Nitrates + PDE5 inhibitors) — ensuring critical warnings are never missed.
- **Multilingual + Full Arabic RTL:** Instant translation and layout support for **English**, **العربية (full `dir="rtl"`)**, **Español**, and **Français**.
- **Elder-First Accessibility:**
  - **`A+` Large Text Toggle** in the header for low-vision users.
  - **Voice Read-Aloud (`window.speechSynthesis`)** with **`Slow 0.8×` / `Normal 1.0×`** speed toggle, chunked Chrome-safe playback, and **per-medication mini speaker buttons**.
  - **Interactive Daily Dose Check-Off** with a live daily progress bar (saved per calendar day in `localStorage`; excludes optional PRN pills so patients are never nudged to take unneeded pain/fever meds).
- **Real-World Caregiver & Offline Tools (0 Extra AI Tokens):**
  - **Printable Single-Page Fridge Card (`@media print`):** High-contrast schedule with Patient Name & Doctor/Pharmacy Phone fill-in lines and 7-day (`M T W T F S S`) check-off boxes.
  - **One-Click Phone Calendar Reminders (`.ics`):** Recurring Morning (8 AM), Afternoon (1 PM), and Night (8 PM) alerts for iPhone, Android, and Google Calendar.
  - **Copy for Family:** WhatsApp/SMS-ready schedule summary with warnings highlighted at the top.
  - **Auto-Generated "Questions to Ask Your Pharmacist"** tailored to the decoded schedule.
  - **Direct Authoritative Verification Links:** Every decoded drug links straight to **NIH MedlinePlus** and **FDA DailyMed**.
- **Before vs. After Transparency:** Collapsible **"View Original Rx Label"** preview + **"Jargon Decoded"** badge showing exactly which medical abbreviations were translated.

---

## Built-In Sample Pill-Bottle Photos (One-Click Judge Testing)

Judges can test ClearDose's **live multimodal vision AI** in one click without needing their own prescription photo:

| Sample 1: Blood Pressure & Cholesterol | Sample 2: Diabetes + Interaction Warning | Sample 3: Pediatric Antibiotic |
| :---: | :---: | :---: |
| ![Sample 1](./public/samples/sample-bp-cholesterol.jpg) | ![Sample 2](./public/samples/sample-diabetes-interaction.jpg) | ![Sample 3](./public/samples/sample-pediatric-antibiotic.jpg) |
| *Lisinopril 10 mg, Atorvastatin 20 mg, Aspirin EC 81 mg* | *Metformin 500 mg, Warfarin 5 mg, Ibuprofen 400 mg (**HIGH Bleeding Warning!**)* | *Amoxicillin 250 mg/5 mL Suspension & Children's Acetaminophen* |

---

## System Architecture

```mermaid
flowchart LR
    U["Patient / Caregiver\n(Photo, Camera, Text, or Sample)"] --> C["Client Canvas Optimizer\n(Resize <= 1024px JPEG)"]
    C --> API["Next.js Server Route\n/api/decode"]
    API --> CACHE{"SHA-256 LRU Cache &\nBurst Coalescing"}
    CACHE -- "HIT (~11ms, 0 tokens)" --> OUT["Visual Daily Schedule\nVoice + Print + .ics + RTL"]
    CACHE -- "MISS" --> AI["Gemini Interactions API\ngemini-3.1-flash-lite\n(Fallback: 3.5-flash-lite -> helium)\nstore: false"]
    AI --> GUARD["Deterministic Clinical Guardrail\n(8 High-Alert Interaction Rules)"]
    GUARD --> OUT
```

### Privacy & Free-Tier Token Optimization
- **Zero PHI Storage:** Gemini Interactions API runs with `store: false`, and no prescription photos or text are ever persisted in a database.
- **Client-Side Image Compression:** Multi-megabyte smartphone photos are resized and compressed in the browser before upload, cutting bandwidth and multimodal input tokens by ~85–90%.
- **Model Fallback Chain:** `gemini-3.1-flash-lite` (primary, 0 wasted thought tokens) → `gemini-3.5-flash-lite` → `gemini-helium`.
- **SHA-256 LRU Cache + Concurrent Request Coalescing:** Identical or burst requests share a single AI call and serve cached responses in **~11 ms** at **0 tokens**.

---

## Verified Live Performance Benchmarks (11/11 Stress Tests Passing)

| Test Scenario | Latency | Total Tokens | Verification Result |
| :--- | ---: | ---: | :--- |
| Sample 1 (EN — Text Decode) | **1,191 ms** | **836** | 3 meds decoded, 0 false positives |
| Sample 1 (EN — Cache Hit) | **11 ms** | **0** | `X-ClearDose-Cache: HIT` |
| Sample 2 (EN — Warfarin + Ibuprofen) | **1,400 ms** | **973** | `HIGH` bleeding warning + Metformin BID |
| Sample 2 (AR — Arabic RTL) | **1,267 ms** | **1,016** | Full Arabic RTL + `HIGH` warning |
| Sample 3 (ES — Pediatric TID) | **1,261 ms** | **889** | Morning, Afternoon, Night + PRN |
| Custom Opioid + Benzodiazepine | **1,121 ms** | **749** | `HIGH` breathing/overdose warning |
| 10× Concurrent Burst (Sample 3 FR) | **1,110 ms** | **1 AI call** | `MISS=1, COALESCED/HIT=9` |
| Live Multimodal Vision (All 3 Photos) | **~2.8 s** | **~1,740–1,887** | 100% verbatim bottle label OCR + warnings |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS 4 + `lucide-react` icons + `@media print` Fridge Card stylesheet
- **AI Engine:** Google Gemini API (`@google/genai` Interactions API)
- **Voice Synthesis:** Browser Web Speech API (`window.speechSynthesis`) with chunked playback & `voiceschanged` pre-warming

---

## Live Deployment

- **Live Production App:** [https://cleardose-fawn.vercel.app](https://cleardose-fawn.vercel.app)
- **Source Code:** [https://github.com/aserhamadaweb-cpu/cleardose](https://github.com/aserhamadaweb-cpu/cleardose)
- **Hosting:** Vercel (Next.js 16 Turbopack, Edge CDN immutable caching for sample photos, strict security headers, and `GEMINI_API_KEY` stored as a hidden server-side Secret).

## Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/aserhamadaweb-cpu/cleardose.git
cd cleardose

# 2. Install dependencies
npm install

# 3. Configure your Gemini API key
cp .env.example .env.local
# Edit .env.local and set GEMINI_API_KEY=<your-google-ai-studio-key>

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```text
cleardose/
├── public/samples/                # 3 realistic pharmacy pill-bottle sample photos
├── src/
│   ├── app/
│   │   ├── api/decode/route.ts    # Server-side Gemini Vision/Text decoder + cache + fallback
│   │   ├── globals.css            # Clinical theme, Large Text mode, @media print Fridge Card
│   │   ├── layout.tsx             # Plus Jakarta Sans + Noto Sans Arabic fonts
│   │   └── page.tsx               # Home entry
│   ├── components/
│   │   ├── ClearDoseApp.tsx       # App state, RTL sync, AbortController, image pipeline
│   │   ├── Header.tsx             # Logo, A+ Large Text toggle, 4-language selector
│   │   ├── UploadZone.tsx         # Drag-and-drop/camera + Paste Rx + 3 photo samples + WHO stats
│   │   ├── ScheduleView.tsx       # Morning/Afternoon/Night cards, warnings, voice, print, .ics
│   │   ├── LoadingSkeleton.tsx    # Smooth 3-column loading skeleton
│   │   └── DisclaimerBanner.tsx   # 6 Trusted Medical Resources + safety notice + attribution
│   ├── lib/
│   │   ├── clinical-knowledge.ts  # ISMP/Beers rules, 8 local guardrails, NIH/FDA/WHO links
│   │   ├── decode-cache.ts        # SHA-256 LRU cache & concurrent burst coalescing
│   │   ├── i18n.ts                # Full EN, AR (RTL), ES, FR localization
│   │   ├── image-optimize.ts      # Client-side canvas image resizer & JPEG compressor
│   │   ├── samples.ts             # Sample definitions & offline fallback schedules
│   │   └── schedule-helpers.ts    # .ics calendar generator, family share text, pharmacist Qs
│   └── types/prescription.ts      # Strict TypeScript interfaces
├── .env.example                   # Environment variable template
└── LICENSE                        # MIT License
```

---

## Medical Safety Disclaimer

> *ClearDose is an educational clarity tool and does not replace medical advice. Always verify dosages and interactions with your doctor or pharmacist.*

---

<div align="center">

**Powered by ASER HAMADA** · Built for **HackTheCure (Devpost)**

</div>
