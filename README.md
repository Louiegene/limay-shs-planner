# Limay Senior High School — Project L.I.G.H.T.

> **Lesson Innovation and Generative Hub for Teachers (ILAW Planner)**  
> Official DepEd Order No. 3, s. 2026 Curriculum Planning, Assessment Construction, and Classroom Observation Studio.

---

## Overview

**Project L.I.G.H.T.** is an automated workflow co-pilot and instructional planning studio designed specifically for Senior High School educators at **Limay National High School** (DepEd Division of Bataan, Philippines).

The platform empowers teachers to generate compliant, localized, print-ready DepEd instructional designs and assessment analytics in minutes with client-first offline resilience and complete data privacy.

---

## Core Workstations

### 1. Daily Lesson Log Matrix (ILAW)
- **Framework**: DepEd Order No. 3, s. 2026 4-part ILAW structure:
  - **I** — Intentions (Objectives, Content Standards, Performance Standards, MELCs)
  - **L** — Learning Resources (Curriculum guides, textbooks, references, digital media)
  - **A** — Active Learning (Instructional procedures, engagement, activities)
  - **W** — Way of Assessment (Formative evaluation, reflection, mastery checks)
- **COT Alignment**: Integrated Classroom Observation Tool (COT) indicators across Triennium Cycles A, B, and C with Career Stage baselines (Beginning, Proficient, Highly Proficient, Distinguished).
- **Print-Ready Export**: Pixel-perfect printable document templates formatted strictly for **Long Legal Landscape (8.5" x 13")** with zero-margin print dialogs and 4-column institutional signatory blocks.

### 2. Item Analysis & Table of Specifications (TOS)
- **DepEd Metrics**: Automatic calculation of Difficulty Index, Discrimination Index, and Mean Percentage Score (MPS).
- **Item Classification**: Psychometric classification into DepEd categories: Very Easy, Easy, Average, Difficult, Very Difficult, with action recommendation (Retain, Revise, Discard).
- **AI Remediation**: Synthesizes localized intervention strategies for non-mastered competencies.

### 3. Summative Assessment & Quiz Maker
- **Psychometrics**: Generates balanced exams and answer keys aligned with Bloom's Taxonomy cognitive domains (Remembering, Understanding, Applying, Analyzing, Evaluating, Creating).
- **Formats**: Supports Multiple Choice, True/False, Identification, and Matching Type questions with HOTS/LOTS balance.

### 4. Learner Activity Sheets
- **Modular Exercises**: Generates classroom-ready worksheets, guided tasks, independent practice, and performance scoring rubrics.

### 5. Slide Deck Studio
- **3-Phase Pedagogical Structure**: Priming, Guided Deep-Dive, and Strategic Exit.
- **PowerPoint Export**: Client-side direct generation of editable Microsoft PowerPoint (`.pptx`) presentation files.

### 6. Teacher Administrative Portal & Signatories Pool
- **Centralized Pool**: Configure designated department signatories (Prepared by, Checked by, Reviewed by, Noted by) stored persistently.
- **Curriculum Ingest**: Upload and extract learning competencies from syllabus files (PDF, CSV, TXT) into terms and weeks.

---

## Architecture & Design Principles

- **Client-First BYOK Model**: Teachers bring their own Google AI Studio API key (stored securely in browser `localStorage`). No server database dependencies or subscription paywalls.
- **Multi-Model Fallback Hierarchy**: Automatically cascades through `gemini-2.5-pro` &rarr; `gemini-2.5-flash` &rarr; `gemini-2.5-flash-lite` during high traffic or rate limits to guarantee completion.
- **Responsive Sidebar Navigation**: Clean vertical sidebar on desktop with quick status indicators; slide-out accessible drawer with touch-compliant targets (&ge; 44px) on mobile viewports.
- **Neutral Dark Mode**: True zinc dark theme (`#09090b` / `#18181b` / `#27272a`) maintaining full WCAG AA/AAA contrast without blue or navy undertones.
- **Offline Resilience**: Built for local-first execution. Once loaded, client utilities remain operational without sustained internet connectivity.

---

## Tech Stack

| Component | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router with Turbopack) |
| **Library** | React 19 |
| **Language** | TypeScript (Strict mode) |
| **Styling** | Tailwind CSS 3.4 (DepEd Blue `#004A83` / Gold `#BCB47C` / Zinc Neutrals) |
| **AI Integration** | Google Gemini Generative Language API (`@google/genai`) |
| **Testing** | Vitest 1.6 |
| **Presentation Export** | PptxGenJS |
| **Validation** | Zod runtime schema validation |

---

## Getting Started

### Prerequisites

- Node.js 18.17+ or 20+
- npm 9+
- A Google AI Studio API key ([Get a free key here](https://aistudio.google.com/))

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/louiegenedonato/limay-shs-planner.git
   cd limay-shs-planner
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment (Optional):**
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
   *Note: Teachers can also enter their key directly through the in-app Settings interface.*

4. **Run development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Execute test suite:**
   ```bash
   npm test
   ```

6. **Create production build:**
   ```bash
   npm run build
   ```

---

## Institutional Compliance

This software aligns strictly with standard guidelines issued by the Department of Education (DepEd), Republic of the Philippines:
- **DepEd Order No. 003, s. 2026** — Strengthened Senior High School Curriculum Implementation and Instructional Planning Guidelines.
- **PPST DO 42, s. 2017** — Philippine Professional Standards for Teachers (PPST) Classroom Observation Tool (COT) Indicators.
- **DepEd Memorandum Standards** — Division of Bataan Long Legal (8.5" &times; 13") landscape documentary submission requirements.

---

## Author & Acknowledgements

- **Lead Developer**: Louiegene T. Donato, ICT Coordinator, Limay National High School
- **Institution**: Limay Senior High School, Division of Bataan, Department of Education, Region III — Central Luzon