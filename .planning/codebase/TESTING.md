# Testing Patterns

**Analysis Date:** 2026-09-09

## Test Framework

**Runner:**
- Vitest 1.6.0 (`vitest run` configured in `package.json`)
- Node.js execution environment

**Assertion Library:**
- Vitest built-in assertions (`expect`, `describe`, `it`)

**Run Commands:**
```bash
npm test              # Run all unit test suites once
npx vitest            # Run tests in interactive watch mode
npx vitest run --coverage # Run tests with code coverage report
```

## Test File Organization

**Location:**
- Root-level `tests/` directory separated from application source code.

**Naming:**
- Files named with `*.test.ts` suffix corresponding to the module under test (e.g., `tests/utils.test.ts` tests `src/lib/utils.ts`).

**Structure:**
```text
tests/
└── utils.test.ts     # Unit tests for core data transformations and JSON parsers
```

## Test Structure

**Suite Organization:**
```typescript
import { describe, it, expect } from 'vitest';
import { formatDate, safeParseJson } from '../src/lib/utils';

describe('utils', () => {
  it('formats date correctly', () => {
    const date = new Date('2026-05-13T00:00:00Z');
    expect(formatDate(date)).toBe('May 13, 2026');
  });

  describe('safeParseJson', () => {
    it('parses valid raw JSON string', () => {
      const input = '{"subject": "Math", "score": 100}';
      expect(safeParseJson(input)).toEqual({ subject: "Math", score: 100 });
    });

    it('parses JSON wrapped in markdown code blocks', () => {
      const input = '```json\n{"subject": "Science", "topics": ["Physics"]}\n```';
      expect(safeParseJson(input)).toEqual({ subject: "Science", topics: ["Physics"] });
    });

    it('parses JSON with preamble and postscript commentary', () => {
      const input = 'Here is the output:\n```json\n{"title": "Lesson Plan"}\n```\nHope this helps!';
      expect(safeParseJson(input)).toEqual({ title: "Lesson Plan" });
    });

    it('parses JSON arrays', () => {
      const input = '```\n[{"id": 1}, {"id": 2}]\n```';
      expect(safeParseJson(input)).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it('throws descriptive error on invalid JSON', () => {
      expect(() => safeParseJson('not a json string')).toThrow();
    });
  });
});
```

**Patterns:**
- Bounded testing of defensive algorithms (`safeParseJson` tested against markdown fences, preambles, and malformed strings).
- Deterministic UTC dates used for date formatting tests to avoid timezone drift across developer machines.

## Mocking

**Framework:**
- Vitest `vi` mocking utilities (`vi.fn()`, `vi.spyOn()`).

**What to Mock:**
- External network requests to Google Gemini API (`generateContent`).
- Supabase client queries (`supabase.from(...)`).
- SMTP transporter verify and sendMail methods.

**What NOT to Mock:**
- Pure functions in `src/lib/utils.ts` (`safeParseJson`, `formatDate`).
- Table of Specifications (TOS) calculations and mathematical reductions.
- Item Analysis formulas (Difficulty Index, Discrimination Index).

## Fixtures and Factories

**Test Data:**
- Sample curriculum guides located at `src/data/sample.json`.
- Synthetic JSON strings with varying levels of LLM formatting noise.

**Location:**
- Reusable fixtures live in `src/data/` or defined inline within test suites.

## Coverage

**Requirements:**
- Core utility functions in `src/lib/` require 100% test coverage.
- UI components and document templates tested primarily via browser rendering verification and manual verification.

**View Coverage:**
```bash
npx vitest run --coverage
```

## Test Types

**Unit Tests:**
- Fast unit tests for utilities and parsers in `tests/utils.test.ts`. Fast execution (<1s).

**Integration Tests:**
- API route handlers and server fallback logic (`src/app/api/`).
- Manual verification script: `scripts/test-smtp.js` verifies end-to-end SMTP mail server connectivity and authentication.

**E2E Tests:**
- Not currently configured with Playwright or Cypress; UI flows are tested interactively via browser preview modes.

## Common Patterns

**Error Testing:**
```typescript
it('throws descriptive error on invalid JSON', () => {
  expect(() => safeParseJson('not a json string')).toThrow();
});
```

**Date & Time Formatting:**
```typescript
it('formats date correctly', () => {
  const date = new Date('2026-05-13T00:00:00Z');
  expect(formatDate(date)).toBe('May 13, 2026');
});
```

---

*Testing analysis: 2026-09-09*
