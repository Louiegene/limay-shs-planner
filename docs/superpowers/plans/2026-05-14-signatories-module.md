# Signatories Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the signatories management and document placement for the Limay SHS Planner.

**Architecture:** A centralized pool of signatories in Supabase, selectable during lesson plan generation, and rendered as a 4-column horizontal grid in document previews.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, Supabase.

---

### Task 1: Database Schema Update

**Files:**
- Modify: `supabase/schema.sql`

- [ ] **Step 1: Add signatories table and update lesson_plans**

```sql
-- Table: signatories
CREATE TABLE IF NOT EXISTS signatories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Update lesson_plans
ALTER TABLE lesson_plans ADD COLUMN IF NOT EXISTS signatories JSONB;

-- RLS
ALTER TABLE signatories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON signatories FOR ALL USING (true);
```

- [ ] **Step 2: Commit**

```bash
git add supabase/schema.sql
git commit -m "db: add signatories table and lesson_plans column"
```

---

### Task 2: Signatory Management (Settings)

**Files:**
- Create: `src/components/forms/SignatoryForm.tsx`
- Modify: `src/app/settings/page.tsx`
- Modify: `src/types/index.ts`

- [ ] **Step 1: Update Types**

```typescript
// src/types/index.ts
export interface Signatory {
  id: string;
  name: string;
  title: string;
}

export interface SelectedSignatory {
  role: string;
  name: string;
  title: string;
}
```

- [ ] **Step 2: Create SignatoryForm component**
Implement a form with `name` and `title` inputs and a "Save" button that interacts with Supabase.

- [ ] **Step 3: Update Settings Page**
Fetch the list of signatories from Supabase and display them with a "Delete" action.

- [ ] **Step 4: Commit**

```bash
git add src/types/index.ts src/components/forms/SignatoryForm.tsx src/app/settings/page.tsx
git commit -m "feat: implement signatory management in settings"
```

---

### Task 3: Signatory Selection in Generator

**Files:**
- Modify: `src/components/forms/GeneratorForm.tsx`
- Modify: `src/app/generator/page.tsx`

- [ ] **Step 1: Add selection logic to GeneratorForm**
Fetch the signatory pool and provide 4 dropdowns for "Prepared by", "Checked by", "Reviewed by", and "Noted by".

- [ ] **Step 2: Save selections with Lesson Plan**
Ensure the `signatories` array is sent to Supabase when the lesson plan is saved.

- [ ] **Step 3: Commit**

```bash
git add src/components/forms/GeneratorForm.tsx src/app/generator/page.tsx
git commit -m "feat: add signatory selection to lesson generator"
```

---

### Task 4: Layout and Rendering

**Files:**
- Modify: `src/components/preview/LessonPreview.tsx`
- Modify: `src/components/document/PDFTemplate.tsx`

- [ ] **Step 1: Implement 4-column signature layout**

```tsx
<div className="grid grid-cols-4 gap-4 mt-8 pt-8 border-t border-gray-300">
  {signatories.map((sig, i) => (
    <div key={i} className="text-center">
      <p className="font-bold text-sm mb-4">{sig.role}:</p>
      <p className="underline font-bold uppercase">{sig.name}</p>
      <p className="text-xs">{sig.title}</p>
    </div>
  ))}
</div>
```

- [ ] **Step 2: Verify PDF and Preview**

- [ ] **Step 3: Commit**

```bash
git add src/components/preview/LessonPreview.tsx src/components/document/PDFTemplate.tsx
git commit -m "feat: render signatories in 4-column layout"
```
