# Design Spec: Limay SHS Planner

## 1. Overview
The **Limay SHS Planner** is a web-based Lesson Plan builder designed for Senior High School teachers. It leverages the Gemini API for intelligent lesson generation, Supabase for data persistence, and Next.js for a modern, responsive user interface.

## 2. Goals
- Provide an intuitive interface for generating Lesson Plans based on Curriculum Guides.
- Support dynamic management of signatories for different document types.
- Enable live previews and PDF generation of lesson designs.
- Maintain JSON backups of Curriculum Guides for offline or rapid access.

## 3. Architecture & Tech Stack
- **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS.
- **Backend/AI:** Gemini API for lesson content generation.
- **Database:** Supabase for storing lesson plans and settings.
- **PDF Generation:** TBD (e.g., `react-pdf` or similar browser-side generation).

## 4. Proposed File Structure
```text
limay-shs-planner/
├── src/
│   ├── app/                    # Next.js App Router (Pages & API)
│   │   ├── api/                # Gemini API & Database routes
│   │   ├── settings/           # Page to manage Dynamic Signatories
│   │   ├── generator/          # Main Lesson Plan builder interface
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   └── globals.css         # Tailwind directives
│   ├── components/
│   │   ├── forms/              # Input fields for Subject, Week, Term
│   │   ├── preview/            # Live Preview of the Lesson Design
│   │   └── document/           # PDF Template (Header, Flow Table, Signatories)
│   ├── lib/
│   │   ├── gemini.ts           # Gemini Agent configuration
│   │   ├── supabase.ts         # DB Client
│   │   └── utils.ts            # Formatting helpers
│   ├── types/
│   │   └── index.ts            # TS interfaces
│   └── data/                   # JSON backups of Curriculum Guides
├── public/
│   └── assets/                 # Limay SHS Logo & DepEd Seal
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
└── .gitignore
```

## 5. Key Components & Features
- **Lesson Generator:** A multi-step form or interface where teachers select subjects, terms, and weeks to generate a structured lesson plan via AI.
- **Signatory Settings:** A dedicated dashboard to manage who signs off on the lesson plans (e.g., Department Heads, Principals).
- **Document Preview:** A real-time rendering of the lesson plan following official DepEd formats.

## 6. Success Criteria
- Successful generation of a lesson plan structure from a simple prompt/selection.
- Ability to save and retrieve lesson plans from Supabase.
- Accurate PDF export matching the school's layout requirements.
