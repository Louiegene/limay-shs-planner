# External Integrations

**Analysis Date:** 2026-09-09

## APIs & External Services

**AI & LLM Services:**
- Google Gemini API (Google Generative Language API) - Core generative intelligence powering lesson plan synthesis, MATATAG/DepEd curriculum extraction, PPTX presentation outlines, quiz/exam generation, and remediation action plans
  - SDK/Client: `@google/generative-ai` (`src/lib/gemini.ts`, `src/lib/aiFallback.ts`)
  - Auth: `GEMINI_API_KEY` / `NEXT_PUBLIC_GEMINI_API_KEY` / Browser `localStorage.getItem('gemini_api_key')`
  - Fallback Models Hierarchy: `gemini-2.5-flash`, `gemini-flash-latest`, `gemini-2.5-flash-lite`, `gemini-2.0-flash`, `gemini-2.5-pro`, `gemini-pro-latest`, `gemini-3-flash-preview`, `gemini-2.0-flash-lite`, `gemini-1.5-flash`, `gemini-1.5-pro`
  - Auto-Detection: Dynamic model inspection via `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}` in `detectBestGeminiModel` (`src/lib/gemini.ts`)
- Groq Cloud API (Optional multi-provider fallback) - High-speed OpenAI-compatible inference fallback
  - SDK/Client: Direct HTTPS POST to `https://api.groq.com/openai/v1/chat/completions` (`src/lib/aiFallback.ts`)
  - Auth: `groqApiKey` passed into `generateWithFallback`

**Email & Communication:**
- SMTP Mail Server - Transports teacher feedback, bug reports, and pedagogical suggestions
  - SDK/Client: `nodemailer` (`src/app/api/feedback/route.ts`, `scripts/test-smtp.js`)
  - Auth: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_TO`
  - Fallback: Gracefully logs feedback to server console when SMTP credentials are absent

## Data Storage

**Databases:**
- Supabase (PostgreSQL) - Cloud storage for persistent multi-device data management
  - Connection: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Client: `createClient` from `@supabase/supabase-js` (`src/lib/supabase.ts`)
  - Tables (`supabase/schema.sql`):
    - `lesson_plans` - UUID, created_at, subject, term, week, content (JSONB), teacher_id (UUID), status, signatories (JSONB)
    - `curriculums` - UUID, subject_name (UNIQUE), extracted_data (JSONB), created_at
    - `settings` - UUID, key (UNIQUE), value (JSONB)
    - `signatories` - UUID, name, title, created_at
  - Security: Row Level Security (RLS) enabled on all 4 tables with public access policies

**File Storage:**
- Browser `localStorage` (Primary Offline-First Client Store):
  - `gemini_api_key` - Teacher's secure personal API key
  - `gemini_model` - Preferred Gemini model identifier
  - `drafted_lesson_plans` - Local array of saved lesson plan JSON objects
  - `generated_exams` - Local array of generated tests, answer keys, and TOS structures
  - `extracted_curriculums` - Local array of extracted Budget of Work (BOW) guides
  - `mastery_reports` - Local array of MPS tracking, TOS grids, and item analysis data
- Document Generation (In-Memory / Client-Side):
  - PowerPoint (.pptx): Rendered client-side via `pptxgenjs` into downloadable binary blobs (`src/app/presentation/page.tsx`)
  - PDF Export: Rendered via `react-dom/server` (`renderToString`) into customized printable browser windows with `@page` CSS rules (`src/components/preview/LessonPreview.tsx`, `src/components/document/PDFTemplate.tsx`)

**Caching:**
- Browser `localStorage` acts as resilient offline cache
- Next.js default fetch caching on server routes

## Authentication & Identity

**Auth Provider:**
- Client-First / BYOK ("Bring Your Own Key") Architecture: No centralized login required for everyday teacher planning
- Optional future user auth supported by Supabase schema via `teacher_id` column in `lesson_plans` table (`supabase/schema.sql`)
- Feedback submission supports anonymous submission or optional sender email (`src/app/api/feedback/route.ts`)

## Monitoring & Observability

**Error Tracking:**
- Console error and warning telemetry (`console.warn`, `console.error`)
- Fallback chain tracking collecting errors per model attempt in `src/lib/aiFallback.ts`

**Logs:**
- Server-side route handler logs in Next.js runtime
- Telemetry: `@vercel/speed-insights` embedded in RootLayout (`src/app/layout.tsx`)

## CI/CD & Deployment

**Hosting:**
- Vercel or Node.js server container

**CI Pipeline:**
- Vitest automated tests executed via `npm test` (`tests/utils.test.ts`)
- Next.js production build compiler verification via `npm run build`

## Environment Configuration

**Required env vars (optional on client if user inputs key via UI):**
- `GEMINI_API_KEY` / `NEXT_PUBLIC_GEMINI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_TO`

**Secrets location:**
- `.env.local` (presence detected in project root, gitignored)
- Browser `localStorage` for teacher-provided Gemini API keys

## Webhooks & Callbacks

**Incoming:**
- None detected

**Outgoing:**
- None detected

---

*Integration audit: 2026-09-09*
