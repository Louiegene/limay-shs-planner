# Roadmap: Limay SHS Project L.I.G.H.T.

## Overview

Limay SHS Project L.I.G.H.T. has established its baseline operational capabilities across six foundational modules: core scaffolding, AI engine integration, curriculum ingestion, DO 3 s.2026 lesson planning, signatories management, and mastery analytics. The upcoming roadmap phases focus on architecture hardening, test coverage expansion, data portability, and production-grade validation.

## Phases

- [x] **Phase 1: Foundation & Core Scaffolding** - Next.js App Router, Tailwind theme, Vitest, and API plumbing
- [x] **Phase 2: Curriculum Ingestion Engine** - BOW document parsing, competency extraction, and local storage
- [x] **Phase 3: DO 3 s.2026 ILAW Lesson Planner** - 4-session lesson log matrix, COT PPST indicators, and Long Legal PDF export
- [x] **Phase 4: Dynamic Signatories Management** - Personnel pool in settings and 4-column document sign-off layout
- [x] **Phase 5: Table of Specifications & Mastery Tracker** - Interactive TOS grid, DepEd Item Analysis, MPS charts, and remediation plans
- [x] **Phase 6: Classroom Asset Studio & Feedback** - PPTX slide creator, activity sheets, quiz maker, and SMTP feedback widget
- [x] **Phase 7: Test Coverage & Formula Hardening** - Comprehensive Vitest unit tests for TOS matrix calculations and Item Analysis indices (completed 2026-09-09)
- [x] **Phase 8: Schema Validation & AI Error Resilience** - Zod runtime schema validation for LLM responses and defensive error recovery (completed 2026-09-10)
- [ ] **Phase 9: Data Portability & Storage Scaling** - One-click JSON backup/restore and IndexedDB migration for unlimited local storage
- [ ] **Phase 10: Component Modularization** - Refactoring monolithic page components into focused sub-components and prompt factories

## Phase Details

### Phase 7: Test Coverage & Formula Hardening

**Goal**: Ensure 100% mathematical and statistical accuracy for all DepEd Table of Specifications and Item Analysis formulas.
**Depends on**: Phase 5
**Requirements**: ARCH-03
**Success Criteria**:

  1. Unit tests verify Difficulty Index `P = R / N` and discrimination index classifications across all boundary conditions.
  2. TOS grid automatic weight distribution and cumulative item placement intervals tested against edge cases.
  3. Vitest test runner runs in CI/local with zero regressions.

**Plans**: 2 plans

Plans:
**Wave 1**

- [x] 07-01: Unit test suite for TOS Interactive Grid calculations and placement ranges

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 07-02: Unit test suite for DepEd Item Analysis Difficulty and Discrimination metrics

### Phase 8: Schema Validation & AI Error Resilience

**Goal**: Guard document templates against missing fields or unexpected formatting variations from generative AI models.
**Depends on**: Phase 3, Phase 7
**Requirements**: ARCH-01
**Success Criteria**:

  1. Zod schemas validate `DepEdLessonPlan`, `COTData`, and quiz structures before saving to state.
  2. Fallback parser auto-heals corrupted JSON with missing closing brackets or unescaped interior quotes.

**Plans**: 2 plans

Plans:
**Wave 1**

- [x] 08-01: Implement Zod schema contracts and integration in `safeParseJson`

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 08-02: Template safety boundary checks preventing runtime render crashes

### Phase 08.1: UI Polish & Design System Tokens (INSERTED)

**Goal:** Standardize institutional DepEd design tokens, 4-tier typography, 4px spacing scale, accessible SVGs, and action-oriented copywriting across all secondary views to eliminate vibecoded UI patterns.
**Depends on:** Phase 8
**Requirements**: UI-01, UI-02, UI-03
**Success Criteria**:

  1. DepEd brand tokens (`brand-blue` #004A83 and `brand-gold` #BCB47C) and Slate neutral surfaces implemented consistently across Settings, Mastery Tracker, Activity Sheets, Quiz Maker, and Presentation Studio.
  2. Strict typography scale (12px, 14px, 20px, 32px) and 4px spacing scale enforced with zero arbitrary micro-font classes (`text-[10px]`, `text-[11px]`).
  3. Raw Unicode emojis replaced with accessible inline vector SVGs (`aria-hidden="true"`) and all generic CTAs replaced with action verb + noun labels per 08.1-UI-SPEC.md.

**Plans:** 2/2 plans complete

Plans:

- [x] 08.1-01-PLAN.md: Administration & Analytics (Settings, CurriculumUpload, Mastery Tracker, TOSInteractiveGrid, DepEdItemAnalysisTable)
- [x] 08.1-02-PLAN.md: Classroom Studio (Activity Sheets, Quiz Maker, Presentation Studio)

### Phase 9: Data Portability & Storage Scaling

**Goal**: Enable teachers to export, import, and backup all local instructional assets with zero storage quota limitations.
**Depends on**: Phase 8
**Requirements**: DATA-01, DATA-02
**Success Criteria**:

  1. One-click "Export All Data (JSON)" and "Import Backup" buttons in Settings.
  2. IndexedDB adapter seamlessly handles large curriculum guides and multiple lesson plans without QuotaExceededError.

**Plans**: 2 plans

Plans:

- [ ] 09-01: One-click JSON backup and restore utility in Settings
- [ ] 09-02: IndexedDB storage engine wrapper for persistent client assets

### Phase 10: Component Modularization

**Goal**: Refactor 2,000+ line components into clean, maintainable modular structures.
**Depends on**: Phase 8, Phase 9
**Requirements**: ARCH-02
**Success Criteria**:

  1. `GeneratorForm.tsx` decomposed into dedicated step forms, prompt templates, and custom hooks.
  2. `quiz-maker/page.tsx` and `presentation/page.tsx` decoupled into modular views.

**Plans**: 3 plans

Plans:

- [ ] 10-01: Extract prompt engineering templates into dedicated `src/prompts/` directory
- [ ] 10-02: Decompose `GeneratorForm.tsx` into modular sub-components and hooks
- [ ] 10-03: Decompose Quiz Maker and Presentation studio pages

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Core Scaffolding | 3/3 | Complete | 2026-05-13 |
| 2. Curriculum Ingestion Engine | 2/2 | Complete | 2026-05-13 |
| 3. DO 3 s.2026 ILAW Lesson Planner | 3/3 | Complete | 2026-05-13 |
| 4. Dynamic Signatories Management | 2/2 | Complete | 2026-05-14 |
| 5. TOS & Mastery Tracker | 3/3 | Complete | 2026-06-28 |
| 6. Classroom Asset Studio & Feedback | 3/3 | Complete | 2026-07-09 |
| 7. Test Coverage & Formula Hardening | 2/2 | Complete    | 2026-09-09 |
| 8. Schema Validation & AI Resilience | 2/2 | Complete    | 2026-09-10 |
| 8.1. UI Polish & Design System Tokens | 2/2 | Complete | 2026-09-13 |
| 9. Data Portability & Storage Scaling | 0/2 | Pending | - |
| 10. Component Modularization | 0/3 | Pending | - |

---
*Roadmap defined: 2026-09-09*
