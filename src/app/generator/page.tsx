'use client';

import { useState } from 'react';
import Link from 'next/link';
import GeneratorForm from '@/components/forms/GeneratorForm';
import LessonPlanPreview from '@/components/document/LessonPlanPreview';

export default function GeneratorPage() {
  const [lessonPlan, setLessonPlan] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* Premium Gradient Top Banner */}
      <div className="bg-gradient-to-r from-[#004A83] via-[#003762] to-[#BCB47C] text-white shadow-md">
        <div className="max-w-[1600px] mx-auto px-8 py-2 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-3">
            <img src="/assets/lshs-logo.png" alt="LSHS Logo" className="h-7 w-7 object-contain bg-white rounded-full p-0.5 border border-[#BCB47C]/50 shadow-sm" />
            <span className="ml-1">DepEd Limay SHS Portal</span>
          </div>
          <Link 
            href="/"
            className="hover:text-amber-200 transition-colors flex items-center gap-1 py-1 px-2 rounded bg-[#004A83]/40 hover:bg-[#004A83]/80"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-8 py-10 space-y-10">
        {/* Global Page Header Configuration */}
        <header className="text-center space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#004A83] uppercase drop-shadow-sm sm:text-5xl">
            Project L.I.G.H.T. Planner
          </h1>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider -mt-1">
            Lesson Innovation and Generative Hub for Teachers
          </p>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            Co-piloting your next lesson. Input your details below, and L.I.G.H.T. will handle the alignment and structural layout.
          </p>
          <div className="w-24 h-1 bg-[#004A83] mx-auto rounded-full mt-4"></div>
        </header>

        {lessonPlan && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <h3 className="text-sm font-bold text-emerald-800">Lesson Plan Ready!</h3>
              <p className="text-xs text-emerald-600 font-medium">You can view the interactive preview or export it as a portrait PDF.</p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#004A83] text-white hover:bg-[#003762] transition-all font-bold text-xs px-4 py-2 rounded-lg shadow-sm cursor-pointer"
            >
              View Lesson Plan
            </button>
          </div>
        )}

        {/* Form Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <GeneratorForm onGenerate={handleGenerate} />
        </div>

        {/* Footer Info */}
        <footer className="text-center text-xs text-gray-400 space-y-1 pt-8 border-t border-slate-200/80">
          <div>Powered by Google Gemini AI. Fully client-side storage.</div>
          <div className="font-semibold text-gray-500">Developed by Louiegene T. Donato, ICT Coordinator</div>
        </footer>
      </div>

      {/* Modal for PDF Preview */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-6xl h-[90vh] rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-slate-50 border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Interactive Preview & Export</h3>
                <p className="text-[10px] text-gray-500">Preview and print your DepEd ILAW Lesson Plan</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <LessonPlanPreview data={lessonPlan} onReset={() => setLessonPlan(null)} />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
