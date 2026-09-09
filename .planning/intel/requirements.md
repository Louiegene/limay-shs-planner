# Extracted Requirements

## REQ-lesson-plan-builder
- source: docs/superpowers/specs/2026-05-13-limay-shs-planner-design.md
- description: Provide an intuitive web interface for teachers to generate structured lesson plans from curriculum competencies.
- acceptance: Form allows selecting subject, term, and week; sends structured prompt to Gemini API; returns aligned lesson plan.
- scope: lesson generator, UI, prompt engineering

## REQ-live-preview-and-pdf-export
- source: docs/superpowers/specs/2026-05-13-limay-shs-planner-design.md
- description: Enable live in-browser preview and print-to-PDF export of generated lesson plans.
- acceptance: Rendered preview matches official DepEd formatting with landscape orientation; print dialog triggers without errors.
- scope: preview component, PDF template, print styling

## REQ-curriculum-storage-and-backup
- source: docs/superpowers/specs/2026-05-13-limay-shs-planner-design.md
- description: Maintain structured backups of curriculum guides and competencies for rapid retrieval and offline access.
- acceptance: Curriculum guides parsed and stored for automatic population during lesson planning.
- scope: curriculum data, JSON backup, settings

## REQ-signatories-pool-management
- source: docs/superpowers/specs/2026-05-14-signatories-module-design.md
- description: Settings dashboard to manage a pool of school personnel (Name and Official Title).
- acceptance: Teachers can create, read, update, and delete signatories from the settings page.
- scope: signatories management, settings page

## REQ-dynamic-signatory-assignment
- source: docs/superpowers/specs/2026-05-14-signatories-module-design.md
- description: Dynamic assignment of up to 4 signatories from the personnel pool during lesson plan generation.
- acceptance: Generator form provides 4 slots with person selection and role assignment (Prepared by, Checked by, Reviewed by, Noted by).
- scope: GeneratorForm, signatory selection, JSONB payload

## REQ-signatory-document-layout
- source: docs/superpowers/specs/2026-05-14-signatories-module-design.md
- description: Render assigned signatories in a horizontal 4-column block at the bottom of lesson plan documents.
- acceptance: Each column displays bold role, underlined full name, and official title; persists accurately across print and PDF exports.
- scope: document template, PDF layout

## REQ-brand-favicon-metadata
- source: docs/superpowers/specs/2026-05-15-favicon-update-design.md
- description: Display official Limay SHS logo as browser tab icon globally across all routes.
- acceptance: Root layout exports Next.js metadata icons object pointing to /assets/lshs-logo.png.
- scope: RootLayout, site metadata, favicon
