# Codebase Structure

**Analysis Date:** 2026-09-09

## Directory Layout

```text
limay-shs-planner/
├── .agents/                 # GSD core orchestration and planning workflows
├── .planning/               # GSD planning artifacts and codebase knowledge map
│   └── codebase/            # Mapped codebase documentation
├── docs/                    # Project documentation, architecture specs, and plans
│   └── superpowers/
│       ├── plans/           # Implementation plans
│       └── specs/           # Architecture and module design specifications
├── public/                  # Public static assets
│   └── assets/              # DepEd seals, Limay SHS logos, and favicon icons
├── scripts/                 # Operational and verification utility scripts
│   └── test-smtp.js         # SMTP connection and mail dispatch verification test
├── src/                     # Application source root
│   ├── app/                 # Next.js App Router pages, layouts, and API routes
│   │   ├── activity-sheets/ # Activity sheets generator page
│   │   ├── api/             # Backend serverless API route handlers
│   │   │   ├── extract-curriculum/ # Curriculum guide extraction endpoint
│   │   │   ├── feedback/           # SMTP teacher feedback endpoint
│   │   │   └── generate-lesson/    # Lesson plan generation endpoint
│   │   ├── generator/       # Lesson plan generator page
│   │   ├── mastery-tracker/ # MPS and Item Analysis mastery tracker page
│   │   ├── presentation/    # Slide deck PPTX creator page
│   │   ├── quiz-maker/      # Summative test and quiz generator page
│   │   ├── settings/        # Curriculum upload and API key settings page
│   │   ├── globals.css      # Tailwind directives and print styles
│   │   ├── layout.tsx       # Root layout with FeedbackWidget and fonts
│   │   ├── not-found.tsx    # 404 error page
│   │   └── page.tsx         # Dashboard and Teacher Retrieval Hub
│   ├── components/          # Reusable UI React components
│   │   ├── analytics/       # Charting components (MasteryCharts)
│   │   ├── document/        # DepEd-compliant printable PDF/HTML templates
│   │   ├── feedback/        # Global feedback widget component
│   │   ├── forms/           # Form inputs, grids, and modal dialogs
│   │   └── preview/         # Live document previewers (LessonPreview)
│   ├── data/                # Static starter data and fallback schemas
│   │   └── sample.json      # Sample Senior High School curriculum data
│   ├── lib/                 # Core utilities, API clients, and AI engines
│   │   ├── aiFallback.ts    # Multi-model AI fallback runner
│   │   ├── gemini.ts        # Google Gemini SDK setup and model tiers
│   │   ├── supabase.ts      # Supabase client instantiation
│   │   └── utils.ts         # JSON sanitizer, date formatters
│   └── types/               # TypeScript interfaces and domain types
│       └── index.ts         # Centralized domain types (LessonPlan, COTData, TOS, etc.)
├── supabase/                # Database migration and DDL schemas
│   └── schema.sql           # PostgreSQL table definitions and RLS policies
├── tests/                   # Automated unit test suite
│   └── utils.test.ts        # Vitest tests for safeParseJson and formatDate
├── next.config.js           # Next.js framework configuration
├── package.json             # Project dependencies and script runner commands
├── postcss.config.js        # PostCSS configuration for Tailwind CSS
├── tailwind.config.ts       # Tailwind CSS theme extension and brand colors
└── tsconfig.json            # TypeScript configuration
```

## Directory Purposes

**`src/app/`:**
- Purpose: Next.js App Router routing tree containing page entry points and backend API endpoints.
- Contains: `page.tsx`, `layout.tsx`, `route.ts` files.
- Key files: `src/app/page.tsx` (Dashboard), `src/app/generator/page.tsx` (Lesson Planner), `src/app/mastery-tracker/page.tsx` (Mastery Tracker).

**`src/components/document/`:**
- Purpose: Houses pixel-perfect DepEd document templates for printable exports.
- Contains: React components with strict table markup, inline print styling, and signatory blocks.
- Key files: `src/components/document/PDFTemplate.tsx`, `src/components/document/COTTemplate.tsx`, `src/components/document/DepEdItemAnalysisPDF.tsx`, `src/components/document/MasteryReportPDF.tsx`.

**`src/components/forms/`:**
- Purpose: Interactive form components, grids, and modal dialogs for teacher data entry.
- Contains: Client form logic, validation, recalculation functions.
- Key files: `src/components/forms/GeneratorForm.tsx`, `src/components/forms/TOSInteractiveGrid.tsx`, `src/components/forms/DepEdItemAnalysisTable.tsx`, `src/components/forms/CurriculumUpload.tsx`.

