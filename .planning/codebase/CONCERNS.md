# Codebase Concerns

**Analysis Date:** 2026-09-09

## Tech Debt

**Monolithic Page and Form Components:**
- Issue: Core features bundle massive amounts of state, complex prompt templates, UI rendering, and PDF/PPTX logic in single giant files (each >1,000 to 2,100 lines).
- Files:
  - `src/app/quiz-maker/page.tsx` (2,132 lines)
  - `src/components/forms/GeneratorForm.tsx` (2,077 lines)
  - `src/app/presentation/page.tsx` (1,246 lines)
  - `src/app/mastery-tracker/page.tsx` (1,107 lines)
  - `src/app/activity-sheets/page.tsx` (1,048 lines)
- Impact: High cognitive load when editing, increased risk of regressions, difficulty in writing isolated unit tests, and slower developer build reload times.
- Fix approach: Extract domain prompt generators into dedicated prompt factory modules (e.g. `src/prompts/`), decompose sub-views into modular sub-components, and decouple business logic into custom hooks.

**Component Placeholder Stubs:**
- Issue: Stub component exists with no functional implementation.
- Files: `src/components/forms/SubjectForm.tsx` (4 lines: `<form>Form Placeholder</form>`).
- Impact: Dead code that confuses newcomers.
- Fix approach: Implement full subject selector form or deprecate and remove if superseded by `GeneratorForm.tsx` / `CurriculumUpload.tsx`.

**Dual AI Execution Pathways:**
- Issue: Generator forms call Google Gemini API directly on the client via `@google/generative-ai`, while parallel Next.js API routes exist at `src/app/api/generate-lesson/route.ts` and `src/app/api/extract-curriculum/route.ts`.
- Files: `src/components/forms/GeneratorForm.tsx`, `src/app/api/generate-lesson/route.ts`, `src/lib/aiFallback.ts`.
- Impact: Duplication of prompt engineering strings and schema definitions across client and server.
- Fix approach: Unify AI dispatch through a standardized API client service or consolidated server actions/routes.

## Known Bugs

**Preview Status Features:**
- Symptoms: User dashboard marks Presentation, Activity Sheets, and Quiz Maker with preview badges and warns: *(Under development; may generate inaccurate output)*.
- Files: `src/app/page.tsx`, `src/app/presentation/page.tsx`, `src/app/activity-sheets/page.tsx`, `src/app/quiz-maker/page.tsx`.
- Trigger: Occurs when LLMs generate malformed questions or hallucinate unaligned competencies for non-standard subjects.
- Workaround: Teachers must manually review and edit generated output before printing.

**Browser Popup Blocker on Print Export:**
- Symptoms: Clicking export PDF button sometimes fails silently or shows browser warning.
- Files: `src/components/preview/LessonPreview.tsx` (`handleExportPDF`), `src/app/mastery-tracker/page.tsx`.
- Trigger: `window.open('', '_blank')` blocked by strict browser popup blockers if not triggered directly by a trusted synchronous user event.
- Workaround: Displaying modal warning prompting users to allow popups from the site.

## Security Considerations

**Client-Side API Key Exposure in LocalStorage:**
- Risk: Google Gemini API keys are saved unencrypted in browser `localStorage` (`localStorage.getItem('gemini_api_key')`).
- Files: `src/app/page.tsx`, `src/app/settings/page.tsx`, `src/components/forms/GeneratorForm.tsx`.
- Current mitigation: Keys are kept local to the user's machine and are never logged to public endpoints.
- Recommendations: Implement strict Content Security Policy (CSP) headers to prevent XSS exfiltration; provide option for server-side key storage when hosting multi-user instances.

**Permissive Supabase Row-Level Security Policies:**
- Risk: Database schema enables RLS but grants unrestricted public read/write access.
- Files: `supabase/schema.sql` (`CREATE POLICY "Public Access" ON ... FOR ALL USING (true);`).
- Current mitigation: Supabase is optional and requires project-specific URL/keys.
- Recommendations: Update RLS policies to restrict mutations or bind access to authenticated user tokens (`auth.uid()`) before production multi-tenant deployment.

