# Phase 8: Schema Validation & AI Error Resilience - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-09
**Phase:** 08-schema-validation-ai-error-resilience
**Areas discussed:** Zod Schema Architecture & safeParseJson integration, Corrupted LLM JSON Auto-Healing & Resilience, UI Template Safety Boundaries & Default Fallbacks

---

## Area 1: Zod Schema Architecture & safeParseJson integration

| Option | Description | Selected |
|--------|-------------|:--------:|
| Modular src/lib/schemas/ with safeParseJson(input, schema?) applying defaults on missing fields | Dedicated modular schemas in `src/lib/schemas/` with `.default()` definitions so missing optional fields are auto-filled | ✓ |
| Strict schema validation throwing explicit descriptive ZodError paths | Strict validation throwing errors on any field variance | |
| Single monolithic src/lib/schemas.ts file | Single file with strict validation | |

**User's choice:** Modular src/lib/schemas/ with safeParseJson(input, schema?) applying defaults on missing fields
**Notes:** Enables seamless parsing while guarding against runtime failures when generative AI omits optional sub-fields.

---

## Area 2: Corrupted LLM JSON Auto-Healing & Resilience

| Option | Description | Selected |
|--------|-------------|:--------:|
| Multi-pass auto-healer in safeParseJson: stack bracket closer, trailing comma remover, and control char sanitizer | Multi-stage recovery repairing trailing commas, unclosed quotes, and unbalanced brackets/braces | ✓ |
| Dedicated src/lib/jsonHealer.ts module | Independent module with specialized healing algorithms | |
| Lightweight regex-only repair | Basic regex for trailing commas and closing brackets | |

**User's choice:** Multi-pass auto-healer in safeParseJson: stack bracket closer, trailing comma remover, and control char sanitizer
**Notes:** Prevents common LLM token-limit truncation issues from crashing instructional generation workflows.

---

## Area 3: UI Template Safety Boundaries & Default Fallbacks

| Option | Description | Selected |
|--------|-------------|:--------:|
| Both: Schema defaults via Zod + lightweight TemplateErrorBoundary with safe normalization helpers | Comprehensive defense with schema `.default()` fallbacks, normalization helpers, and React error boundaries | ✓ |
| Schema defaults only | Zod schemas supply default empty shapes for optional nested objects | |
| Defensive optional chaining & normalization helpers in components only | Purely component-level safety | |

**User's choice:** Both: Schema defaults via Zod + lightweight TemplateErrorBoundary with safe normalization helpers
**Notes:** Eliminates `Cannot read properties of undefined` crashes in print previews and export pipelines.

---

## the agent's Discretion

- Internal implementation details of the stack-based unclosed quote and bracket balancer.
- Field-level Zod custom error messages and warning logs.

## Deferred Ideas

None — discussion remained strictly within the scope of Phase 8.
