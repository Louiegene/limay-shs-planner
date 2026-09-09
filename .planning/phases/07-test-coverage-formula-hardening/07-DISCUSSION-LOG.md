# Phase 7: Test Coverage & Formula Hardening - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-09
**Phase:** 7-Test Coverage & Formula Hardening
**Areas discussed:** Calculation Logic Extraction

---

## Calculation Logic Extraction

| Option | Description | Selected |
|--------|-------------|----------|
| src/lib/assessment.ts | Single cohesive module housing all assessment formulas | ✓ |
| src/lib/tos.ts & src/lib/itemAnalysis.ts | Split into two dedicated modules | |
| Export helpers directly from components | Keep co-located in components | |

**User's choice:** src/lib/assessment.ts
**Notes:** Decided on a centralized, pure helper module for all assessment mathematics.

| Option | Description | Selected |
|--------|-------------|----------|
| Pure functions with immutable return values | Functions accept inputs and return new computed objects | ✓ |
| In-place object mutation | Mutate passed objects directly | |
| Class-based Service | AssessmentEngine class with static methods | |

**User's choice:** Pure functions with immutable return values
**Notes:** Ensures clean, side-effect-free unit tests and prevents unintended state mutations in React components.

| Option | Description | Selected |
|--------|-------------|----------|
| Safe default numeric fallbacks | Guard against division-by-zero, return 0 instead of NaN | ✓ |
| Throw descriptive errors | Throw RangeError if zero or negative students | |
| Return null / undefined | Mark calculated metrics as null | |

**User's choice:** Safe default numeric fallbacks
**Notes:** Prevents UI crashes when teachers initialize empty forms or start new evaluation cycles.

| Option | Description | Selected |
|--------|-------------|----------|
| tests/assessment.test.ts | Dedicated test file in root tests/ directory | ✓ |
| Separate test files | tests/tos.test.ts & tests/item-analysis.test.ts | |
| src/lib/assessment.test.ts | Co-located in src/lib/ | |

**User's choice:** tests/assessment.test.ts
**Notes:** Consistent with existing tests/utils.test.ts structure in Vitest runner.

---

## the agent's Discretion
- Internal helper decomposition inside `src/lib/assessment.ts`.
- Synthetic test data values in `tests/assessment.test.ts` covering typical 40-student classroom scenarios.

## Deferred Ideas
None — discussion stayed within phase scope.
