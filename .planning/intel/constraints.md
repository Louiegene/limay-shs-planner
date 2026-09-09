# Technical Constraints

## Technology Stack Alignment
- source: docs/superpowers/specs/2026-05-13-limay-shs-planner-design.md
- type: api-contract
- content: Application is built on Next.js App Router with TypeScript strict mode, Tailwind CSS utility styling, and Vitest test runner.

## Supabase Schema & JSONB Storage
- source: docs/superpowers/specs/2026-05-14-signatories-module-design.md
- type: schema
- content: Table `signatories` (id UUID, name TEXT, title TEXT, created_at TIMESTAMP) and `lesson_plans` with `signatories JSONB` array of objects: `[{ "role": string, "name": string, "title": string }]`.

## DepEd Long Legal Print Dimensions
- source: docs/superpowers/specs/2026-05-13-limay-shs-planner-design.md
- type: nfr
- content: Official DepEd daily lesson logs must format to Long Legal Landscape (8.5 in x 13 in / 330mm x 215mm) with zero margin page rules.

## Metadata Favicon Asset Specification
- source: docs/superpowers/specs/2026-05-15-favicon-update-design.md
- type: protocol
- content: Site tab icon must reference /assets/lshs-logo.png via Next.js Metadata API in `src/app/layout.tsx`.
