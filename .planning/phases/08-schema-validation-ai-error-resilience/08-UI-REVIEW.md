# Phase 08 — UI Review

**Audited:** 2026-09-11
**Baseline:** Abstract 6-pillar standards (no UI-SPEC.md in project)
**Screenshots:** Not captured (code-only audit; dev server not running)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Reassuring error messaging, but exposes raw JS runtime error string and uses native browser `alert()` |
| 2. Visuals | 2/4 | Fixed 13-inch document container forces horizontal overflow; SVG icons lack `aria-hidden`; crude regex strips formatting badly |
| 3. Color | 2/4 | Severe WCAG AA contrast failure (2.65:1) on retry button; invalid Tailwind class `border-gray-150`; undefined theme token `text-amber-950` |
| 4. Typography | 2/4 | Excessive size spread across 6 distinct font sizes (including arbitrary `text-[10px]` and `text-[11px]`) and 5 font weights |
| 5. Spacing | 3/4 | Consistent 4px Tailwind spacing grid, but rigid `w-[13in]` document viewport limits responsive usability |
| 6. Experience Design | 2/4 | Architectural boundary loophole: `generator/page.tsx` renders `LessonPreview` directly, bypassing outer boundary; retry button triggers infinite re-render loop |

**Overall: 14/24**

---

## Top 3 Priority Fixes

