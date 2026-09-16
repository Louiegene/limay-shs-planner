'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [savedPlans, setSavedPlans] = useState<any[]>([]);
  const [savedExams, setSavedExams] = useState<any[]>([]);
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);
  const [savedMasteryReports, setSavedMasteryReports] = useState<any[]>([]);


  useEffect(() => {
    try {
      const plans = JSON.parse(localStorage.getItem('drafted_lesson_plans') || '[]');
      setSavedPlans(plans);
    } catch(e) {}
    try {
      const exams = JSON.parse(localStorage.getItem('generated_exams') || '[]');
      setSavedExams(exams);
    } catch(e) {}
    try {
      const curriculums = JSON.parse(localStorage.getItem('extracted_curriculums') || '[]');
      setSavedCurriculums(curriculums);
    } catch(e) {}
    try {
      const masteries = JSON.parse(localStorage.getItem('mastery_reports') || '[]');
      setSavedMasteryReports(masteries);
    } catch(e) {}
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isTutorialOpen) setIsTutorialOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTutorialOpen]);

  const handleDeleteMasteryReport = (id: string) => {
    if (!confirm('Delete Mastery Report: Are you sure you want to permanently delete this competency mastery record?')) return;
    const updated = savedMasteryReports.filter(m => m.id !== id);
    setSavedMasteryReports(updated);
    localStorage.setItem('mastery_reports', JSON.stringify(updated));
  };

  const handleDeletePlan = (id: string) => {
    if (!confirm('Delete Lesson Plan Draft: Are you sure you want to permanently delete this lesson plan draft? This action cannot be undone.')) return;
    const updated = savedPlans.filter(p => p.id !== id);
    setSavedPlans(updated);
    localStorage.setItem('drafted_lesson_plans', JSON.stringify(updated));
  };

  const handleDeleteExam = (id: string) => {
    if (!confirm('Delete Generated Exam: Are you sure you want to permanently remove this exam draft?')) return;
    const updated = savedExams.filter(e => e.id !== id);
    setSavedExams(updated);
    localStorage.setItem('generated_exams', JSON.stringify(updated));
  };

  const handleDeleteCurriculum = (idOrLearningArea: string) => {
    if (!confirm('Delete Subject Curriculum: Are you sure you want to permanently remove this subject curriculum from your browser storage?')) return;
    const updated = savedCurriculums.filter(c => (c.id || c.learningArea) !== idOrLearningArea);
    setSavedCurriculums(updated);
    localStorage.setItem('extracted_curriculums', JSON.stringify(updated));
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between">
      <main className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <Link href="/" className="hover:text-[#004A83] dark:hover:text-blue-400">Home</Link>
          <span>/</span>
          <span className="text-[#004A83] dark:text-blue-400">Teacher Portal</span>
        </div>
        <section className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-xs transition-colors overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Project L.I.G.H.T.
              </h1>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#004A83] dark:text-blue-400">
                Lesson Innovation and Generative Hub for Teachers
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Official curriculum planning and classroom assessment framework for <strong>Limay Senior High School</strong> faculty. Build compliant Daily Lesson Logs (DLL/ILAW), periodic Table of Specifications (TOS), item analysis matrices, and differentiated classroom resources.
              </p>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Teacher Quick Links & Familiarization
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:inline">
                Access official guides, curriculum portals, and API keys
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => setIsTutorialOpen(true)}
                className="flex items-center justify-center gap-2 bg-[#004A83] hover:bg-[#003762] text-white text-xs font-semibold px-3 py-2.5 rounded-lg shadow-xs transition-all active:scale-95 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                <svg className="w-4 h-4 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                </svg>
                <span>Instructional User Guide</span>
              </button>
              <a
                href="https://www.deped.gov.ph/strengthened-shs-program/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
                <span>DepEd Strengthened SHS</span>
              </a>
              <a
                href="https://aistudio.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
                </svg>
                <span>Google AI Studio Key</span>
              </a>
              <Link
                href="/settings"
                className="flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
                </svg>
                <span>Curriculum & Settings</span>
              </Link>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-stretch">
              <div className="md:col-span-2 p-5 rounded-xl bg-blue-50/90 dark:bg-blue-950/40 border-2 border-[#004A83]/30 dark:border-blue-700/60 shadow-xs flex flex-col justify-between relative overflow-hidden group">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Drafted Lesson Plans
                    </h3>
                  </div>
                  <div className="h-11 w-11 rounded-xl bg-[#004A83] dark:bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                    </svg>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-blue-200/80 dark:border-blue-900/60 flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-black text-[#004A83] dark:text-blue-300 tracking-tight">
                      {savedPlans.length}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {savedPlans.length === 1 ? 'matrix ready' : 'matrices ready'}
                    </span>
                  </div>
                  <Link
                    href="/generator"
                    className="inline-flex items-center text-xs font-bold text-[#004A83] dark:text-blue-400 hover:underline"
                  >
                    <span>Open Planner</span>
                  </Link>
                </div>
              </div>
              <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Curriculum Guides
                  </span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                      {savedCurriculums.length}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">BOW maps</span>
                  </div>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Periodic Exams
                  </span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                      {savedExams.length}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">Tests</span>
                  </div>
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 flex flex-col justify-between">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Mastery Records
                  </span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                      {savedMasteryReports.length}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">MPS logs</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Instructional Workstations</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Access core DepEd-compliant lesson formulation, assessment tools, and learning analytics for Limay Senior High School.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <Link
              href="/generator"
              className="group p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#004A83] dark:hover:border-blue-500 hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 flex items-center justify-center group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-[#004A83] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/50 uppercase tracking-wider">
                    Core Standard
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#004A83] dark:group-hover:text-blue-400 transition-colors">
                  Lesson Plan Matrix (ILAW)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                  Formulate DepEd Order No. 003, s. 2026 daily lesson plan matrixes with automated curriculum competency alignment, Classroom Observation Tool (COT) indicators, and differentiated instruction.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#004A83] dark:text-blue-400">
                <span>Open Lesson Planner</span>
              </div>
            </Link>
            <Link
              href="/mastery-tracker"
              className="group p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#004A83] dark:hover:border-blue-500 hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 flex items-center justify-center group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m-9-6h9.75M9.75 9l3 3m0 0 3-3m-3 3V6" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-[#004A83] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/50 uppercase tracking-wider">
                    DepEd Matrix
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#004A83] dark:group-hover:text-blue-400 transition-colors">
                  Item Analysis & TOS Grid
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                  Compute Mean Percentage Score (MPS), difficulty index ($P$), discriminate competency mastery distributions, and generate official DepEd Item Analysis and Remediation reports.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#004A83] dark:text-blue-400">
                <span>Open Item Analysis</span>
              </div>
            </Link>
            <Link
              href="/quiz-maker"
              className="group p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#004A83] dark:hover:border-blue-500 hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 flex items-center justify-center group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-[#004A83] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/50 uppercase tracking-wider">
                    Assessment
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#004A83] dark:group-hover:text-blue-400 transition-colors">
                  Quiz & Examination Maker
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                  Construct summative tests, diagnostic assessments, and periodic quarterly exams with balanced Bloom&apos;s cognitive distribution and automated answer keys.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#004A83] dark:text-blue-400">
                <span>Open Assessment Maker</span>
              </div>
            </Link>
            <Link
              href="/activity-sheets"
              className="group p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#004A83] dark:hover:border-blue-500 hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 flex items-center justify-center group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-[#004A83] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/50 uppercase tracking-wider">
                    Worksheets
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#004A83] dark:group-hover:text-blue-400 transition-colors">
                  Activity Worksheet Studio
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                  Draft student activity sheets, problem sets, and performance task rubrics derived directly from your lesson plan competencies.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#004A83] dark:text-blue-400">
                <span>Open Worksheet Studio</span>
              </div>
            </Link>
            <Link
              href="/presentation"
              className="group p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#004A83] dark:hover:border-blue-500 hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 flex items-center justify-center group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-[#004A83] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/50 uppercase tracking-wider">
                    Instructional Media
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#004A83] dark:group-hover:text-blue-400 transition-colors">
                  Classroom Slide Studio
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                  Transform structured lesson plans into clean PowerPoint classroom presentation slides with pedagogical timings and discussion prompts.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#004A83] dark:text-blue-400">
                <span>Open Slide Studio</span>
              </div>
            </Link>
            <Link
              href="/settings"
              className="group p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-[#004A83] dark:hover:border-blue-500 hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 flex items-center justify-center group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-[#004A83] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/50 uppercase tracking-wider">
                    Administration
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#004A83] dark:group-hover:text-blue-400 transition-colors">
                  Curriculum & Personnel Settings
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                  Upload Budget of Work (BOW) guides, configure school signatory profiles, and manage system Gemini model configurations.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-[#004A83] dark:text-blue-400">
                <span>Manage Settings</span>
              </div>
            </Link>
          </div>
        </section>
        <section className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5 transition-colors">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Teacher&apos;s Local Document Registry</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Access and manage all local lesson matrices, examinations, curriculum maps, and mastery records saved on this browser.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-200 dark:border-slate-800">
                <span>Lesson Plans</span>
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2 py-0.5 rounded-md font-bold">
                  {savedPlans.length}
                </span>
              </div>
              {savedPlans.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No Lesson Plans Saved</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Generate a DO 3 s.2026 matrix to populate this list.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {savedPlans.map(plan => (
                    <div key={plan.id} className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 block truncate">{plan.lesson_title}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">{plan.subject_name} • {new Date(plan.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link 
                          href="/generator" 
                          onClick={() => {
                            const data = plan.lesson_data;
                            if (data) {
                              localStorage.setItem('form_nameOfLesson', data.header?.lesson_title || '');
                              localStorage.setItem('form_learningArea', data.header?.learning_area || '');
                              localStorage.setItem('form_designedByTeacher', data.header?.teachers || '');
                              localStorage.setItem('form_gradeLevel', data.header?.grade_level_section || '');
                              localStorage.setItem('form_noOfSessions', String(data.header?.no_of_sessions || 4));
                              localStorage.setItem('form_mediumOfInstruction', data.header?.medium_of_instruction || '');
                              localStorage.setItem('form_learningCompetency', data.header?.learning_competency || '');
                              localStorage.setItem('form_contentStandards', data.header?.content_standards || '');
                              localStorage.setItem('form_performanceStandards', data.header?.performance_standards || '');
                              localStorage.setItem('form_generalObjectives', data.header?.general_objectives || '');
                              localStorage.setItem('form_learnerContext', data.header?.learner_context || '');
                              localStorage.setItem('form_additionalInstructions', data.header?.additional_instructions || '');
                            }
                          }}
                          className="bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-[#004A83] dark:text-blue-300 p-1 rounded border border-slate-200 dark:border-slate-600 transition-colors flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                          title="Open in Lesson Generator"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeletePlan(plan.id)}
                          className="bg-white dark:bg-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded border border-slate-200 dark:border-slate-600 hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                          title="Delete Lesson Plan Draft"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-200 dark:border-slate-800">
                <span>Examinations</span>
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2 py-0.5 rounded-md font-bold">
                  {savedExams.length}
                </span>
              </div>
              {savedExams.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No Exams Recorded</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Author periodic tests in the Assessment Maker.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {savedExams.map(ex => (
                    <div key={ex.id} className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 block truncate">{ex.title}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">{ex.subject} • {ex.items} items</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link 
                          href="/quiz-maker" 
                          className="bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-[#004A83] dark:text-blue-300 p-1 rounded border border-slate-200 dark:border-slate-600 transition-colors flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                          title="Open Quiz & Exam Maker"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteExam(ex.id)}
                          className="bg-white dark:bg-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded border border-slate-200 dark:border-slate-600 hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                          title="Delete Generated Exam"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-200 dark:border-slate-800">
                <span>Curriculum Guides</span>
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2 py-0.5 rounded-md font-bold">
                  {savedCurriculums.length}
                </span>
              </div>
              {savedCurriculums.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No BOW Uploaded</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Upload a Budget of Work in Settings.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {savedCurriculums.map((curr, idx) => {
                    const identifier = curr.id || curr.learningArea;
                    return (
                      <div key={idx} className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                        <div className="space-y-0.5 truncate mr-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100 block truncate">{curr.learningArea || curr.subject_name || 'Curriculum Guide'}</span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">Budget of Work Map</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Link 
                            href="/settings" 
                            className="bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-[#004A83] dark:text-blue-300 p-1 rounded border border-slate-200 dark:border-slate-600 transition-colors flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                            title="Open Curriculum Settings"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                            </svg>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteCurriculum(identifier)}
                            className="bg-white dark:bg-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded border border-slate-200 dark:border-slate-600 hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                            title="Delete Subject Curriculum"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-200 dark:border-slate-800">
                <span>Mastery Reports</span>
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2 py-0.5 rounded-md font-bold">
                  {savedMasteryReports.length}
                </span>
              </div>
              {savedMasteryReports.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No Reports Computed</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Compute MPS in Item Analysis & TOS.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {savedMasteryReports.map((rep) => (
                    <div key={rep.id} className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-slate-900 dark:text-slate-100 block truncate">{rep.subject}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                          MPS: <strong className="text-slate-800 dark:text-slate-200 font-semibold">{rep.overallMPS?.toFixed(1)}%</strong> • {rep.term}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link 
                          href="/mastery-tracker" 
                          className="bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-[#004A83] dark:text-blue-300 p-1 rounded border border-slate-200 dark:border-slate-600 transition-colors flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                          title="Open Item Analysis & TOS"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteMasteryReport(rep.id)}
                          className="bg-white dark:bg-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded border border-slate-200 dark:border-slate-600 hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer flex items-center justify-center min-w-[32px] min-h-[32px] p-1.5"
                          title="Delete Mastery Report"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      {isTutorialOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutorial-modal-title"
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl max-w-5xl w-full p-6 md:p-8 overflow-y-auto max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 text-center">
              <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 text-xs font-semibold px-2.5 py-0.5 rounded mb-2 border border-blue-100 dark:border-blue-900/50">
                Faculty Instructional Guide
              </div>
              <h2 id="tutorial-modal-title" className="text-2xl font-bold uppercase tracking-tight text-[#004A83] dark:text-blue-400">
                ILAW Planner Instructional Operations Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Standard operating procedures for configuring curriculum budgets, formulating daily lesson logs, and deriving classroom assets.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-6 overflow-y-auto flex-1">
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-[#004A83] dark:bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">1</span>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wide">API Configuration</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Automated alignment requires a Google Gemini API Key. Keys are generated without charge for education and testing.
                  </p>
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 block">Procedure:</span>
                    <ol className="list-decimal pl-4 text-slate-600 dark:text-slate-300 space-y-1 text-xs">
                      <li>Visit <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#004A83] dark:text-blue-400 hover:underline font-semibold">Google AI Studio</a>.</li>
                      <li>Sign in using your Google account.</li>
                      <li>Select <strong>Get API key</strong> in the sidebar.</li>
                      <li>Generate and copy your private key.</li>
                      <li>Paste into <strong>Configure API Key</strong>.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic border-t border-slate-200 dark:border-slate-700 pt-2">
                  Client-side only: Key is stored in your private browser localStorage.
                </p>
              </div>
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-[#004A83] dark:bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">2</span>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wide">Curriculum Ingestion</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Import your official Budget of Work (BOW) or curriculum guide so competencies auto-populate each session.
                  </p>
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 block">Procedure:</span>
                    <ol className="list-decimal pl-4 text-slate-600 dark:text-slate-300 space-y-1 text-xs">
                      <li>Navigate to <Link href="/settings" className="text-[#004A83] dark:text-blue-400 hover:underline font-semibold" onClick={() => setIsTutorialOpen(false)}>Curriculum Settings</Link>.</li>
                      <li>Upload your approved BOW syllabus.</li>
                      <li>Review parsed quarters and week bounds.</li>
                      <li>Confirm and save to local browser registry.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic border-t border-slate-200 dark:border-slate-700 pt-2">
                  Avoid repetitive manual copy-pasting of DepEd competencies.
                </p>
              </div>
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-[#004A83] dark:bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">3</span>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wide">Lesson Formulation</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Formulate structured daily lesson plans compliant with DepEd Order No. 003, series 2026.
                  </p>
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 block">Procedure:</span>
                    <ol className="list-decimal pl-4 text-slate-600 dark:text-slate-300 space-y-1 text-xs">
                      <li>Open <Link href="/generator" className="text-[#004A83] dark:text-blue-400 hover:underline font-semibold" onClick={() => setIsTutorialOpen(false)}>Lesson Planner</Link>.</li>
                      <li>Select your registered learning area & week.</li>
                      <li>Specify learner context and COT targets.</li>
                      <li>Generate, inspect matrix, and export PDF.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic border-t border-slate-200 dark:border-slate-700 pt-2">
                  Formats automatically to Long Legal Landscape (8.5 x 13) format.
                </p>
              </div>
              <div className="space-y-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-[#004A83] dark:bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">4</span>
                    <h3 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wide">Assessment & Delivery</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Derive summative examinations, TOS distributions, worksheets, and classroom presentation slides.
                  </p>
                  <div className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 block">Procedure:</span>
                    <ol className="list-decimal pl-4 text-slate-600 dark:text-slate-300 space-y-1 text-xs">
                      <li>Choose Assessment, Worksheet, or Slide Studio.</li>
                      <li>Select an existing lesson draft from registry.</li>
                      <li>Configure item counts or slide structures.</li>
                      <li>Print, save, or download assets directly.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic border-t border-slate-200 dark:border-slate-700 pt-2">
                  Single source of truth: All assets share identical learning targets.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setIsTutorialOpen(false)}
                className="bg-[#004A83] hover:bg-[#003762] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
