# Graph Report - limay-shs-planner  (2026-10-19)

## Corpus Check
- 113 files · ~194,570 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .ico 1, .webmanifest 1)

## Summary
- 309 nodes · 579 edges · 15 communities (11 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `902cddeb`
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
- lessonPlan.ts
- compilerOptions
- dependencies
- test-smtp.js
- next.config.js

## God Nodes (most connected - your core abstractions)
1. `react` - 26 edges
2. `getModelFallbackList()` - 19 edges
3. `safeParseJson()` - 18 edges
4. `next` - 18 edges
5. `compilerOptions` - 16 edges
6. `MasteryTrackerPage()` - 11 edges
7. `recalculateTOSGrid()` - 11 edges
8. `@google/generative-ai` - 11 edges
9. `TemplateErrorBoundary` - 10 edges
10. `DepEdLessonPlan` - 10 edges

## Surprising Connections (you probably didn't know these)
- `MasteryChartsProps` --references--> `CompetencyMasteryItem`  [EXTRACTED]
  src/components/analytics/MasteryCharts.tsx → src/types/index.ts
- `DepEdItemAnalysisPDFProps` --references--> `CompetencyMasteryReport`  [EXTRACTED]
  src/components/document/DepEdItemAnalysisPDF.tsx → src/types/index.ts
- `MasteryReportPDFProps` --references--> `CompetencyMasteryReport`  [EXTRACTED]
  src/components/document/MasteryReportPDF.tsx → src/types/index.ts
- `DepEdItemAnalysisTableProps` --references--> `ItemAnalysisEntry`  [EXTRACTED]
  src/components/forms/DepEdItemAnalysisTable.tsx → src/types/index.ts
- `TOSInteractiveGridProps` --references--> `TOSGridRow`  [EXTRACTED]
  src/components/forms/TOSInteractiveGrid.tsx → src/types/index.ts

## Import Cycles
- None detected.

## Communities (15 total, 4 thin omitted)

### Community 0 - "mastery-tracker/page.tsx"
Cohesion: 0.12
Nodes (39): MasteryTrackerPage(), MasteryCharts(), MasteryChartsProps, DepEdItemAnalysisPDF(), DepEdItemAnalysisPDFProps, MasteryReportPDF(), MasteryReportPDFProps, DepEdItemAnalysisTable() (+31 more)

### Community 1 - "getModelFallbackList"
Cohesion: 0.08
Nodes (34): @google/generative-ai, pptxgenjs, ActivitySheetsPage(), buildHtmlTable(), parseMarkdownToHtml(), SavedLessonPlan, PresentationPage(), SavedLessonPlan (+26 more)

### Community 2 - "safeParseJson"
Cohesion: 0.10
Nodes (25): @supabase/supabase-js, vitest, zod, POST(), POST(), SignatoryFormProps, CurriculumExtractionResult, curriculumExtractionSchema (+17 more)

### Community 3 - "package.json"
Cohesion: 0.06
Nodes (29): devDependencies, autoprefixer, postcss, tailwindcss, @types/node, @types/nodemailer, @types/react, @types/react-dom (+21 more)

### Community 4 - "LessonPreview.tsx"
Cohesion: 0.14
Nodes (17): react-dom, GeneratorPage(), COTTemplate(), COTTemplateProps, LessonPlanPreview(), LessonPlanPreviewProps, formatMarkdown(), PDFTemplate() (+9 more)

### Community 5 - "cot.ts"
Cohesion: 0.08
Nodes (24): cotAdministrativeMetadataSchema, cotCompetenciesAndStandardsSchema, COTDataSchemaType, cotDifferentiationFlowSchema, cotFormativeAssessmentSchema, cotLearnerContextSchema, cotLearningObjectivesSchema, cotMainFlowSchema (+16 more)

### Community 6 - "react"
Cohesion: 0.11
Nodes (14): next, react, metadata, RootLayout(), metadata, FeedbackWidget(), AppFooter(), AppHeader() (+6 more)

### Community 7 - "lessonPlan.ts"
Cohesion: 0.10
Nodes (20): cotDataSchema, curriculumStandardsSchema, DEFAULT_CURRICULUM_STANDARDS, DEFAULT_LESSON_PLAN_HEADER, DEFAULT_LESSON_PLAN_INTENTIONS, DEFAULT_RUBRIC_CRITERION, DEFAULT_SELF_CHECK_RUBRIC, DEFAULT_SESSION_JOURNEY_FLOW (+12 more)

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 160 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `mastery-tracker/page.tsx`, `getModelFallbackList`, `safeParseJson`, `package.json`, `LessonPreview.tsx`?**
  _High betweenness centrality (0.186) - this node is a cross-community bridge._
- **What connects `autoprefixer`, `postcss`, `@types/node` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `mastery-tracker/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12244897959183673 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `safeParseJson` to `package.json`, `cot.ts`, `lessonPlan.ts`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Should `getModelFallbackList` be split into smaller, more focused modules?**
  _Cohesion score 0.0824524312896406 - nodes in this community are weakly interconnected._
- **Why does `next` connect `react` to `mastery-tracker/page.tsx`, `getModelFallbackList`, `safeParseJson`, `package.json`, `LessonPreview.tsx`, `test-smtp.js`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Should `safeParseJson` be split into smaller, more focused modules?**
  _Cohesion score 0.09841269841269841 - nodes in this community are weakly interconnected._