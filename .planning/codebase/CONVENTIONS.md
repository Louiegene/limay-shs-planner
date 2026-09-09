# Coding Conventions

**Analysis Date:** 2026-09-09

## Naming Patterns

**Files:**
- React components: PascalCase (e.g., `GeneratorForm.tsx`, `LessonPreview.tsx`, `MasteryCharts.tsx`)
- Utility modules and libraries: camelCase (e.g., `gemini.ts`, `aiFallback.ts`, `utils.ts`, `supabase.ts`)
- App Router pages and handlers: Next.js conventions lowercase (`page.tsx`, `layout.tsx`, `route.ts`, `not-found.tsx`)
- Test files: `*.test.ts` (e.g., `tests/utils.test.ts`)

**Functions:**
- camelCase for functions and methods (e.g., `safeParseJson`, `formatDate`, `detectBestGeminiModel`, `generateWithFallback`, `handleExportPDF`)
- React component names: PascalCase (e.g., `export default function GeneratorPage()`, `export function TOSInteractiveGrid()`)
- Event handlers: Prefixed with `handle` (e.g., `handleGenerate`, `handleAddRow`, `handleDeletePlan`, `handleApiKeyChange`)

**Variables:**
- camelCase for standard local variables, state hooks, and parameters (e.g., `lessonPlan`, `isModalOpen`, `savedCurriculums`, `activeApiKey`)
- UPPER_SNAKE_CASE for top-level domain dictionaries, configuration constants, and enum-like records (e.g., `MODEL_OPTIONS`, `DEFAULT_PREFERRED_MODELS`, `COT_CYCLE_DEFS`, `CAREER_STAGES`)

**Types & Interfaces:**
- PascalCase for all types and interfaces (e.g., `DepEdLessonPlan`, `COTData`, `CompetencyMasteryReport`, `ItemAnalysisEntry`, `TOSGridRow`)
- Props interfaces named with component name + `Props` (e.g., `GeneratorFormProps`, `MasteryChartsProps`, `TOSInteractiveGridProps`)

## Code Style

**Formatting:**
- 2 spaces indentation
- Semicolons used consistently at line ends
- Single quotes preferred in TypeScript/JavaScript (''), double quotes in JSX markup ("")
- Trailing commas in multi-line objects and arrays

**Linting:**
- Configured via Next.js standard ESLint configuration
- Run via `npm run lint` (`next lint`)

## Import Organization

**Order:**
1. React and Next.js built-ins:
   ```typescript
   import { useState, useEffect } from 'react';
   import Link from 'next/link';
   import { NextRequest, NextResponse } from 'next/server';
   ```
2. External third-party packages:
   ```typescript
   import { GoogleGenerativeAI } from '@google/generative-ai';
   import nodemailer from 'nodemailer';
   ```
3. Internal domain types and libraries via `@/` path alias:
   ```typescript
   import { DepEdLessonPlan, SelectedSignatory } from '@/types';
   import { safeParseJson } from '@/lib/utils';
   import { getModelFallbackList } from '@/lib/gemini';
   ```
4. Local components and templates:
   ```typescript
   import GeneratorForm from '@/components/forms/GeneratorForm';
   import LessonPreview from '@/components/preview/LessonPreview';
   ```

**Path Aliases:**
- `@/*` maps to `./src/*` as defined in `tsconfig.json`. Always use `@/lib/...`, `@/components/...`, and `@/types` instead of deeply nested relative paths (e.g. `../../lib/...`).

## Error Handling

**Patterns:**
- **AI Fallback Cascading:** Wrap model execution in multi-model loops (`generateWithFallback` in `src/lib/aiFallback.ts`). If a primary model encounters rate limits or errors, cascade to the next tier before throwing.
- **Defensive JSON Extraction:** Never call raw `JSON.parse()` on LLM output. Always call `safeParseJson()` (`src/lib/utils.ts`), which strips markdown code blocks and handles escaped control characters.
- **Graceful Degradation:** When Supabase is unreachable or unconfigured, log a warning via `console.warn` and continue using browser `localStorage`. When SMTP credentials are missing, log the feedback payload to console and return a friendly success status to the client.

## Logging

**Framework:**
- Native browser/Node.js `console` API

**Patterns:**
- Informational operational milestones: `console.log("Feedback email successfully dispatched...")`
- Recoverable errors and fallbacks: `console.warn("API generate-lesson failed with model ..., trying next fallback...", err)`
- Unrecoverable exceptions: `console.error("Generation error:", error)`

## Comments

**When to Comment:**
- Explain complex domain-specific formulas (e.g., Table of Specifications weight calculations, DepEd Item Analysis Difficulty Index `P = R / N`, Discrimination Index `D = (UG - LG) / n`).
- Explain why specific AI prompt constraints exist (e.g. instructing LLMs to use single quotes in string values to prevent JSON parse corruption).

**JSDoc/TSDoc:**
- Used for reusable library functions in `src/lib/` (e.g., `safeParseJson`, `getModelFallbackList`, `generateWithFallback`).

## Function Design

**Size:**
- Modular calculation and utility functions kept under 50 lines.
- Page orchestrators and complex forms manage multiple tabs and modals; state handlers follow single responsibility where possible.

**Parameters:**
- Complex parameter sets grouped into TypeScript interfaces or options objects (e.g., `ApiKeys`, `SelectedSignatory`, `TOSGridRow`).

**Return Values:**
- Explicit return types on core utility functions; promise returns typed with generic parameters (e.g. `safeParseJson<T = any>(input: string): T`, `generateWithFallback(...): Promise<string>`).

## Module Design

**Exports:**
- Named exports used for utility libraries, types, and sub-components: `export function safeParseJson`, `export const MODEL_OPTIONS`.
- Default exports used for Next.js page components and main form components: `export default function GeneratorPage()`.

**Barrel Files:**
- Central domain types barrel located at `src/types/index.ts`. Avoid creating unnecessary deep barrel index files for components.

---

*Convention analysis: 2026-09-09*
