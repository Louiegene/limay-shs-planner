# Requirements: Limay SHS Project L.I.G.H.T.

**Defined:** 2026-09-09
**Core Value:** Less time prepping, more time teaching: Empower educators to produce compliant, localized, print-ready DepEd instructional designs and assessment analytics in minutes with client-first offline resilience.

## v1 Requirements

### Core Architecture & Configuration

- [x] **CORE-01**: Next.js 16 App Router web app initialized with TypeScript 5 strict mode
- [x] **CORE-02**: Institutional visual theme configured with DepEd Limay SHS colors (Navy `#004A83` and Gold `#BCB47C`)
- [x] **CORE-03**: Global site metadata configured with official LSHS logo favicon (`src/app/layout.tsx`)
- [x] **CORE-04**: Automated unit test runner configured via Vitest for core utility functions

### AI Generative Engine & Resilience

- [x] **AI-01**: Client-side and server-side integration with Google Generative AI SDK
- [x] **AI-02**: Multi-tier model fallback hierarchy (`gemini-2.5-pro`, `gemini-2.5-flash`, `gemini-2.5-flash-lite`, `gemini-2.0-flash`)
- [x] **AI-03**: Fault-tolerant JSON sanitization and parsing via `safeParseJson` for markdown-fenced LLM outputs
- [x] **AI-04**: Dynamic Gemini model capability detection via Google Generative Language API endpoint

### Curriculum Management

- [x] **CURR-01**: Upload interface supporting PDF, CSV, and plain text Budget of Work (BOW) guides
- [x] **CURR-02**: Automated extraction of curriculum competencies partitioned into Terms and Weeks
- [x] **CURR-03**: Local storage persistence of extracted curriculum guides for immediate form pre-filling

### Lesson Planning & COT Alignment

- [x] **PLAN-01**: Multi-field generator form for subject, term, week, session counts, and learner context
- [x] **PLAN-02**: Full alignment with DepEd Order No. 3 s.2026 format (Header, Intentions, Session Matrix, Journey, Evaluation, Ways Forward, Rubric)
- [x] **PLAN-03**: Classroom Observation Tool (COT) module mapping Cycle A, B, and C PPST observation indicators and Career Stages
- [x] **PLAN-04**: Print-ready preview modal formatted for Long Legal Landscape (8.5" x 13") paper dimensions

### Signatories Management

- [x] **SIGN-01**: Dedicated settings interface for managing institutional personnel pool (Name and Title)
- [x] **SIGN-02**: Dynamic 4-slot signatory selection during lesson generation with configurable roles
- [x] **SIGN-03**: Standard 4-column horizontal signatory block rendered on exported lesson plan documents

### Assessment & Mastery Analytics

- [x] **MAST-01**: Interactive Table of Specifications (TOS) grid with real-time weight and cognitive distribution calculation
- [x] **MAST-02**: DepEd Item Analysis calculator computing Difficulty Index, Discrimination Index, and Action Decisions (Retain, Revise, Reject)
- [x] **MAST-03**: Graphical competency analytics visualizing Mean Percentage Scores (MPS) and mastery categories
- [x] **MAST-04**: AI-powered remediation action plan synthesis for least mastered competencies

### Instructional Assets & Collaboration

- [x] **ASST-01**: Client-side Microsoft PowerPoint (.pptx) presentation generation via pptxgenjs
- [x] **ASST-02**: Activity worksheet builder generating structured student exercises and tasks
- [x] **ASST-03**: Summative quiz and exam maker generating aligned test items and answer keys
- [x] **COLL-01**: Floating teacher feedback widget with SMTP dispatch via nodemailer and offline fallback logging

## v2 Requirements

### Reliability & Modular Architecture

- [x] **ARCH-01**: Zod schema validation contract for all AI generation JSON payloads
- [ ] **ARCH-02**: Decompose monolithic page components into isolated hooks, sub-components, and prompt templates
- [x] **ARCH-03**: Comprehensive unit tests for TOS matrix calculations and item analysis difficulty formulas

### UI Design System & Institutional Polish

- [ ] **UI-01**: Standardize DepEd institutional design tokens (`brand-blue`, `brand-gold`, `slate` neutrals) across all views
- [ ] **UI-02**: Enforce strict 4-tier typography scale (12px, 14px, 20px, 32px), 4px spacing scale, and accessible vector SVGs replacing raw Unicode emojis
- [ ] **UI-03**: Implement action-oriented copywriting contract (action verb + noun CTAs, actionable empty/error states) across all views per 08.1-UI-SPEC.md

### Data Portability & Scaling

- [ ] **DATA-01**: One-click JSON backup and restore for all local drafts, exams, and curriculum files
- [ ] **DATA-02**: IndexedDB storage layer migration to support large asset caching without quota limits

## Out of Scope

| Feature | Reason |
|---------|--------|
| Server-side user authentication & passwords | BYOK client architecture provides immediate zero-setup utility with maximum privacy |
| Paid cloud LLM subscriptions | Designed strictly for free Google AI Studio tier access |
| Generic non-DepEd templates | Preserves exact alignment with Division of Bataan DepEd monitoring requirements |

## Traceability

| Requirement | Module | Status |
|-------------|--------|--------|
| CORE-01..04 | Core Architecture | Complete |
| AI-01..04 | AI Generative Engine | Complete |
| CURR-01..03 | Curriculum Management | Complete |
| PLAN-01..04 | Lesson Planning | Complete |
| SIGN-01..03 | Signatories Module | Complete |
| MAST-01..04 | Mastery Analytics | Complete |
| ASST-01..03 | Asset Generators | Complete |
| COLL-01 | Feedback System | Complete |
| ARCH-01..03 | Architecture Hardening | Pending (v2) |
| UI-01..03 | UI Design System & Polish | Pending (v2) |
| DATA-01..02 | Data Portability | Pending (v2) |

---
*Requirements defined: 2026-09-09*
