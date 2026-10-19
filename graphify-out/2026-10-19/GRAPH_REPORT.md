# Graph Report - limay-shs-planner  (2026-10-19)

## Corpus Check
- 112 files · ~193,094 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .ico 1, .webmanifest 1)

## Summary
- 306 nodes · 569 edges · 14 communities (10 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `976605cc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- mastery-tracker/page.tsx
- getModelFallbackList
- safeParseJson
- package.json
- LessonPreview.tsx
- cot.ts
- react
- compilerOptions
- dependencies
- test-smtp.js
- next.config.js

## God Nodes (most connected - your core abstractions)
1. `react` - 25 edges
2. `getModelFallbackList()` - 19 edges
3. `safeParseJson()` - 18 edges
4. `next` - 17 edges
5. `compilerOptions` - 16 edges
6. `MasteryTrackerPage()` - 11 edges
7. `recalculateTOSGrid()` - 11 edges
8. `@google/generative-ai` - 11 edges
9. `TemplateErrorBoundary` - 10 edges
10. `DepEdLessonPlan` - 10 edges

## Surprising Connections (you probably didn't know these)
- `LessonPreviewProps` --references--> `DepEdLessonPlan`  [EXTRACTED]
  src/components/preview/LessonPreview.tsx → src/types/index.ts
- `MasteryChartsProps` --references--> `CompetencyMasteryItem`  [EXTRACTED]
  src/components/analytics/MasteryCharts.tsx → src/types/index.ts
- `DepEdItemAnalysisPDFProps` --references--> `CompetencyMasteryReport`  [EXTRACTED]
  src/components/document/DepEdItemAnalysisPDF.tsx → src/types/index.ts
- `MasteryReportPDFProps` --references--> `CompetencyMasteryReport`  [EXTRACTED]
  src/components/document/MasteryReportPDF.tsx → src/types/index.ts
- `DepEdItemAnalysisTableProps` --references--> `ItemAnalysisEntry`  [EXTRACTED]
  src/components/forms/DepEdItemAnalysisTable.tsx → src/types/index.ts

## Import Cycles
- None detected.

## Communities (14 total, 4 thin omitted)

### Community 0 - "mastery-tracker/page.tsx"
Cohesion: 0.13
Nodes (35): MasteryTrackerPage(), MasteryCharts(), MasteryChartsProps, DepEdItemAnalysisPDF(), DepEdItemAnalysisPDFProps, MasteryReportPDF(), MasteryReportPDFProps, DepEdItemAnalysisTable() (+27 more)

### Community 1 - "getModelFallbackList"
Cohesion: 0.08
Nodes (35): @google/generative-ai, pptxgenjs, react, ActivitySheetsPage(), buildHtmlTable(), parseMarkdownToHtml(), SavedLessonPlan, PresentationPage() (+27 more)

### Community 2 - "safeParseJson"
Cohesion: 0.10
Nodes (25): @supabase/supabase-js, vitest, zod, POST(), POST(), SignatoryFormProps, CurriculumExtractionResult, curriculumExtractionSchema (+17 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (30): devDependencies, autoprefixer, postcss, tailwindcss, @types/node, @types/nodemailer, @types/react, @types/react-dom (+22 more)

### Community 4 - "LessonPreview.tsx"
Cohesion: 0.12
Nodes (19): GeneratorPage(), COTTemplate(), COTTemplateProps, LessonPlanPreview(), LessonPlanPreviewProps, formatMarkdown(), PDFTemplate(), PDFTemplateProps (+11 more)

### Community 5 - "cot.ts"
Cohesion: 0.04
Nodes (45): cotAdministrativeMetadataSchema, cotCompetenciesAndStandardsSchema, cotDataSchema, COTDataSchemaType, cotDifferentiationFlowSchema, cotFormativeAssessmentSchema, cotLearnerContextSchema, cotLearningObjectivesSchema (+37 more)

### Community 6 - "react"
Cohesion: 0.11
Nodes (11): next, metadata, RootLayout(), metadata, FeedbackWidget(), AppFooter(), AppSidebar(), CATEGORIES (+3 more)

### Community 8 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 9 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, @google/generative-ai, next, nodemailer, pptxgenjs, react, react-dom, @supabase/supabase-js (+2 more)

### Community 10 - "test-smtp.js"
Cohesion: 0.20
Nodes (4): nodemailer, fs, nodemailer, path

## Knowledge Gaps
- **8 isolated node(s):** `autoprefixer`, `postcss`, `@types/node`, `@types/nodemailer`, `@types/react` (+3 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 158 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `getModelFallbackList` to `mastery-tracker/page.tsx`, `safeParseJson`, `package.json`, `LessonPreview.tsx`, `react`?**
  _High betweenness centrality (0.181) - this node is a cross-community bridge._
- **What connects `autoprefixer`, `postcss`, `@types/node` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mastery-tracker/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1331923890063425 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `safeParseJson` to `package.json`, `cot.ts`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Should `getModelFallbackList` be split into smaller, more focused modules?**
  _Cohesion score 0.08484848484848485 - nodes in this community are weakly interconnected._
- **Why does `next` connect `react` to `mastery-tracker/page.tsx`, `getModelFallbackList`, `safeParseJson`, `package.json`, `LessonPreview.tsx`, `test-smtp.js`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `safeParseJson` be split into smaller, more focused modules?**
  _Cohesion score 0.09841269841269841 - nodes in this community are weakly interconnected._