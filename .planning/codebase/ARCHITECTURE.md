<!-- refreshed: 2026-09-09 -->
# Architecture

**Analysis Date:** 2026-09-09

## System Overview

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        Next.js App Router (UI Layer)                   │
├───────────────────┬───────────────────┬────────────────────────────────┤
│  Dashboard & Hub  │  Lesson Planner   │  Mastery & TOS Tracker         │
│  `src/app/page`   │  `src/app/gen`   │  `src/app/mastery-tracker`     │
├───────────────────┼───────────────────┼────────────────────────────────┤
│  Quiz/Exam Maker  │  Activity Sheets  │  Presentation Deck (PPTX)      │
│  `src/app/quiz`   │  `src/app/act`   │  `src/app/presentation`       │
└─────────┬─────────┴─────────┬─────────┴───────────────┬────────────────┘
          │                   │                         │
          ▼                   ▼                         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                  Client-Side State & Document Engines                  │
├────────────────────────────────────────────────────────────────────────┤
│  - Offline LocalStorage (`drafted_lesson_plans`, `mastery_reports`, etc.)│
│  - In-Browser PDF/Print Engine (`src/components/preview/LessonPreview`) │
│  - In-Browser PPTX Builder (`pptxgenjs` via `src/app/presentation`)   │
│  - Direct Client AI Fallback (`src/lib/gemini.ts`, `src/lib/aiFallback`)│
└─────────┬───────────────────┬─────────────────────────┬────────────────┘
          │                   │                         │
          │                   ▼                         │
          │    ┌───────────────────────────────┐        │
          │    │    Next.js API Route Layer    │        │
          │    ├───────────────────────────────┤        │
          │    │ `/api/generate-lesson`        │        │
          │    │ `/api/extract-curriculum`     │        │
          │    │ `/api/feedback`               │        │
          │    └──────────────┬────────────────┘        │
          │                   │                         │
          ▼                   ▼                         ▼