1. **Fix Architectural Error Boundary Gap & Infinite Retry Loop (Experience Design — BLOCKER)**
   - **User Impact:** In [src/app/generator/page.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/app/generator/page.tsx#L114), `<LessonPreview data={lessonPlan} />` is rendered directly, bypassing the outer `<TemplateErrorBoundary>` in [src/components/document/LessonPlanPreview.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/document/LessonPlanPreview.tsx#L14). In `LessonPreview.tsx`, `ensureLessonPlanDefaults` runs in the component body before returning its inner boundary JSX; any unhandled normalization throw unmounts the whole generator page. Furthermore, `TemplateErrorBoundary`'s "Try Re-rendering" button merely resets its local state without an `onReset` callback to sanitize or reset parent data, trapping teachers in an infinite crash-and-retry loop.
   - **Concrete Fix:** 
     1. In [src/app/generator/page.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/app/generator/page.tsx#L6), import and render `LessonPlanPreview` instead of `LessonPreview`.
     2. In [src/components/preview/LessonPreview.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L15), wrap `ensureLessonPlanDefaults(rawData)` inside a try/catch or move the normalization inside a child boundary target.
     3. Provide an `onReset` prop handler that resets to a clean fallback template or dismisses the corrupted state.

2. **Fix WCAG AA Contrast Failure & Invalid CSS Classes (Color — BLOCKER)**
   - **User Impact:** In [src/components/ui/TemplateErrorBoundary.tsx:76](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx#L76), the "Try Re-rendering" button applies `bg-amber-600` (`#a9a066` in `tailwind.config.ts`) with `text-white`. The resulting contrast ratio is **2.65:1**, severely failing the WCAG AA 4.5:1 minimum and making the button unreadable for visually impaired teachers. Additionally, `text-amber-950` is used despite the `amber` theme stopping at 900, and `border-gray-150` in [src/components/preview/LessonPreview.tsx:321](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L321) is an invalid CSS class ignored by Tailwind.
   - **Concrete Fix:** 
     1. Change the retry button classes in `TemplateErrorBoundary.tsx` to `bg-amber-800 hover:bg-amber-900 text-white` (or `bg-amber-100 text-amber-900 border border-amber-300 font-semibold`) which guarantees >= 4.5:1 contrast.
     2. Replace `text-amber-950` with `text-amber-900` across `TemplateErrorBoundary.tsx:41` and `LessonPreview.tsx:224`.
     3. Replace `border-gray-150` with `border-gray-200` in `LessonPreview.tsx:321`.

3. **Add Zoom / Responsive Scale-to-Fit for 13-inch Document Preview (Visuals & Spacing — WARNING)**
   - **User Impact:** In [src/components/preview/LessonPreview.tsx:284](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L284), the document preview container hardcodes `w-[13in]` (1248px at 96dpi) inside `overflow-auto`. On standard 13-inch or 14-inch teacher laptops (1280x800 or 1366x768 resolutions) or inside the generator modal dialog, the preview overflows horizontally, forcing cumbersome dual-axis scrolling without any scale-to-fit or zoom control.
   - **Concrete Fix:** Add a zoom control bar (e.g. `100%`, `75%`, `Fit Width`) with CSS `transform: scale(...)` and `transformOrigin: 'top center'`, or set responsive scaling rules (`scale-[0.8] md:scale-[0.9] lg:scale-100 origin-top`) so the full landscape document matrix can be inspected without horizontal scrolling.

---

## Remediation Status (Applied 2026-09-12)

- [x] **Fix 1: Architectural Error Boundary Gap & Infinite Retry Loop (Resolved in `1b023a2`)**
  - Updated [`src/app/generator/page.tsx`](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/app/generator/page.tsx) to render `<LessonPlanPreview data={lessonPlan} onReset={() => setLessonPlan(null)} />`.
  - Added `onReset?: () => void` prop to [`src/components/document/LessonPlanPreview.tsx`](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/document/LessonPlanPreview.tsx) and passed it to `TemplateErrorBoundary` and `LessonPreview`.
  - Wrapped `ensureLessonPlanDefaults` in defensive `try/catch` inside [`src/components/preview/LessonPreview.tsx`](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx) so errors are caught by `TemplateErrorBoundary`.
- [x] **Fix 2: WCAG AA Contrast Failure & Invalid CSS Classes (Resolved in `1b023a2`)**
  - Updated retry button in [`src/components/ui/TemplateErrorBoundary.tsx`](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx) to `bg-amber-800 hover:bg-amber-900 text-white` (>= 4.5:1 contrast).
  - Replaced undefined `text-amber-950` with `text-amber-900` across `TemplateErrorBoundary.tsx` and `LessonPreview.tsx`.
  - Replaced invalid `border-gray-150` with `border-gray-200` in `LessonPreview.tsx`.
  - Added `aria-hidden="true"` to decorative warning icon in `TemplateErrorBoundary.tsx`.
- [x] **Fix 3: Zoom / Responsive Scale-to-Fit for 13-inch Document Preview (Resolved in `1b023a2`)**
  - Added interactive zoom toolbar (`75%`, `85%`, `100%`) to [`src/components/preview/LessonPreview.tsx`](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx).
  - Applied proportional container sizing with CSS `transform: scale(zoom)` and `transformOrigin: top left` to prevent horizontal clipping and eliminate dual-axis scrolling on laptop screens.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

- **[WARNING] Raw JavaScript runtime error exposed to users ([src/components/ui/TemplateErrorBoundary.tsx:68-70](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx#L68-L70)):**
  The error boundary renders `{this.state.error.message}` directly into the UI. If an error occurs, teachers will see technical messages like `Cannot read properties of undefined (reading 'session_1')` or `zod validation failed at root.header.no_of_sessions`. 
  *Recommendation:* Replace with educator-friendly guidance (e.g., "The lesson plan contains incomplete section data. You can re-generate the lesson or check your inputs.") and tuck raw error details inside a collapsible `<details><summary>Technical Error Details</summary>...</details>`.

- **[WARNING] Native browser `alert()` modal on popup block ([src/components/preview/LessonPreview.tsx:42](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L42)):**
  `alert('Pop-up blocked! Please allow pop-ups for this website to print the PDF.');` interrupts the browser thread and appears unstyled.
  *Recommendation:* Replace with an accessible inline toast or non-blocking notification banner.

- **[WARNING] Raw Unicode emojis in primary navigation tabs ([src/components/preview/LessonPreview.tsx:243, 253, 290](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L243)):**
  Labels use raw OS emojis (`📄 PDF Matrix`, `📋 Copy Reflections`, `<span>📋</span> Teacher's Session-by-Session Reflections`). Emojis render inconsistently across operating systems and screen readers may announce them awkwardly.
  *Recommendation:* Use standard SVG icons from Lucide or Heroicons with `aria-hidden="true"`.

- **Positive Findings:**
  - Empty state copy in `LessonPreview.tsx:29-32` is clear, pedagogical, and accurately references the action button `Draft ILAW Matrix (AI)`.
  - Reassuring copy in `TemplateErrorBoundary.tsx:65`: *"The underlying plan data is safe."* proactively relieves teacher anxiety about data loss.

---

### Pillar 2: Visuals (2/4)

- **[WARNING] Fixed 13in preview width creates dual-axis scrolling ([src/components/preview/LessonPreview.tsx:284](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L284)):**
  The document preview wrapper has `w-[13in]` (1248px fixed). In the generator modal dialog, this causes wide horizontal overflow on common 1366x768 and 1440x900 screens. There is no visual scale indicator or "Fit to Window" control.

- **[WARNING] Accessibility omission on decorative SVGs and buttons ([src/components/ui/TemplateErrorBoundary.tsx:44-58](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx#L44-L58), [src/components/preview/LessonPreview.tsx:270](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L270)):**
  The warning icon in `TemplateErrorBoundary` lacks `aria-hidden="true"`. The "Print/Export PDF" action button lacks an `aria-label` or `title` tooltip (unlike "Copy JSON" which has `title="Copy Lesson Plan JSON to Clipboard"`).

- **[WARNING] Inadequate regex stripping leaves formatting artifacts in session summary badges ([src/components/preview/LessonPreview.tsx:318](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L318)):**
  The code uses `objectives.replace(/\*\*|#/g, '')` to preview objectives. If objectives include markdown bullet points (`- ` or `* `), numbered lists (`1. `), underscores, or headers, the raw markdown characters remain visible in the single-line summary badge.

---

### Pillar 3: Color (2/4)

- **[BLOCKER] WCAG AA Contrast Failure on Retry Button ([src/components/ui/TemplateErrorBoundary.tsx:76](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx#L76)):**
  `bg-amber-600 hover:bg-amber-700 text-white`:
  In `tailwind.config.ts:33`, `amber-600` is defined as `#a9a066` (muted gold). White text (`#ffffff`) against `#a9a066` has a contrast ratio of **2.65:1**, far below the WCAG AA minimum of **4.5:1** for standard text.
  *Fix:* Use `bg-amber-800` (`#716a44`, contrast ~6.8:1) or `bg-amber-900 text-amber-50`.

- **[WARNING] Undefined Theme Color Token `text-amber-950` ([src/components/ui/TemplateErrorBoundary.tsx:41](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx#L41), [src/components/preview/LessonPreview.tsx:224](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L224)):**
  `tailwind.config.ts:26-37` defines `amber` shades only from 50 to 900. There is no `amber-950` configured, causing inconsistent fallback behavior depending on Tailwind resolution.
  *Fix:* Use `text-amber-900`.

- **[WARNING] Invalid Tailwind class `border-gray-150` ([src/components/preview/LessonPreview.tsx:321](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L321)):**
  `border-gray-150` is not part of Tailwind CSS and is not defined in `tailwind.config.ts`. The browser drops the class, leaving the reflection text box without its intended border.
  *Fix:* Replace with `border-gray-200`.

- **[WARNING] Hardcoded hex values bypass design tokens ([src/components/preview/LessonPreview.tsx:112, 130, 217, 219](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx#L217)):**
  - Line 217: `bg-[#004A83]` (should be `bg-emerald-500`, the configured Brand Blue)
  - Line 219: `border-[#BCB47C]/50` (should be `border-amber-500/50`, the configured Brand Gold)
  - Lines 112, 130, 135: Popup window HTML hardcodes unconfigured green shades (`#065f46`, `#a7f3d0`), conflicting with the DepEd blue brand.

---

### Pillar 4: Typography (2/4)

- **[WARNING] Scale Fragmentation across 6 distinct font sizes:**
  - `text-[10px]` (4 occurrences: `LessonPreview.tsx:224, 229, 314, 317`)
  - `text-[11px]` (1 occurrence: `LessonPreview.tsx:293`)
  - `text-xs` (6 occurrences: `TemplateErrorBoundary.tsx:68, 76`; `LessonPreview.tsx:215, 237, 260, 271, 321, 328`)
  - `text-sm` (4 occurrences: `TemplateErrorBoundary.tsx:63`; `LessonPreview.tsx:30, 221`)
  - `text-base` (2 occurrences: `TemplateErrorBoundary.tsx:60`; `LessonPreview.tsx:290`)
  - `text-lg` (1 occurrence: `LessonPreview.tsx:29`)
  *Finding:* Using micro font sizes `text-[10px]` and `text-[11px]` violates standard typography scales and creates readability issues on low-DPI classroom monitors. Abstract standards advise limiting UI to at most 4 sizes.

- **[WARNING] Font Weight Overuse (5 distinct weights):**
  - `font-normal` (body default)
  - `font-medium` (`TemplateErrorBoundary.tsx:76`, `LessonPreview.tsx:317, 321`)
  - `font-semibold` (`TemplateErrorBoundary.tsx:60`, `LessonPreview.tsx:260`)
  - `font-bold` (`LessonPreview.tsx:29, 123, 139, 221, 237, 247, 271, 290, 328`)
  - `font-extrabold` (`LessonPreview.tsx:224, 314`)
  *Finding:* 5 weights in use exceeds the 2-weight guideline, blurring typographic hierarchy.

---

### Pillar 5: Spacing (3/4)

- **Positive Findings:**
  - Consistent adherence to the standard 4px Tailwind spacing grid across components (`p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `gap-2`, `gap-3`, `gap-4`).
  - Card padding and internal alignments in `TemplateErrorBoundary.tsx` (`p-6`, `space-x-3`) provide comfortable breathing room.

- **[WARNING] Arbitrary dimension constraints:**
  - `min-h-[500px]` in `LessonPreview.tsx:22` creates awkward empty whitespace if the parent container is shorter.
  - Hardcoded `w-[13in]` (1248px) in `LessonPreview.tsx:284` forces dual-axis scrolling on standard screens without responsive alternatives.

---

### Pillar 6: Experience Design (2/4)

- **[BLOCKER] Architectural Boundary Loophole ([src/app/generator/page.tsx:114](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/app/generator/page.tsx#L114)):**
  `src/components/document/LessonPlanPreview.tsx` was created in Phase 08 to wrap `LessonPreview` in `TemplateErrorBoundary`. However, `src/app/generator/page.tsx` never adopted `LessonPlanPreview`; it imports `LessonPreview` directly. Inside `LessonPreview.tsx:15`:
  ```tsx
  const data = rawData ? ensureLessonPlanDefaults(rawData) : null;
  ```
  This execution runs in the component body before returning its own inner boundary JSX (line 214). If `ensureLessonPlanDefaults` throws an error on corrupted input, `LessonPreview`'s internal boundary cannot catch it. Because `generator/page.tsx` lacks an outer boundary, any uncaught error crashes the entire page.

- **[WARNING] Infinite Retry Loop on Reset ([src/components/ui/TemplateErrorBoundary.tsx:31-36](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx#L31-L36)):**
  `handleReset` simply executes `this.setState({ hasError: false, error: null })`. If the bad prop or corrupted data remains unchanged in parent state (and no `onReset` callback was passed), the component immediately re-throws on re-render, creating an infinite crash loop when clicking "Try Re-rendering".

- **[WARNING] Missing Loading Indicator State:**
  When generating or re-generating lesson plans, neither `LessonPreview` nor `LessonPlanPreview` contains a skeleton or progress overlay, leaving users looking at previous data or the blank empty state until full generation finishes.

---

## Files Audited

- [src/components/ui/TemplateErrorBoundary.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/ui/TemplateErrorBoundary.tsx)
- [src/components/document/LessonPlanPreview.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/document/LessonPlanPreview.tsx)
- [src/components/preview/LessonPreview.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/components/preview/LessonPreview.tsx)
- [src/lib/schemas/lessonPlan.ts](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/lib/schemas/lessonPlan.ts)
- [tailwind.config.ts](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/tailwind.config.ts)
- [src/app/generator/page.tsx](file:///Users/louiegenedonato/Antigravity/limay-shs-planner/src/app/generator/page.tsx)