## Performance Bottlenecks

**Deep Reasoning Generation Latency:**
- Problem: Generating comprehensive 4-session lesson plans with full COT matrices using `gemini-2.5-pro` can take 30 to 60+ seconds.
- Files: `src/components/forms/GeneratorForm.tsx`, `src/app/api/generate-lesson/route.ts`.
- Cause: Very large prompt context and deep pedagogical JSON response structures.
- Improvement path: Provide user feedback with step-by-step progress bars and recommend `gemini-2.5-flash` for immediate drafts, reserving Pro for finalized reviews.

**Client-Side PowerPoint Generation Thread Blocking:**
- Problem: Compiling large `.pptx` slide decks with custom themes on the main UI thread causes temporary UI unresponsiveness.
- Files: `src/app/presentation/page.tsx` (`pptxgenjs` export).
- Cause: Synchronous file serialization in browser memory.
- Improvement path: Offload presentation generation to a Web Worker.

## Fragile Areas

**DepEd Lesson Plan JSON Schema Matching:**
- Files: `src/types/index.ts`, `src/components/document/PDFTemplate.tsx`, `src/components/forms/GeneratorForm.tsx`.
- Why fragile: `PDFTemplate.tsx` expects exact schema structure: `data.header`, `data.intentions.curriculum_standards`, `data.session_matrix.session_1`, `data.learning_experience_journey.session_1.integration_grid`. Any missing key or unexpected schema mutation from the LLM results in undefined renders or empty table cells in official prints.
- Safe modification: Validate generated JSON against a Zod schema before storing or passing to document templates.
- Test coverage: No schema validation tests currently exist.

## Scaling Limits

**Browser LocalStorage Storage Quota:**
- Current capacity: ~5MB to 10MB per browser origin.
- Limit: Storing multiple full-year curriculums and dozens of lesson plan drafts will eventually trigger `QuotaExceededError`.
- Scaling path: Migrate high-volume client storage to IndexedDB (e.g. via `idb` or `dexie`), keeping `localStorage` only for lightweight configuration preferences.

## Dependencies at Risk

**Gemini Model ID Deprecation:**
- Risk: Fast-paced Google Generative AI model retirement (e.g., legacy `gemini-1.5` models or `gemini-3-flash-preview`).
- Files: `src/lib/gemini.ts` (`MODEL_OPTIONS`, `DEFAULT_PREFERRED_MODELS`).
- Impact: Hardcoded model strings will return 404 or 400 Bad Request once deprecated by Google.
- Migration plan: Maintain dynamic fallback list with `detectBestGeminiModel` and auto-latest aliases (`gemini-flash-latest`).

## Missing Critical Features

**One-Click Backup & Restore:**
- Problem: Teachers working across multiple devices (e.g. school computer vs home laptop) cannot easily synchronize their local drafts without manual JSON export or configured Supabase credentials.
- Blocks: Portable offline workflows.

**Comprehensive Zod Schema Validation:**
- Problem: Validation relies on defensive optional chaining (`?.`) in templates instead of schema enforcement.
- Blocks: Robust error recovery when LLMs omit nested objects.

## Test Coverage Gaps

**Item Analysis & TOS Mathematical Reductions:**
- What's not tested: Difficulty Index, Discrimination Index, Cognitive Level distribution, Item placement intervals, and MPS formulas.
- Files: `src/components/forms/TOSInteractiveGrid.tsx`, `src/components/forms/DepEdItemAnalysisTable.tsx`.
- Risk: Calculation errors could result in incorrect DepEd assessment reports.
- Priority: High.

**Multi-Model AI Fallback Loop:**
- What's not tested: Cascading behavior when primary model fails, key checking, and combined error formatting.
- Files: `src/lib/aiFallback.ts`, `src/lib/gemini.ts`.
- Risk: Fallback loop failing to catch specific provider errors.
- Priority: Medium.

---

*Concerns audit: 2026-09-09*
