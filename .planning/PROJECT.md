# Limay SHS Project L.I.G.H.T.

## What This Is

An automated workflow co-pilot and instructional planning studio designed specifically for Senior High School educators at Limay National High School (DepEd Division of Bataan, Philippines). It synthesizes official DepEd Order No. 3 s.2026 Daily Lesson Logs (DLL), Classroom Observation Tool (COT) matrices aligned with Philippine Professional Standards for Teachers (PPST), Table of Specifications (TOS), and item analysis mastery reports using Google Gemini AI.

## Core Value

Less time prepping, more time teaching: Empower educators to produce compliant, localized, print-ready DepEd instructional designs and assessment analytics in minutes with client-first offline resilience.

## Business Context

- **Customer**: Public Senior High School teachers, Master Teachers, Department Heads, and School Principals at Limay SHS
- **Revenue model**: Open-source educational utility (BYOK — "Bring Your Own Key" via free Google AI Studio tier)
- **Success metric**: 90%+ reduction in manual formatting and paperwork hours spent on weekly lesson logs and summative TOS calculations
- **Strategy notes**: Aligned with the Department of Education Strengthened Senior High School Program and DO 3 s.2026 guidelines

## Requirements

### Validated

- [x] **REQ-CORE-SCAFFOLD**: Next.js App Router full-stack web application with TypeScript, Tailwind CSS institutional branding, and Vitest unit testing.
- [x] **REQ-AI-SYNTHESIS**: Direct client and server integration with Google Gemini Generative Language API supporting dynamic model fallbacks (Flash, Pro, Lite).
- [x] **REQ-CURRICULUM-INGEST**: Multi-format curriculum guide (BOW) upload (PDF, CSV, TXT) with automatic extraction into Terms and Weeks.
- [x] **REQ-LESSON-PLANNER**: Interactive 4-session ILAW Daily Lesson Log generator aligned with DO 3 s.2026 and PPST COT observation indicators.
- [x] **REQ-PDF-EXPORT**: Pixel-perfect printable document templates styled for Long Legal Landscape (8.5" x 13") with zero-margin print dialogs.
- [x] **REQ-SIGNATORIES-POOL**: Centralized signatories pool in settings with dynamic 4-column horizontal document assignment (Prepared, Checked, Reviewed, Noted).
- [x] **REQ-MASTERY-TRACKER**: Comprehensive Table of Specifications (TOS) grid, DepEd Item Analysis (Difficulty & Discrimination indices), MPS tracking, and AI remediation planner.
- [x] **REQ-ASSET-GENERATION**: Client-side Microsoft PowerPoint (.pptx) presentation generation, activity worksheet creation, and summative quiz generator.
- [x] **REQ-FEEDBACK-INTEGRATION**: Global teacher feedback widget with optional SMTP email dispatch via nodemailer and offline fallback logging.

### Active

- [ ] **REQ-ZOD-VALIDATION**: Strict runtime Zod schema validation for AI JSON responses before rendering in document templates.
- [ ] **REQ-OFFLINE-BACKUP**: One-click JSON backup and restore utility for transferring lesson plans and curriculum databases across teacher devices.
- [ ] **REQ-INDEXEDDB-STORAGE**: Migration of high-volume local storage from localStorage to IndexedDB to eliminate storage quota limits.
- [ ] **REQ-MODULAR-REFACTOR**: Decomposition of monolithic 2,000+ line page components into modular hooks, sub-components, and prompt factories.

### Out of Scope

- Centralized user login / password authentication (BYOK client model eliminates account management overhead and privacy liabilities)
- Paid cloud subscriptions or mandatory cloud database dependencies (local-first browser storage ensures complete teacher data privacy and offline readiness)
- Generic non-DepEd lesson templates (laser-focused exclusively on Philippine Senior High School standards)

## Context

- Target platform: Modern evergreen web browsers (Chrome, Edge) running on desktop/laptop devices
- Standard paper formats: Long Legal Landscape (8.5" x 13") for lesson logs; Letter/A4 Portrait for assessments and item analysis
- Built by Louiegene T. Donato, ICT Coordinator, Limay National High School

## Constraints

- **Tech Stack**: Next.js 16 App Router, React 19, TypeScript strict mode, Tailwind CSS 3.4
- **AI Quotas**: Must run seamlessly on free-tier Google AI Studio keys without incurring enterprise cloud costs
- **Printing**: Must produce print dialogs with exact table borders, margins, and headers adhering to DepEd division monitoring standards
- **Storage**: Must maintain offline functionality without internet access after initial script caching

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js App Router Architecture | Provides modern React 19 capabilities, hybrid client/server routes, and zero-config Vercel hosting | ✓ Good |
| Client-First BYOK Storage | Teachers manage their own Google AI Studio keys; browser localStorage avoids backend privacy/quota bottlenecks | ✓ Good |
| Multi-Model Fallback Hierarchy | Automatically cascades from Pro to Flash to Lite to ensure 100% completion during Gemini rate limits | ✓ Good |
| Long Legal Landscape Layout | Mandatory DepEd division submission standard for Senior High School Daily Lesson Logs | ✓ Good |
| 4-Column Horizontal Signatory Section | Standardizes institutional sign-offs with role, underlined name, and official designation | ✓ Good |

---
*Last updated: 2026-09-09 after docs ingest and onboarding*
