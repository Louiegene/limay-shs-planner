# Phase 8: Schema Validation & AI Error Resilience - Context

**Gathered:** 2026-09-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Guard document templates, AI generation pipelines, and preview components against missing fields, truncated payloads, or unexpected formatting variations from generative AI models using Zod runtime validation, multi-pass JSON auto-healing, and defensive UI error boundaries.

In scope:
- Installation and integration of `zod` schema library
- Modular schema contracts in `src/lib/schemas/` covering `DepEdLessonPlan`, `COTData`, `CurriculumExtractionResult`, and `QuizQuestion`
- Multi-pass JSON auto-healer in `safeParseJson` (control character sanitation, trailing comma removal, and stack-based unclosed quote/bracket balancer)
- Template safety boundaries (`TemplateErrorBoundary`) and normalization helpers with default fallbacks
- Vitest automated test suite in `tests/schemas.test.ts` verifying Zod schemas and corrupted JSON recovery

Out of scope:
- IndexedDB storage engine wrapper and JSON backup/restore (belongs in Phase 9)
- Refactoring large 2,000+ line components into modular step factories (belongs in Phase 10)
- Changes to AI prompt text or Gemini API client instantiation logic
</domain>

<decisions>
## Implementation Decisions

### Schema Architecture & Contracts
- **D-01:** Install `zod` and implement modular schemas under `src/lib/schemas/`:
  - `src/lib/schemas/lessonPlan.ts`: `depEdLessonPlanSchema` validating `DepEdLessonPlan`
  - `src/lib/schemas/cot.ts`: `cotDataSchema` validating `COTData`
  - `src/lib/schemas/curriculum.ts`: `curriculumExtractionSchema` validating curriculum extraction results
  - `src/lib/schemas/quiz.ts`: `quizGenerationSchema` validating quiz question structures
  - `src/lib/schemas/index.ts`: unified exports of schemas and inferred TypeScript types — **Reversibility:** reversible
- **D-02:** Integrate schema validation into `safeParseJson<T>(input: string, schema?: z.ZodType<T>): T`. When a schema is supplied, run `schema.parse()` with `.default()` definitions that populate empty fallbacks for optional or missing nested fields instead of rejecting valid partial generation. — **Reversibility:** reversible

### JSON Auto-Healing & Fault Tolerance
- **D-03:** Implement multi-pass JSON auto-healing in `src/lib/utils.ts` (or helper `src/lib/jsonHealer.ts`):
  - Pass 1: Standard `JSON.parse` after stripping markdown code fences.
  - Pass 2: Control character sanitation (escaping raw newlines, carriage returns, and tabs in string literals).
  - Pass 3: Trailing comma removal via regex (`replace(/,(\s*[}\]])/g, '$1')`).
  - Pass 4: Stack-based unclosed string & bracket balancer (closing open double quotes, brackets `]`, and curly braces `}`).
  - Only throws if all healing passes fail. — **Reversibility:** reversible

### UI Template Safety Boundaries & Fallbacks
- **D-04:** Provide dual safety protections:
  - Create `TemplateErrorBoundary` in `src/components/ui/TemplateErrorBoundary.tsx` that catches render crashes in document previews and presents a clean recovery card instead of breaking the entire app.
  - Implement `ensureLessonPlanDefaults` in `src/lib/schemas/lessonPlan.ts` guaranteeing session matrix and differentiation flows always have valid empty structures. — **Reversibility:** reversible

### Test Suite Organization
- **D-05:** Place test suites in `tests/schemas.test.ts` executed via Vitest (`npm test`), testing schema contracts against valid/invalid fixtures, corrupted/truncated JSON strings, and missing-field default filling. — **Reversibility:** reversible

### the agent's Discretion
- Internal helper decomposition for stack-based bracket closer in `src/lib/jsonHealer.ts`.
- Exact schema field descriptions and Zod error formatting.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Architecture & Conventions
- `.planning/codebase/STACK.md` — Stack dependencies and runtime versions
- `.planning/codebase/CONVENTIONS.md` — Coding style, pure function design, error handling
- `.planning/codebase/TESTING.md` — Vitest configuration and assertion patterns
- `.planning/REQUIREMENTS.md` — ARCH-01 requirement specification
- `.planning/ROADMAP.md` — Phase 8 success criteria and plan outlines

### Existing Component & Type Implementations
- `src/types/index.ts` — `DepEdLessonPlan`, `COTData`, `CompetencyMasteryItem`, `QuizQuestion`
- `src/lib/utils.ts` — Existing `safeParseJson` parser
- `src/components/document/LessonPlanPDF.tsx` — PDF render document structure
- `src/components/document/LessonPlanPreview.tsx` — Lesson plan live preview matrix
- `src/app/api/generate-lesson/route.ts` — Lesson generator API route calling `safeParseJson`
- `src/app/api/extract-curriculum/route.ts` — Curriculum extractor API route calling `safeParseJson`
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/types/index.ts`: TypeScript interfaces for `DepEdLessonPlan`, `COTData`, and quiz structures define the exact target types for `z.infer`.
- `src/lib/utils.ts`: `safeParseJson` already handles markdown fence removal and control character escaping.

### Established Patterns
- Pure functional helper functions in `src/lib/` with strict TypeScript annotations.
- Vitest testing pattern in `tests/*.test.ts`.

### Integration Points
- `src/app/api/generate-lesson/route.ts`: pass `depEdLessonPlanSchema` to `safeParseJson`.
- `src/app/api/extract-curriculum/route.ts`: pass `curriculumExtractionSchema` to `safeParseJson`.
- `src/components/forms/GeneratorForm.tsx`: safe parsing of lesson plan generations.
- `src/components/document/LessonPlanPreview.tsx`: wrapped in `TemplateErrorBoundary`.
</code_context>

<specifics>
## Specific Ideas
- Test truncated JSON scenarios where AI output stops mid-sentence or mid-object: e.g. `{"header": {"lesson_title": "Quadratic Functions", "sessions": [{"id": 1` should be auto-closed with `]}}`.
- Test trailing commas: e.g. `{"a": [1, 2, 3,], "b": {"c": "test",},}` should be repaired and parsed.
</specifics>

<deferred>
## Deferred Ideas
None — discussion stayed within phase scope.
</deferred>

---

*Phase: 08-schema-validation-ai-error-resilience*
*Context gathered: 2026-09-09*
