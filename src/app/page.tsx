import Link from "next/link";

export const metadata = {
  title: "Project L.I.G.H.T. | Limay Senior High School Teacher Portal",
  description: "Official DepEd Order No. 003, s. 2026 curriculum planning, assessment construction, and classroom observation workbench for Limay Senior High School faculty.",
};

export default function LandingPage() {
  return (
    <div className="w-full flex-1 flex flex-col justify-between bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
      <main className="w-full space-y-16 sm:space-y-20 pb-16">
        <section className="relative border-b border-slate-200 dark:border-slate-800 pt-10 pb-14 sm:py-16 overflow-hidden">
          {/* Full-Width Hero Background (school-building.png) */}
          <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none select-none">
            <img
              src="/assets/school-building.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center dark:invert dark:opacity-35"
            />
            {/* Subtle semi-transparent overlay/scrim */}
            <div className="absolute inset-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur-[2px]" />
          </div>

          <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Heading & CTAs */}
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2">
                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 dark:text-white">
                    Project L.I.G.H.T.
                  </h1>
                  <p className="text-base sm:text-lg font-bold text-[#004A83] dark:text-blue-400">
                    Lesson Innovation and Generative Hub for Teachers
                  </p>
                </div>
                <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Built to reduce preparation time for <strong>Limay Senior High School</strong> teachers. Complete your daily lesson logs, test blueprints, activity sheets, and presentation slides quickly while staying fully compliant with DepEd standards.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-lg bg-[#004A83] hover:bg-[#003762] text-white font-bold text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#004A83] dark:bg-blue-600 dark:hover:bg-blue-700"
                  >
                    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25-2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
                    </svg>
                    <span>Enter Teacher Portal</span>
                  </Link>

                  <a
                    href="#workstations"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm border border-slate-300 dark:border-slate-700 shadow-2xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    <span>Review Workstations</span>
                  </a>

                  <Link
                    href="/generator"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg text-[#004A83] dark:text-blue-400 hover:bg-blue-50/70 dark:hover:bg-blue-950/50 font-semibold text-sm transition-colors"
                  >
                    <span>Launch Lesson Planner</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Standalone Floating Emblem */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <img
                  src="/assets/project-light-logo.png"
                  alt="Project L.I.G.H.T. Official Emblem"
                  className="w-52 h-52 sm:w-64 sm:h-64 lg:w-80 lg:h-80 max-w-sm mx-auto object-contain drop-shadow-2xl select-none transition-transform duration-300 hover:scale-105"
                />
              </div>
            </div>
          </div>
        </section>
        <section id="workstations" className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 space-y-8 scroll-mt-20">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Instructional Workstations
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Engineered for the daily administrative and pedagogical workflow of senior high school faculty.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#004A83]/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-[#004A83] dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/40">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    DO 3, s. 2026
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Daily Lesson Plan Matrix (ILAW)
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Formulates session-by-session instructional plans adhering to the 4-part ILAW framework: Intentions, Learning Resources, Active Learning, and Way of Assessment.
                  </p>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>COT Triennium Indicator Cycles A, B, and C alignment</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Career Stage rating baselines: Beginning to Distinguished</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Print-ready Long Legal (8.5 × 13 in Landscape) PDF export</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link
                  href="/generator"
                  className="inline-flex items-center justify-between w-full min-h-[44px] px-3 py-2 text-xs font-bold text-[#004A83] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                >
                  <span>Open Lesson Planner</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#004A83]/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-[#004A83] dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/40">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Psychometrics
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Item Analysis & TOS Matrix
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Computes test psychometrics, automates Retain, Revise, or Reject decisions, and tracks competency mastery rankings.
                  </p>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Item Difficulty Index (P) and Discrimination Index (D)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Mean Percentage Score (MPS) mastery categorization</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Remediation action plans for least-mastered competencies</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link
                  href="/mastery-tracker"
                  className="inline-flex items-center justify-between w-full min-h-[44px] px-3 py-2 text-xs font-bold text-[#004A83] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                >
                  <span>Open Item Analysis</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#004A83]/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-[#004A83] dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/40">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Summative
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Periodic Assessment Maker
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Builds classroom-ready formative and summative examinations synchronized with an 11-column Table of Specifications.
                  </p>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>11-column DepEd Table of Specifications blueprint</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Bloom cognitive taxonomy: Easy, Medium, Hard distribution</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Aiken LMS format export for Moodle, Canvas, and Google Forms</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link
                  href="/quiz-maker"
                  className="inline-flex items-center justify-between w-full min-h-[44px] px-3 py-2 text-xs font-bold text-[#004A83] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                >
                  <span>Open Assessment Maker</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#004A83]/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-[#004A83] dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/40">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Practice
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Activity Worksheet Studio
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Creates student activity sheets, problem sets, and rubric-guided performance tasks directly derived from approved lesson plans.
                  </p>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>6 sheet typologies: worksheets, exercises, rubrics, quizzes</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Specific session targeting including Session 4 remediation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Print-ready portrait layout with Limay SHS institutional headers</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link
                  href="/activity-sheets"
                  className="inline-flex items-center justify-between w-full min-h-[44px] px-3 py-2 text-xs font-bold text-[#004A83] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                >
                  <span>Open Worksheet Studio</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between shadow-2xs hover:border-[#004A83]/50 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-[#004A83] dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/40">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    MATATAG IDF
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Classroom Slide Studio
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Transforms structured lesson plan competencies into 16:9 widescreen presentation slide decks with teacher prompts and pedagogical timings.
                  </p>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>3-Phase flow: Priming, Guided Deep-Dive, and Strategic Exit</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Support for STEM, ABM, HUMSS, and TechPro track subjects</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#004A83] dark:text-blue-400 font-bold">•</span>
                    <span>Direct export to editable Microsoft PowerPoint (.pptx)</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link
                  href="/presentation"
                  className="inline-flex items-center justify-between w-full min-h-[44px] px-3 py-2 text-xs font-bold text-[#004A83] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                >
                  <span>Open Slide Studio</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            </div>
            <div className="bg-[#004A83] dark:bg-slate-900 text-white rounded-xl p-6 flex flex-col justify-between shadow-xs border border-[#003762] dark:border-slate-800">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-200 dark:text-emerald-400">
                    Centralized Registry
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white dark:text-slate-100">
                  Teacher Administrative Portal
                </h3>
                <p className="text-xs text-blue-100/90 dark:text-slate-300 leading-relaxed">
                  Access your local registries of saved lesson plan drafts, subject curriculum guides (BOW), periodic exam blueprints, and item analysis reports in one place.
                </p>
                <div className="pt-2 text-xs space-y-1 text-blue-200 dark:text-slate-400">
                  <p>• Local offline cache inspection</p>
                  <p>• Fast restore and editing</p>
                  <p>• Institutional user guide</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-blue-400/30 dark:border-slate-800">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center w-full min-h-[44px] px-4 py-2 text-xs font-bold bg-white text-[#004A83] dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 hover:bg-blue-50 rounded-lg transition-colors shadow-2xs"
                >
                  <span>Launch Teacher Portal</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-12">
          <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6">
            <div className="max-w-3xl mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Institutional Policy & Data Security
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Built to protect faculty intellectual property and maintain full regulatory compliance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2.5">
                <div className="h-9 w-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  100% Client-Side Persistence
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  All lesson plan drafts, student item analysis records, and examinations reside exclusively within your browser storage. No student data or teacher files are stored on external application servers.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2.5">
                <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-[#004A83] dark:text-blue-300 flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  DepEd Order No. 003, s. 2026
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Every template strictly mirrors Division of Bataan guidelines, including 4-session weekly ILAW structures, formal tri-signatory governance blocks, and Long Legal print dimensions.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2.5">
                <div className="h-9 w-9 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Direct Gemini Engine (BYOK)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Connect your personal Google AI Studio API key. Requests travel directly from your browser to Google API endpoints with zero intermediary proxy logging or recurring subscription costs.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Getting Started
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              How to begin drafting instructional materials for your classes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="text-xs font-bold text-[#004A83] dark:text-blue-400 uppercase tracking-wider">
                Step 1: Open Workstation
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Choose an Instructional Task
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Launch the Lesson Planner, Item Analysis Matrix, Assessment Maker, Worksheet Studio, or Slide Deck Studio directly from the navigation bar.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="text-xs font-bold text-[#004A83] dark:text-blue-400 uppercase tracking-wider">
                Step 2: Configure API Key (Optional)
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Connect Google AI Studio Key
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Add your free Gemini API key in <Link href="/settings" className="text-[#004A83] dark:text-blue-400 underline font-semibold">Settings</Link> to enable automated synthesis, or draft materials manually using standard templates.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="text-xs font-bold text-[#004A83] dark:text-blue-400 uppercase tracking-wider">
                Step 3: Export Official Documents
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Print or Save Directly
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Generate clean PDFs in 8.5 × 13 in Long Legal format, export LMS Aiken quiz packages, or download editable PowerPoint decks ready for classroom delivery.
              </p>
            </div>
          </div>
        </section>
        <section className="max-w-[1400px] w-full mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xs">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Limay Senior High School Faculty Workspace
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Open the Teacher Portal to view your saved lesson plans, inspect recent item analysis reports, and manage subject curriculum configurations.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-6 py-2.5 rounded-lg bg-[#004A83] hover:bg-[#003762] text-white font-bold text-xs shadow-xs transition-colors dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                <span>Enter Teacher Portal</span>
              </Link>
              <Link
                href="/settings"
                className="w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-4 py-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs border border-slate-200 dark:border-slate-700 transition-colors"
              >
                <span>Settings</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
