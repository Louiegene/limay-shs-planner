# Phase 7: Test Coverage & Formula Hardening - Context

**Gathered:** 2026-09-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Ensure 100% mathematical, statistical, and psychometric accuracy for all DepEd Table of Specifications (TOS) and Item Analysis formulas through dedicated pure functions and an automated Vitest test suite.

In scope:
- Extraction of calculation formulas from `TOSInteractiveGrid.tsx` and `DepEdItemAnalysisTable.tsx` into `src/lib/assessment.ts`
- Unit test suite `tests/assessment.test.ts` verifying Difficulty Index, Discrimination Index, action decisions, weight distributions, item placement intervals, and Mean Percentage Score (MPS)
- Division-by-zero safeguards for zero-hour and zero-student edge cases

Out of scope:
- UI redesign or styling changes to the mastery tracker or TOS grid
- Zod schema validation for AI generation responses (belongs in Phase 8)
- IndexedDB database migrations (belongs in Phase 9)
</domain>

<decisions>
## Implementation Decisions

### Calculation Logic Architecture
- **D-01:** Extract all TOS and Item Analysis mathematical logic into a single cohesive library at `src/lib/assessment.ts`. — **Reversibility:** reversible
- **D-02:** Implement calculations as pure functions with immutable return values (e.g. `calculateTOSWeights`, `calculateItemPlacements`, `calculateDifficultyIndex`, `calculateDiscriminationIndex`, `calculateMPS`). Inputs are never mutated. — **Reversibility:** reversible
- **D-03:** Enforce safe default fallbacks for edge cases: return `0` instead of `NaN` or `Infinity` when total hours or student counts are 0. — **Reversibility:** reversible

### Test Suite Organization
- **D-04:** Place all new test suites in `tests/assessment.test.ts` executed via Vitest (`npm test`), consistent with existing `tests/utils.test.ts`. — **Reversibility:** reversible

### DepEd Formula Specifications
- **D-05:** Enforce exact DepEd difficulty index classifications:
  - `P >= 0.86`: Very Easy
  - `0.66 <= P <= 0.85`: Easy
  - `0.36 <= P <= 0.65`: Average
  - `0.16 <= P <= 0.35`: Difficult
  - `P < 0.16`: Very Difficult
- **D-06:** Enforce standard 27% upper/lower group discrimination calculation `D = (UG - LG) / n` where `n = round(N * 0.27)`.
- **D-07:** Enforce standard DepEd action decisions:
  - `Retain`: Average difficulty (`0.36 <= P <= 0.65`) and positive discrimination (`D >= 0.20`)
  - `Revise`: Low positive discrimination (`0.00 <= D < 0.20`) or non-average difficulty with acceptable discrimination
  - `Reject`: Negative discrimination (`D < 0.00`) or extreme difficulty (Very Easy / Very Difficult)

### the agent's Discretion
- Internal helper function breakdown within `src/lib/assessment.ts`.
- Synthetic test data values in `tests/assessment.test.ts` covering typical 40-student classroom scenarios.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Architecture & Conventions
- `.planning/codebase/CONVENTIONS.md` — Coding style, naming patterns, pure function design
- `.planning/codebase/TESTING.md` — Vitest framework configuration and assertion patterns
- `.planning/REQUIREMENTS.md` — ARCH-03 requirement specification
- `.planning/ROADMAP.md` — Phase 7 success criteria and plan outlines

### Existing Component Implementations
- `src/components/forms/TOSInteractiveGrid.tsx` — Existing interactive TOS state and placement logic
- `src/components/forms/DepEdItemAnalysisTable.tsx` — Existing item analysis formulas and DepEd thresholds
- `src/types/index.ts` — `TOSGridRow`, `ItemAnalysisEntry`, `CompetencyMasteryItem` definitions
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/types/index.ts`: Types `TOSGridRow`, `ItemAnalysisEntry`, `CompetencyMasteryItem` already define all data shapes.
- `tests/utils.test.ts`: Existing Vitest configuration and runner setup.

### Established Patterns
- Pure helper functions in `src/lib/` with strict type annotations.
- Vitest `describe`, `it`, `expect` assertion style.

### Integration Points
- `TOSInteractiveGrid.tsx` will import `calculateTOSGrid` from `src/lib/assessment.ts`.
- `DepEdItemAnalysisTable.tsx` will import metric calculation helpers from `src/lib/assessment.ts`.
</code_context>

<specifics>
## Specific Ideas
- Ensure boundary tests explicitly check edge cases: 0 hours taught, single item placement ("1"), multi-item placement range ("1 - 5"), zero test-takers, 100% correct, and 0% correct.
</specifics>

<deferred>
## Deferred Ideas
None — discussion stayed within phase scope.
</deferred>

---

*Phase: 07-test-coverage-formula-hardening*
*Context gathered: 2026-09-09*
