# Technology Stack

**Analysis Date:** 2026-09-09

## Languages

**Primary:**
- TypeScript 5.x - Primary language across entire application: App Router pages, API endpoints, components, data models, and utility libraries (`tsconfig.json`)

**Secondary:**
- JavaScript (Node.js CommonJS) - Build and verification scripts (`scripts/test-smtp.js`, `next.config.js`, `postcss.config.js`)
- CSS3 / PostCSS - Global stylesheets, custom color schemes, typography, and print media rules (`src/app/globals.css`, `tailwind.config.ts`, `postcss.config.js`)

## Runtime

**Environment:**
- Node.js (v20+ recommended per `@types/node: ^20` in `package.json`)
- Modern Web Browsers (Chrome, Edge, Firefox, Safari) with support for HTML5, Web Storage (`localStorage`), Print stylesheets, and Blob downloads

**Package Manager:**
- npm (v10+)
- Lockfile: present (`package-lock.json`)

## Frameworks

**Core:**
- Next.js 16.2.6 (App Router) - Full-stack React framework providing hybrid client/server rendering, API route handlers, and static asset serving (`package.json`)
- React 19.2.6 & React DOM 19.2.6 - Modern declarative UI library using functional components, hooks, and streaming (`package.json`)
- Tailwind CSS 3.4.3 - Utility-first styling framework customized with DepEd Limay SHS institutional branding (Navy `#004A83` and Gold `#BCB47C`) (`tailwind.config.ts`)

**Testing:**
- Vitest 1.6.0 - High-performance unit test runner executing in node environment (`package.json`, `tests/utils.test.ts`)

**Build/Dev:**
- PostCSS 8 & Autoprefixer 10.4.19 - CSS transformation and vendor prefix pipeline (`postcss.config.js`)
- TypeScript compiler (`tsc`) - Strict static type analysis with incremental builds (`tsconfig.json`, `tsconfig.tsbuildinfo`)

## Key Dependencies

**Critical:**
- `@google/generative-ai` (^0.24.1) - Google Generative AI SDK used for lesson plan synthesis, MATATAG/DepEd curriculum parsing, presentation outline generation, and assessment question drafting (`src/lib/gemini.ts`, `src/lib/aiFallback.ts`)
- `@supabase/supabase-js` (^2.43.2) - Database client for cloud synchronization of lesson plans, curriculums, application settings, and signatories (`src/lib/supabase.ts`)
- `pptxgenjs` (^4.0.1) - Client-side presentation generation engine that creates native Microsoft PowerPoint (`.pptx`) slides directly in the browser (`src/app/presentation/page.tsx`)
- `nodemailer` (^9.0.1) - Enterprise SMTP email dispatch library powering the teacher feedback system (`src/app/api/feedback/route.ts`, `scripts/test-smtp.js`)

**Infrastructure:**
- `@vercel/speed-insights` (^2.0.0) - Real-time Core Web Vitals and user performance analytics (`src/app/layout.tsx`, `package.json`)

## Configuration

**Environment:**
- Configured via `.env.local` for local server execution and browser `localStorage` for client-side persistence
- Key variables:
  - `GEMINI_API_KEY` / `NEXT_PUBLIC_GEMINI_API_KEY` - API key for Google Generative AI
  - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase cloud database credentials
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SMTP_TO` - SMTP relay configurations for feedback dispatch

**Build:**
- `next.config.js` - Next.js configuration object
- `tailwind.config.ts` - Theme extension containing brand palettes (`emerald` mapped to DepEd Blue `#004A83`, `amber` mapped to DepEd Gold `#BCB47C`)
- `postcss.config.js` - PostCSS plugins (Tailwind CSS, Autoprefixer)
- `tsconfig.json` - Compiler options (`strict: true`, `target: ES2017`, `moduleResolution: bundler`, path alias `@/* -> ./src/*`)

## Platform Requirements

**Development:**
- Node.js 18.x or 20.x
- npm 9+
- Modern desktop browser for testing print layouts

**Production:**
- Vercel or any Node.js 18+ container supporting Next.js 16 App Router
- Client devices: Desktop or tablet with print-to-PDF capabilities (specifically optimized for Long Legal Landscape 8.5" x 13" paper)

---

*Stack analysis: 2026-09-09*
