# Limay SHS Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the core folder structure and minimal functional Next.js App Router boilerplate for the Limay SHS Planner.

**Architecture:** A manual setup of Next.js with App Router, Tailwind CSS, TypeScript, and placeholder files for Gemini, Supabase, and core components.

**Tech Stack:** Next.js 14, React, TypeScript, Tailwind CSS, Supabase, Google Generative AI, Vitest (for testing).

---

### Task 1: Basic Scaffolding & Configuration

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.js`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `.gitignore`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "limay-shs-planner",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run"
  },
  "dependencies": {
    "@google/generative-ai": "^0.11.1",
    "@supabase/supabase-js": "^2.43.2",
    "next": "14.2.3",
    "react": "^18",
    "react-dom": "^18"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.4.19",
    "postcss": "^8",
    "tailwindcss": "^3.4.3",
    "typescript": "^5",
    "vitest": "^1.6.0"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create Next.js and Styling Configs**

Create `next.config.js`:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {};
module.exports = nextConfig;
```

Create `tailwind.config.ts`:
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
export default config;
```

Create `postcss.config.js`:
```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

Create `.gitignore`:
```text
# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# env files
.env
.env*.local
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`
Expected: Installation completes without critical errors.

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json next.config.js tailwind.config.ts postcss.config.js .gitignore package-lock.json
git commit -m "chore: initial project scaffolding and configuration"
```

---

### Task 2: Core App Router Setup

**Files:**
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/api/route.ts`

- [ ] **Step 1: Create Global CSS**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 0, 0, 0;
  --background-start-rgb: 214, 219, 220;
  --background-end-rgb: 255, 255, 255;
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}
```

- [ ] **Step 2: Create Root Layout**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Limay SHS Planner",
  description: "Lesson Plan Builder for Limay Senior High School",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: Create Home Page**

```tsx
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-4xl font-bold">Limay SHS Planner</h1>
        <p>Welcome to the Lesson Plan Builder.</p>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Create sample API route**

```typescript
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ status: 'ok', message: 'API is working' });
}
```

- [ ] **Step 5: Verify Build**

Run: `npm run build`
Expected: Next.js builds the app successfully (will output some warnings about missing types, but should pass).

- [ ] **Step 6: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx src/app/page.tsx src/app/api/route.ts
git commit -m "feat: core app router setup"
```

---

### Task 3: Library & Utilities Setup

**Files:**
- Create: `src/lib/gemini.ts`
- Create: `src/lib/supabase.ts`
- Create: `src/lib/utils.ts`
- Create: `tests/utils.test.ts`

- [ ] **Step 1: Write test for utils**

```typescript
import { describe, it, expect } from 'vitest';
import { formatDate } from '../src/lib/utils';

describe('utils', () => {
  it('formats date correctly', () => {
    const date = new Date('2026-05-13T00:00:00Z');
    expect(formatDate(date)).toBe('May 13, 2026');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test`
Expected: FAIL with "formatDate is not defined" or "Cannot find module".

- [ ] **Step 3: Implement lib files**

Create `src/lib/utils.ts`:
```typescript
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}
```

Create `src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseKey);
```

Create `src/lib/gemini.ts`:
```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || 'placeholder-key';
const genAI = new GoogleGenerativeAI(apiKey);

export const getGeminiModel = () => {
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/ tests/
git commit -m "feat: setup library clients and utilities"
```

---

### Task 4: Types & Structure Placeholders

**Files:**
- Create: `src/types/index.ts`
- Create: `src/data/sample.json`
- Create: `src/app/generator/page.tsx`
- Create: `src/app/settings/page.tsx`
- Create: `src/components/forms/SubjectForm.tsx`
- Create: `src/components/preview/LessonPreview.tsx`
- Create: `src/components/document/PDFTemplate.tsx`

- [ ] **Step 1: Create Shared Types**

```typescript
export interface LessonPlan {
  id: string;
  subject: string;
  term: string;
  week: number;
  content: string;
}

export interface Signatory {
  id: string;
  name: string;
  role: string;
}
```

- [ ] **Step 2: Create Data Backup Placeholder**

```json
{
  "curriculum": [
    {
      "subject": "Oral Communication",
      "competencies": ["EN11/12OC-Ia-1", "EN11/12OC-Ia-2"]
    }
  ]
}
```

- [ ] **Step 3: Create Component Placeholders**

Create `src/components/forms/SubjectForm.tsx`:
```tsx
export function SubjectForm() {
  return <form>Form Placeholder</form>;
}
```

Create `src/components/preview/LessonPreview.tsx`:
```tsx
export function LessonPreview() {
  return <div>Preview Placeholder</div>;
}
```

Create `src/components/document/PDFTemplate.tsx`:
```tsx
export function PDFTemplate() {
  return <div>PDF Placeholder</div>;
}
```

- [ ] **Step 4: Create Sub-pages**

Create `src/app/generator/page.tsx`:
```tsx
import { SubjectForm } from '@/components/forms/SubjectForm';
import { LessonPreview } from '@/components/preview/LessonPreview';

export default function GeneratorPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Lesson Generator</h1>
      <SubjectForm />
      <LessonPreview />
    </div>
  );
}
```

Create `src/app/settings/page.tsx`:
```tsx
export default function SettingsPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Signatory Settings</h1>
      <p>Manage signatories here.</p>
    </div>
  );
}
```

- [ ] **Step 5: Verify Build**

Run: `npm run build`
Expected: Build succeeds.

- [ ] **Step 6: Commit**

```bash
git add src/types/ src/data/ src/app/generator/ src/app/settings/ src/components/
git commit -m "feat: complete folder structure and structural placeholders"
```