**`src/lib/`:**
- Purpose: Shared utility functions, third-party clients, and generative AI services.
- Contains: Pure functions, API wrappers, fallback loops.
- Key files: `src/lib/gemini.ts` (models and SDK client), `src/lib/aiFallback.ts` (resilient execution loop), `src/lib/utils.ts` (`safeParseJson`, `formatDate`), `src/lib/supabase.ts` (Supabase client).

**`src/types/`:**
- Purpose: Central domain data contract for the entire application.
- Contains: TypeScript interface definitions.
- Key files: `src/types/index.ts` (`DepEdLessonPlan`, `COTData`, `CompetencyMasteryReport`, `TOSGridRow`, `ItemAnalysisEntry`).

**`tests/`:**
- Purpose: Automated unit tests validating core application logic.
- Contains: Vitest test files (`*.test.ts`).
- Key files: `tests/utils.test.ts` (tests for JSON extraction, sanitization, and date formatting).

## Key File Locations

**Entry Points:**
- Dashboard: `src/app/page.tsx`
- Lesson Planner: `src/app/generator/page.tsx`
- Mastery & TOS Tracker: `src/app/mastery-tracker/page.tsx`
- Quiz Maker: `src/app/quiz-maker/page.tsx`
- Activity Sheets: `src/app/activity-sheets/page.tsx`
- Slide Presentations: `src/app/presentation/page.tsx`
- Curriculum & Settings: `src/app/settings/page.tsx`

**Configuration:**
- `next.config.js` - Next.js config
- `tailwind.config.ts` - Color palette (Limay Blue `#004A83`, Gold `#BCB47C`)
- `tsconfig.json` - TypeScript strict compiler settings
- `supabase/schema.sql` - PostgreSQL database DDL

**Core Logic:**
- AI Generation Engine: `src/components/forms/GeneratorForm.tsx` & `src/lib/aiFallback.ts`
- AI Model Registry: `src/lib/gemini.ts`
- JSON Sanitizer: `src/lib/utils.ts`
- TOS Matrix Math: `src/components/forms/TOSInteractiveGrid.tsx`
- Item Analysis Formulas: `src/components/forms/DepEdItemAnalysisTable.tsx`

**Testing:**
- Unit Tests: `tests/utils.test.ts`

## Naming Conventions

**Files:**
- React components: PascalCase (e.g. `GeneratorForm.tsx`, `MasteryCharts.tsx`)
- Route pages and handlers: Next.js standard lowercase (`page.tsx`, `route.ts`, `layout.tsx`)
- Utility modules: camelCase (e.g. `gemini.ts`, `aiFallback.ts`, `utils.ts`)
- Test files: `*.test.ts`

**Directories:**
- Route folders: kebab-case (e.g. `mastery-tracker/`, `quiz-maker/`, `activity-sheets/`, `generate-lesson/`)
- Component categories: lowercase (e.g. `forms/`, `document/`, `preview/`, `analytics/`, `feedback/`)

## Where to Add New Code

**New Feature Page:**
- Route entry point: `src/app/<feature-name>/page.tsx`
- Domain interfaces: `src/types/index.ts`
- Associated components: `src/components/<category>/<ComponentName>.tsx`
- Navigation link: Add action block to `src/app/page.tsx`

**New AI Generator Feature:**
- Form input component: `src/components/forms/<Feature>Form.tsx`
- AI Prompt & Parsing: Leverage `safeParseJson` from `src/lib/utils.ts` and model fallback from `src/lib/gemini.ts`
- Export / Printable Template: `src/components/document/<Feature>PDF.tsx`

**New Shared Utility:**
- Shared helper function: `src/lib/utils.ts`
- Matching unit test: `tests/utils.test.ts`

## Special Directories

**`.planning/`:**
- Purpose: Project management, requirements, roadmap, state tracking, and codebase documentation.
- Generated: Maintained by GSD tools.
- Committed: Yes.

**`.agents/`:**
- Purpose: Local GSD workflows, agent definitions, and skills for orchestration.
- Generated: Installed via `gsd-core`.
- Committed: Tracked locally.

**`public/assets/`:**
- Purpose: Institutional logos (`lshs-logo.png`), DepEd seals, and favicon bundles.
- Committed: Yes.

---

*Structure analysis: 2026-09-09*