┌───────────────────┬───────────────────┬────────────────────────────────┐
│ Google Gemini API │ Supabase Database │ SMTP Mail Relay                │
│ (Generative AI)   │ (Cloud Sync)      │ (`nodemailer`)               │
└───────────────────┴───────────────────┴────────────────────────────────┘
```

## Architectural Layers

1. **Presentation / UI Layer (`src/app/`, `src/components/`):**
   - Implemented via Next.js App Router with React client components (`'use client'`).
   - Feature-specific interactive screens for Lesson Planning (`src/app/generator/page.tsx`), Mastery Tracking (`src/app/mastery-tracker/page.tsx`), Quiz Generation (`src/app/quiz-maker/page.tsx`), Activity Sheets (`src/app/activity-sheets/page.tsx`), and Slide Presentations (`src/app/presentation/page.tsx`).
   - Shared feedback widget rendered globally in RootLayout (`src/components/feedback/FeedbackWidget.tsx`, `src/app/layout.tsx`).

2. **Domain & Document Generation Layer (`src/components/document/`, `src/components/forms/`):**
   - Renders pixel-perfect official DepEd templates matching DepEd Order No. 3 s.2026 guidelines.
   - Form components (`src/components/forms/GeneratorForm.tsx`, `src/components/forms/TOSInteractiveGrid.tsx`, `src/components/forms/DepEdItemAnalysisTable.tsx`) manage complex state such as cognitive level distribution, MPS formulas, and PPST indicator mapping.
   - PDF templates (`src/components/document/PDFTemplate.tsx`, `src/components/document/COTTemplate.tsx`, `src/components/document/DepEdItemAnalysisPDF.tsx`, `src/components/document/MasteryReportPDF.tsx`) convert React component hierarchies into printable HTML via `renderToString`.

3. **Client Services & Infrastructure Layer (`src/lib/`):**
   - AI generation with multi-model fallback hierarchy (`src/lib/gemini.ts`, `src/lib/aiFallback.ts`).
   - Resilient JSON parsing and sanitization (`src/lib/utils.ts`).
   - Optional database client initialization (`src/lib/supabase.ts`).

4. **API Gateway Layer (`src/app/api/`):**
   - Serverless NextRequest/NextResponse endpoints handling multipart file ingestion (`src/app/api/extract-curriculum/route.ts`), server-side lesson generation (`src/app/api/generate-lesson/route.ts`), and secure SMTP email dispatch (`src/app/api/feedback/route.ts`).

5. **Persistence Layer:**
   - Client-side primary: HTML5 `localStorage` enables instantaneous zero-network offline access.
   - Cloud secondary: Supabase PostgreSQL tables (`supabase/schema.sql`) with Row Level Security for shared curriculum repositories and multi-user backup.

## Data Flow

1. **Curriculum Ingestion Flow:**
   - Teacher uploads PDF/CSV/TXT Budget of Work in `src/components/forms/CurriculumUpload.tsx`.
   - Client parses file locally or passes FormData to `src/app/api/extract-curriculum/route.ts`.
   - Gemini models extract competencies, terms, and weeks into structured JSON.
   - Parsed curriculum is stored in `localStorage` key `extracted_curriculums` (and optionally saved to Supabase table `curriculums`).

2. **Lesson Plan Generation Flow:**
   - Teacher selects Subject, Term, and Week in `src/components/forms/GeneratorForm.tsx`.
   - Matching competencies auto-populate from `localStorage`.
   - Teacher customizes Learner Context, Cross-Curricular Integrations, and COT indicators.
   - Prompt sent to Gemini with strict JSON schema instructions.
   - Response sanitized and parsed via `safeParseJson` (`src/lib/utils.ts`).
   - Validated `DepEdLessonPlan` stored in `localStorage` key `drafted_lesson_plans` and displayed in `src/components/preview/LessonPreview.tsx`.

3. **Mastery Tracking & Item Analysis Flow:**
   - Teacher enters or imports exam results in `src/app/mastery-tracker/page.tsx`.
   - `TOSInteractiveGrid.tsx` recalculates item weights, cognitive distribution, and placements.
   - `DepEdItemAnalysisTable.tsx` calculates Difficulty Index, Discrimination Index, and Action Decisions (Retain, Revise, Reject).
   - `MasteryCharts.tsx` renders MPS bars, cognitive distribution, and mastery category breakdowns.
   - Gemini drafts remedial action plans for Least Mastered competencies.
   - Reports exported to PDF via `MasteryReportPDF.tsx` and `DepEdItemAnalysisPDF.tsx`.

## Key Abstractions

**DepEdLessonPlan:**
- Purpose: Represents the standard 2026 DepEd Daily Lesson Log (DLL) under DO 3 s.2026.
- Location: `src/types/index.ts`
- Pattern: Deeply nested hierarchical interface with Header, Intentions, Session Matrix, Learning Experience Journey, Continuous Evaluation, Ways Forward, and Self-Check Rubric.

**COTData (Classroom Observation Tool):**
- Purpose: Maps Classroom Observation Protocol annotations and PPST indicators across 3-year cycles (Cycle A, B, C).
- Location: `src/types/index.ts`, `src/components/forms/GeneratorForm.tsx`
- Pattern: Matrix structure aligning session steps with PPST career stages (Beginning, Proficient, Highly Proficient).

**CompetencyMasteryReport:**
- Purpose: Captures whole-class assessment results, Mean Percentage Scores (MPS), and remediation plans.
- Location: `src/types/index.ts`
- Pattern: Aggregate container linking TOS grid rows, item analysis entries, and ranked competency mastery items.

**safeParseJson:**
- Purpose: Fault-tolerant extraction of JSON payloads from LLM responses containing markdown code fences, preambles, or unescaped control characters.
- Location: `src/lib/utils.ts`
- Pattern: Multi-pass parser with brace detection and unicode control character escaping.

**generateWithFallback:**
- Purpose: Resilient LLM execution attempting requests through a prioritized hierarchy of Gemini and Groq models.
- Location: `src/lib/aiFallback.ts`, `src/lib/gemini.ts`
- Pattern: Chain of responsibility / sequential fallback with detailed error aggregation.

## Entry Points

**Dashboard:**
- Location: `src/app/page.tsx`
- Triggers: User navigation to root URL `/`
- Responsibilities: Displays welcome hero, global API key setup, quick launch action blocks, teacher tutorial modal, and Teacher's Retrieval Hub.

**Lesson Generator:**
- Location: `src/app/generator/page.tsx`
- Triggers: Navigation to `/generator`
- Responsibilities: Houses `GeneratorForm.tsx`, manages lesson plan generation state, and opens `LessonPreview.tsx` modal.

**Mastery Tracker:**
- Location: `src/app/mastery-tracker/page.tsx`
- Triggers: Navigation to `/mastery-tracker`
- Responsibilities: Interactive Table of Specifications (TOS), DepEd Item Analysis, MPS calculation, and AI remedial plan synthesis.

**Quiz Maker:**
- Location: `src/app/quiz-maker/page.tsx`
- Triggers: Navigation to `/quiz-maker`
- Responsibilities: Creates standardized summative tests, answer keys, and TOS tables from lesson plan competencies.

**Presentation Generator:**
- Location: `src/app/presentation/page.tsx`
- Triggers: Navigation to `/presentation`
- Responsibilities: Drafts structured slide decks and exports native `.pptx` files via `pptxgenjs`.

**Activity Sheets Builder:**
- Location: `src/app/activity-sheets/page.tsx`
- Triggers: Navigation to `/activity-sheets`
- Responsibilities: Creates structured student activity worksheets with performance rubrics.

**Curriculum & App Settings:**
- Location: `src/app/settings/page.tsx`
- Triggers: Navigation to `/settings`
- Responsibilities: Uploads and parses curriculum guides, selects default Gemini models, manages signatories.

## Architectural Constraints

- **Client Storage Quotas:** Primary persistence uses browser `localStorage`, constrained to approximately 5MB-10MB depending on the browser. Large files or many PDF assets must not be stored as raw base64 in `localStorage`.
- **Single-Threaded UI Execution:** Heavy calculations (e.g. 100-item analysis matrix, PPTX binary compilation) run on the browser main thread.
- **DepEd Print Layout Requirements:** Lesson plans must render to exact dimensions: Long Legal Landscape (`13in x 8.5in`), 0 margins, with specific header typography and signatory table blocks.
- **BYOK (Bring Your Own Key):** The application relies on client-provided Google AI Studio API keys to avoid centralized API quota exhaustion.

## Anti-Patterns

### Storing Unsanitized AI Responses in State

**What happens:** Directly feeding raw LLM text into `JSON.parse()` crashes when the LLM outputs markdown backticks (```json) or commentary.
**Why it's wrong:** Breaks user experience and loses unsaved form input.
**Do this instead:** Always route AI strings through `safeParseJson()` in `src/lib/utils.ts`.

### Hardcoding Institutional Signatories

**What happens:** Embedding hardcoded teacher or principal names in document headers.
**Why it's wrong:** Disallows customization across grade levels and departments.
**Do this instead:** Use dynamic signatory lists (`SelectedSignatory[]` in `src/types/index.ts`) managed via `SignatoryForm.tsx` or page signatory state.

## Error Handling

**Strategy:** Multi-tier defensive degradation:
1. Try user-preferred model (e.g., `gemini-2.5-pro`).
2. Cascade through speed-optimized fallback models (`gemini-2.5-flash`, `gemini-2.0-flash`, etc.).
3. If database operations fail, degrade to `localStorage` without interrupting generation.
4. If SMTP dispatch fails, log to server console and inform user gracefully.

## Cross-Cutting Concerns

**Logging:** Standard console output with semantic prefixes (`console.log`, `console.warn`, `console.error`).
**Validation:** Form-level validation in client components; type safety enforced at compile time via `src/types/index.ts`.
**Authentication:** BYOK client API key stored in browser `localStorage` and transferred in client SDK invocations.

---

*Architecture analysis: 2026-09-09*
