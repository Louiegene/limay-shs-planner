# Graph Report - limay-shs-planner  (2026-10-19)

## Corpus Check
- 112 files · ~193,892 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .ico 1, .webmanifest 1)

## Summary
- 711 nodes · 1086 edges · 54 communities (46 shown, 8 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 153 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `976605cc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- mastery-tracker/page.tsx
- getModelFallbackList
- safeParseJson
- package.json
- DepEdLessonPlan
- cot.ts
- react
- GeneratorForm.tsx
- compilerOptions
- assessment.ts
- TemplateErrorBoundary
- next.config.js
- Implementation Decisions
- Limay Senior High School — Project L.I.G.H.T.
- v1 Requirements
- Phase 08.1: UI Polish & Design System Tokens — Verification Report
- Phase 8: Schema Validation & AI Error Resilience - Context
- Phase 7: Test Coverage & Formula Hardening - Context
- Phase 08.1 — UI Design Contract
- Architecture
- LessonPlanPreview.tsx
- Limay SHS Project L.I.G.H.T.
- Design Spec: Signatories Module
- Phase 08.1 Plan 01: Administration and Analytics UI Polish Summary
- Phase Details
- Project State
- Extracted Requirements
- Phase 08.1 Plan 02: Classroom Studio UI Polish Summary
- Design Spec: Limay SHS Planner
- Design Spec: Favicon Update with LSHS Logo
- Technology Stack
- Codebase Structure
- Architecture & Design Decisions
- Phase 8: Schema Validation & AI Error Resilience - Discussion Log
- Limay SHS Planner Implementation Plan
- Signatories Module Implementation Plan
- Technical Constraints
- Background & Implementation Context
- Ingest Synthesis Summary
- Onboarding Summary
- Detailed Findings
- Conflict Detection Report
- Phase 07: Plan 01 Summary
- Phase 07: Plan 02 Summary
- Phase 7: Test Coverage & Formula Hardening - Discussion Log
- Existing Code Insights
- Phase 08: Schema Validation & AI Error Resilience Verification Report
- Favicon Update Implementation Plan
- TemplateErrorBoundary.tsx

## God Nodes (most connected - your core abstractions)
1. `safeParseJson()` - 39 edges
2. `react` - 25 edges
3. `TemplateErrorBoundary` - 23 edges
4. `getModelFallbackList()` - 20 edges
5. `DepEdLessonPlan` - 20 edges
6. `next` - 17 edges
7. `recalculateTOSGrid()` - 16 edges
8. `compilerOptions` - 16 edges
9. `recalculateItemAnalysisEntry()` - 15 edges
10. `ensureLessonPlanDefaults()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Naming Patterns` --references--> `GeneratorFormProps`  [INFERRED]
  .planning/codebase/CONVENTIONS.md → src/components/forms/GeneratorForm.tsx
- `Naming Patterns` --references--> `Props`  [INFERRED]
  .planning/codebase/CONVENTIONS.md → src/components/ui/TemplateErrorBoundary.tsx
- `Pillar 2: Visuals (2/4)` --references--> `TemplateErrorBoundary`  [INFERRED]
  .planning/phases/08-schema-validation-ai-error-resilience/08-UI-REVIEW.md → src/components/ui/TemplateErrorBoundary.tsx
- `Storing Unsanitized AI Responses in State` --references--> `safeParseJson()`  [INFERRED]
  .planning/codebase/ARCHITECTURE.md → src/lib/utils.ts
- `Where to Add New Code` --references--> `safeParseJson()`  [INFERRED]
  .planning/codebase/STRUCTURE.md → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (54 total, 8 thin omitted)

### Community 0 - "mastery-tracker/page.tsx"
Cohesion: 0.14
Nodes (29): Function Design, Naming Patterns, Directory Purposes, Existing Component Implementations, Reusable Assets, react, MasteryTrackerPage(), MasteryCharts() (+21 more)

### Community 1 - "getModelFallbackList"
Cohesion: 0.07
Nodes (34): Code Style, Coding Conventions, Comments, Error Handling, Import Organization, Logging, Module Design, @google/generative-ai (+26 more)

### Community 2 - "safeParseJson"
Cohesion: 0.07
Nodes (33): Common Patterns, Coverage, Fixtures and Factories, Mocking, Test File Organization, Test Framework, Test Structure, Test Types (+25 more)

### Community 3 - "package.json"
Cohesion: 0.05
Nodes (40): dependencies, @google/generative-ai, next, nodemailer, pptxgenjs, react, react-dom, @supabase/supabase-js (+32 more)

### Community 4 - "DepEdLessonPlan"
Cohesion: 0.23
Nodes (12): Artifacts this phase produces, Schema Architecture & Contracts, Phase 8: Schema Validation & AI Error Resilience, COTTemplate(), COTTemplateProps, LessonPlanPreviewProps, formatMarkdown(), PDFTemplate() (+4 more)

### Community 5 - "cot.ts"
Cohesion: 0.04
Nodes (44): cotAdministrativeMetadataSchema, cotCompetenciesAndStandardsSchema, cotDataSchema, COTDataSchemaType, cotDifferentiationFlowSchema, cotFormativeAssessmentSchema, cotLearnerContextSchema, cotLearningObjectivesSchema (+36 more)

### Community 6 - "react"
Cohesion: 0.08
Nodes (15): next, nodemailer, fs, nodemailer, path, metadata, RootLayout(), metadata (+7 more)

### Community 7 - "GeneratorForm.tsx"
Cohesion: 0.06
Nodes (33): Signatory Selection in Generator Implementation Plan, Task 1: Fetch Signatories and Setup State in GeneratorForm, Task 2: Render Signatory Selection UI, Task 3: Update Generator Page and Verification, Codebase Concerns, Dependencies at Risk, Fragile Areas, Known Bugs (+25 more)

### Community 8 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 9 - "assessment.ts"
Cohesion: 0.19
Nodes (29): Artifacts this phase produces, Accomplishments, Artifacts this phase produces, Accomplishments, Calculation Logic Architecture, Anti-Patterns Found, Goal Achievement, Human Verification Required (+21 more)

### Community 10 - "TemplateErrorBoundary"
Cohesion: 0.17
Nodes (12): Artifacts this phase produces, Accomplishments, Performance, Phase 08: Plan 02 Summary, Task Commits, Verification, Goal Achievement, Key Link Verification (+4 more)

### Community 15 - "Implementation Decisions"
Cohesion: 0.12
Nodes (16): Accessible Vector Iconography, Canonical References, Copywriting Contract & Empty States, Developer Discretion, Established Patterns, Existing Code Insights, Implementation Decisions, Integration Points (+8 more)

### Community 16 - "Limay Senior High School — Project L.I.G.H.T."
Cohesion: 0.12
Nodes (16): 1. Daily Lesson Log Matrix (ILAW), 2. Item Analysis & Table of Specifications (TOS), 3. Summative Assessment & Quiz Maker, 4. Learner Activity Sheets, 5. Slide Deck Studio, 6. Teacher Administrative Portal & Signatories Pool, Architecture & Design Principles, Author & Acknowledgements (+8 more)

### Community 17 - "v1 Requirements"
Cohesion: 0.12
Nodes (15): AI Generative Engine & Resilience, Assessment & Mastery Analytics, Core Architecture & Configuration, Curriculum Management, Data Portability & Scaling, Instructional Assets & Collaboration, Lesson Planning & COT Alignment, Out of Scope (+7 more)

### Community 18 - "Phase 08.1: UI Polish & Design System Tokens — Verification Report"
Cohesion: 0.13
Nodes (14): 1. Executive Summary, 2. Requirement Traceability & Verification, 3. Implementation Decision Audit (D-01 to D-06), 4. Specific Automated Code Checks, 5. Automated Test & Build Evidence, 6. Verification Status, A. Micro-Font Elimination Scan, B. Non-Standard Tailwind Color Scan (+6 more)

### Community 19 - "Phase 8: Schema Validation & AI Error Resilience - Context"
Cohesion: 0.14
Nodes (14): Canonical References, Deferred Ideas, Existing Component & Type Implementations, Implementation Decisions, JSON Auto-Healing & Fault Tolerance, Phase 8: Schema Validation & AI Error Resilience - Context, Phase Boundary, Project Architecture & Conventions (+6 more)

### Community 20 - "Phase 7: Test Coverage & Formula Hardening - Context"
Cohesion: 0.14
Nodes (13): Canonical References, Deferred Ideas, DepEd Formula Specifications, Established Patterns, Existing Code Insights, Implementation Decisions, Integration Points, Phase 7: Test Coverage & Formula Hardening - Context (+5 more)

### Community 21 - "Phase 08.1 — UI Design Contract"
Cohesion: 0.14
Nodes (13): Checker Sign-Off, Color, Copywriting Contract, Design System, Focal Points and Visual Hierarchy, Iconography Standards, Phase 08.1 — UI Design Contract, Registry Safety (+5 more)

### Community 22 - "Architecture"
Cohesion: 0.15
Nodes (12): Anti-Patterns, Architectural Constraints, Architectural Layers, Architecture, Cross-Cutting Concerns, Data Flow, Entry Points, Error Handling (+4 more)

### Community 23 - "LessonPlanPreview.tsx"
Cohesion: 0.27
Nodes (9): Files Audited, Phase 08 — UI Review, Pillar 6: Experience Design (2/4), Pillar Scores, Remediation Status (Applied 2026-09-12), Top 3 Priority Fixes, GeneratorPage(), LessonPlanPreview() (+1 more)

### Community 24 - "Limay SHS Project L.I.G.H.T."
Cohesion: 0.17
Nodes (11): Active, Business Context, Constraints, Context, Core Value, Key Decisions, Limay SHS Project L.I.G.H.T., Out of Scope (+3 more)

### Community 25 - "Design Spec: Signatories Module"
Cohesion: 0.18
Nodes (10): 1. Overview, 2. Requirements, 3. Data Model, 4. User Interface, 5. Success Criteria, Design Spec: Signatories Module, Generator Page (`/generator`), `lesson_plans` (Updated) (+2 more)

### Community 26 - "Phase 08.1 Plan 01: Administration and Analytics UI Polish Summary"
Cohesion: 0.18
Nodes (10): Accomplishments, Decisions Made, Deviations from Plan, Files Created/Modified, Issues Encountered, Next Phase Readiness, Performance, Phase 08.1 Plan 01: Administration and Analytics UI Polish Summary (+2 more)

### Community 27 - "Phase Details"
Cohesion: 0.20
Nodes (9): Overview, Phase 08.1: UI Polish & Design System Tokens (INSERTED), Phase 10: Component Modularization, Phase 7: Test Coverage & Formula Hardening, Phase 9: Data Portability & Storage Scaling, Phase Details, Phases, Progress (+1 more)

### Community 28 - "Project State"
Cohesion: 0.20
Nodes (9): Accumulated Context, Blockers/Concerns, Current Position, Decisions, Performance Metrics, Project Reference, Project State, Roadmap Evolution (+1 more)

### Community 29 - "Extracted Requirements"
Cohesion: 0.22
Nodes (8): Extracted Requirements, REQ-brand-favicon-metadata, REQ-curriculum-storage-and-backup, REQ-dynamic-signatory-assignment, REQ-lesson-plan-builder, REQ-live-preview-and-pdf-export, REQ-signatories-pool-management, REQ-signatory-document-layout

### Community 30 - "Phase 08.1 Plan 02: Classroom Studio UI Polish Summary"
Cohesion: 0.22
Nodes (8): 1. Activity Sheets (`src/app/activity-sheets/page.tsx`), 2. Quiz Maker (`src/app/quiz-maker/page.tsx`), 3. Presentation Studio (`src/app/presentation/page.tsx`), Accomplishments, Commits, Performance, Phase 08.1 Plan 02: Classroom Studio UI Polish Summary, Verification

### Community 31 - "Design Spec: Limay SHS Planner"
Cohesion: 0.25
Nodes (7): 1. Overview, 2. Goals, 3. Architecture & Tech Stack, 4. Proposed File Structure, 5. Key Components & Features, 6. Success Criteria, Design Spec: Limay SHS Planner

### Community 32 - "Design Spec: Favicon Update with LSHS Logo"
Cohesion: 0.25
Nodes (7): Code Change, Considerations, Design Spec: Favicon Update with LSHS Logo, Goal, Implementation Details, Proposed Approach: Metadata Configuration, Success Criteria

### Community 33 - "Technology Stack"
Cohesion: 0.25
Nodes (7): Configuration, Frameworks, Key Dependencies, Languages, Platform Requirements, Runtime, Technology Stack

### Community 34 - "Codebase Structure"
Cohesion: 0.29
Nodes (6): Codebase Structure, Directory Layout, Key File Locations, Naming Conventions, Special Directories, Where to Add New Code

### Community 35 - "Architecture & Design Decisions"
Cohesion: 0.29
Nodes (6): Architecture & Design Decisions, DEC-001: Next.js App Router with TypeScript & Tailwind CSS, DEC-002: Google Gemini AI for Pedagogical Content Generation, DEC-003: Supabase for Cloud Data Persistence, DEC-004: Standardized 4-Column Horizontal Signatory Layout, DEC-005: Official LSHS Brand Identity & Favicon Metadata

### Community 36 - "Phase 8: Schema Validation & AI Error Resilience - Discussion Log"
Cohesion: 0.29
Nodes (6): Area 1: Zod Schema Architecture & safeParseJson integration, Area 2: Corrupted LLM JSON Auto-Healing & Resilience, Area 3: UI Template Safety Boundaries & Default Fallbacks, Deferred Ideas, Phase 8: Schema Validation & AI Error Resilience - Discussion Log, the agent's Discretion

### Community 37 - "Limay SHS Planner Implementation Plan"
Cohesion: 0.33
Nodes (5): Limay SHS Planner Implementation Plan, Task 1: Basic Scaffolding & Configuration, Task 2: Core App Router Setup, Task 3: Library & Utilities Setup, Task 4: Types & Structure Placeholders

### Community 38 - "Signatories Module Implementation Plan"
Cohesion: 0.33
Nodes (5): Signatories Module Implementation Plan, Task 1: Database Schema Update, Task 2: Signatory Management (Settings), Task 3: Signatory Selection in Generator, Task 4: Layout and Rendering

### Community 39 - "Technical Constraints"
Cohesion: 0.33
Nodes (5): DepEd Long Legal Print Dimensions, Metadata Favicon Asset Specification, Supabase Schema & JSONB Storage, Technical Constraints, Technology Stack Alignment

### Community 40 - "Background & Implementation Context"
Cohesion: 0.33
Nodes (5): Background & Implementation Context, Branding & Favicon Refinement, Generator Form Integration, Initial Project Scaffolding, Signatories Module Evolution

### Community 41 - "Ingest Synthesis Summary"
Cohesion: 0.33
Nodes (5): Conflict Analysis, Document Breakdown, Ingest Synthesis Summary, Status, Synthesized Artifacts

### Community 42 - "Onboarding Summary"
Cohesion: 0.33
Nodes (5): Codebase Context, Docs Context, Onboarding Summary, Project State, Recommended Next Step

### Community 43 - "Detailed Findings"
Cohesion: 0.33
Nodes (6): Detailed Findings, Pillar 1: Copywriting (3/4), Pillar 2: Visuals (2/4), Pillar 3: Color (2/4), Pillar 4: Typography (2/4), Pillar 5: Spacing (3/4)

### Community 44 - "Conflict Detection Report"
Cohesion: 0.40
Nodes (4): BLOCKERS (0), Conflict Detection Report, INFO (2), WARNINGS (0)

### Community 45 - "Phase 07: Plan 01 Summary"
Cohesion: 0.40
Nodes (4): Performance, Phase 07: Plan 01 Summary, Task Commits, Verification

### Community 46 - "Phase 07: Plan 02 Summary"
Cohesion: 0.40
Nodes (4): Performance, Phase 07: Plan 02 Summary, Task Commits, Verification

### Community 47 - "Phase 7: Test Coverage & Formula Hardening - Discussion Log"
Cohesion: 0.40
Nodes (4): Calculation Logic Extraction, Deferred Ideas, Phase 7: Test Coverage & Formula Hardening - Discussion Log, the agent's Discretion

### Community 48 - "Existing Code Insights"
Cohesion: 0.50
Nodes (4): Established Patterns, Existing Code Insights, Integration Points, Reusable Assets

### Community 49 - "Phase 08: Schema Validation & AI Error Resilience Verification Report"
Cohesion: 0.50
Nodes (3): Phase 08: Schema Validation & AI Error Resilience Verification Report, Regression Verification, Requirements Coverage

## Knowledge Gaps
- **8 isolated node(s):** `@vercel/speed-insights`, `@types/node`, `@types/nodemailer`, `@types/react`, `@types/react-dom` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 439 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `safeParseJson()` connect `safeParseJson` to `mastery-tracker/page.tsx`, `getModelFallbackList`, `Codebase Structure`, `DepEdLessonPlan`, `GeneratorForm.tsx`, `TemplateErrorBoundary`, `Existing Code Insights`, `v1 Requirements`, `Phase 8: Schema Validation & AI Error Resilience - Context`, `Architecture`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Are the 21 inferred relationships involving `safeParseJson()` (e.g. with `Data Flow` and `Storing Unsanitized AI Responses in State`) actually correct?**
  _`safeParseJson()` has 21 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@vercel/speed-insights`, `@types/node`, `@types/nodemailer` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mastery-tracker/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13513513513513514 - nodes in this community are weakly interconnected._
- **Why does `react` connect `mastery-tracker/page.tsx` to `getModelFallbackList`, `safeParseJson`, `package.json`, `DepEdLessonPlan`, `react`, `GeneratorForm.tsx`, `TemplateErrorBoundary.tsx`, `LessonPlanPreview.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `TemplateErrorBoundary` (e.g. with `08-02-PLAN.md` and `Artifacts this phase produces`) actually correct?**
  _`TemplateErrorBoundary` has 13 INFERRED edges - model-reasoned connections that need verification._
- **Should `getModelFallbackList` be split into smaller, more focused modules?**
  _Cohesion score 0.07123034227567067 - nodes in this community are weakly interconnected._