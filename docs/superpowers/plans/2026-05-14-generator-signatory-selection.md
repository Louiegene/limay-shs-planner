# Signatory Selection in Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable users to select 4 signatories (Prepared by, Checked by, Reviewed by, Noted by) when generating a lesson plan.

**Architecture:** 
- Fetch signatories from Supabase on mount in `GeneratorForm`.
- Manage selected signatories state as an array of objects.
- Render 4 dropdowns for role selection.
- Pass selected signatories to the generation payload.

**Tech Stack:** React, Tailwind CSS, Supabase, TypeScript

---

### Task 1: Fetch Signatories and Setup State in GeneratorForm

**Files:**
- Modify: `src/components/forms/GeneratorForm.tsx`

- [ ] **Step 1: Import Signatory types and add state**

```tsx
import { Signatory, SelectedSignatory } from '@/types';

// Inside GeneratorForm component:
const [signatoryPool, setSignatoryPool] = useState<Signatory[]>([]);
const [selectedSignatories, setSelectedSignatories] = useState<SelectedSignatory[]>([
  { role: 'Prepared by', name: '', title: '' },
  { role: 'Checked by', name: '', title: '' },
  { role: 'Reviewed by', name: '', title: '' },
  { role: 'Noted by', name: '', title: '' },
]);
```

- [ ] **Step 2: Fetch signatories on mount**

```tsx
useEffect(() => {
  async function fetchSignatories() {
    const { data } = await supabase.from('signatories').select('*').order('name');
    if (data) setSignatoryPool(data);
  }
  fetchSignatories();
}, []);
```

- [ ] **Step 3: Add handleSignatoryChange helper**

```tsx
const handleSignatoryChange = (role: string, name: string) => {
  const signatory = signatoryPool.find(s => s.name === name);
  setSelectedSignatories(prev => prev.map(s => 
    s.role === role ? { ...s, name: name, title: signatory?.title || '' } : s
  ));
};
```

- [ ] **Step 4: Update handleSubmit to include signatories**

```tsx
const handleSubmit = async (e: React.FormEvent) => {
  // ... existing checks
  if (selectedSignatories.some(s => !s.name)) {
    alert('Please select all signatories');
    return;
  }

  // ... in body:
  body: JSON.stringify({
    subject: selectedSubject.subject_name,
    term: selectedTerm,
    week: selectedWeek,
    signatories: selectedSignatories, // Add this
  }),
};
```

### Task 2: Render Signatory Selection UI

**Files:**
- Modify: `src/components/forms/GeneratorForm.tsx`

- [ ] **Step 1: Add "Signatories" section to the form**

```tsx
<div className="pt-4 border-t border-gray-100">
  <h3 className="text-sm font-semibold text-gray-900 mb-3">Signatories</h3>
  <div className="space-y-3">
    {selectedSignatories.map((sig) => (
      <div key={sig.role}>
        <label className="block text-[11px] font-medium text-gray-500 uppercase mb-1">
          {sig.role}
        </label>
        <select
          className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500"
          value={sig.name}
          onChange={(e) => handleSignatoryChange(sig.role, e.target.value)}
          required
        >
          <option value="">Select Signatory</option>
          {signatoryPool.map(s => (
            <option key={s.id} value={s.name}>
              {s.name} - {s.title}
            </option>
          ))}
        </select>
      </div>
    ))}
  </div>
</div>
```

### Task 3: Update Generator Page and Verification

**Files:**
- Modify: `src/app/generator/page.tsx`
- Commit: `git add .`

- [ ] **Step 1: Verify GeneratorPage uses GeneratorForm**

(Already done in Research phase, but ensure it's correct in worktree)

- [ ] **Step 2: Commit changes in worktree**

Run: `git add src/components/forms/GeneratorForm.tsx src/app/generator/page.tsx src/types/index.ts`
Run: `git commit -m "feat: add signatory selection to lesson generator"`

- [ ] **Step 3: Verify build**

Run: `npm run build`
