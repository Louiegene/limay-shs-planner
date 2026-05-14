# Favicon Update Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set the LSHS logo as the browser tab icon (favicon) using Next.js metadata.

**Architecture:** Use the Next.js Metadata API in the root layout to point to the existing PNG asset.

**Tech Stack:** Next.js (App Router), TypeScript

---

### Task 1: Update Metadata in Root Layout

**Files:**
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Add icons to the metadata object**

```typescript
export const metadata: Metadata = {
  title: "Limay SHS Planner",
  description: "Lesson Plan Builder for Limay Senior High School",
  icons: {
    icon: "/assets/lshs-logo.png",
  },
};
```

- [ ] **Step 2: Verify the change manually**
Since this is a visual/browser-level change, verification requires checking the rendered HTML or observing the browser tab.

Check: Run the development server and inspect the `<head>` for a `<link rel="icon" ...>` tag.

Run: `npm run dev` (if not already running)

- [ ] **Step 3: Commit the change**

```bash
git add src/app/layout.tsx
git commit -m "feat: set LSHS logo as site favicon"
```
