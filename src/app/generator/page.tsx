'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import GeneratorForm from '@/components/forms/GeneratorForm';
import LessonPlanPreview from '@/components/document/LessonPlanPreview';

export default function GeneratorPage() {
  const [lessonPlan, setLessonPlan] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  const handleGenerate = (data: any) => {
    setLessonPlan(data);
    setIsModalOpen(true);

    try {
      const savedPlansStr = localStorage.getItem('drafted_lesson_plans') || '[]';
      const savedPlans = JSON.parse(savedPlansStr);
      
      const newPlan = {
        id: crypto.randomUUID(),
        lesson_title: data.header?.lesson_title || 'Untitled Lesson Plan',
        subject_name: data.header?.learning_area || 'General',
        created_at: new Date().toISOString(),
        lesson_data: data
      };
      
      savedPlans.push(newPlan);
      localStorage.setItem('drafted_lesson_plans', JSON.stringify(savedPlans));
    } catch (err) {
      console.error('Failed to save generated lesson plan to browser storage:', err);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col justify-between">
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
        <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Link href="/dashboard" className="hover:text-[#004A83] dark:hover:text-blue-400">Dashboard</Link>
                <span>/</span>
                <span className="text-[#004A83] dark:text-blue-400">Lesson Planner</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Daily Lesson Log & ILAW Matrix Formulation
              </h1>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
            Configure learning competency targets, Classroom Observation Tool (COT) indicators, and pedagogical structures. Formulate complete instructional matrices aligned with the Strengthened Senior High School curriculum guidelines.
          </p>
        </header>

        {lessonPlan && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-4 flex items-center justify-between shadow-xs">
            <div>
              <h3 className="text-xs font-bold text-emerald-900 dark:text-emerald-200">Lesson Matrix Ready for Review</h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                Lesson plan formulation completed. Inspect the printable table or export to official PDF format.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="bg-[#004A83] hover:bg-[#003762] dark:bg-blue-600 dark:hover:bg-blue-700 text-white transition-colors font-bold text-xs px-4 py-2 rounded-lg shadow-xs cursor-pointer"
            >
              View Lesson Matrix
            </button>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 transition-colors">
          <GeneratorForm onGenerate={handleGenerate} />
        </div>
      </main>

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lesson-preview-modal-title"
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 w-full max-w-6xl h-[90vh] rounded-xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800">
            <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-3.5 flex items-center justify-between shrink-0">
              <div>
                <h3 id="lesson-preview-modal-title" className="text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">DepEd Lesson Plan Preview & Print</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Official Long Legal Format (8.5 × 13 inches Landscape)</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                aria-label="Close Preview"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <LessonPlanPreview data={lessonPlan} onReset={() => setLessonPlan(null)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
