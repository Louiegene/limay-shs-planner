'use client';

import { useState } from 'react';
import Link from 'next/link';
import GeneratorForm from '@/components/forms/GeneratorForm';
import LessonPreview from '@/components/preview/LessonPreview';

export default function GeneratorPage() {
  const [lessonPlan, setLessonPlan] = useState<any>(null);

  const handleGenerate = (data: any) => {
    setLessonPlan(data);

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
            <img src="/assets/deped-logo.png" alt="DepEd Logo" className="h-7 w-7 object-contain" />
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

      <div className="max-w-[1600px] mx-auto px-6 py-10 space-y-10">
        {/* Global Page Header Configuration */}
        <header className="text-center space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#004A83] uppercase drop-shadow-sm sm:text-5xl">
            ILAW Lesson Planner
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            "Generate a 2, 3, 4, or 5-session DepEd learning design using AI based on the ILAW Matrix template."
          </p>
          <div className="w-24 h-1 bg-[#004A83] mx-auto rounded-full mt-4"></div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Controls Form Column */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-250 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-800 border-b pb-2">Plan Parameters</h2>
            <GeneratorForm onGenerate={handleGenerate} />
          </div>

          {/* Interactive Preview Pane Column */}
          <div className="lg:col-span-2 space-y-6">
            {lessonPlan ? (
              <div className="bg-white rounded-xl border border-slate-200 shadow-md overflow-hidden flex flex-col h-[80vh] min-h-[600px]">
                <LessonPreview data={lessonPlan} />
              </div>
            ) : (
              <div className="bg-white rounded-xl p-16 border-2 border-dashed border-slate-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4 h-[80vh] min-h-[600px]">
                <div className="bg-blue-50 p-4 rounded-full shadow-sm text-[#004A83]">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-755">No Lesson Plan Active</h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 leading-normal">
                    Ingest curriculum guides, set parameters on the left, then click **Draft ILAW Matrix** to see the interactive DepEd lesson plan draft loaded here instantly.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <footer className="text-center text-xs text-gray-400 space-y-1 pt-8 border-t border-slate-200/80">
          <div>Powered by Google Gemini AI. Fully client-side storage.</div>
          <div className="font-semibold text-gray-500">Developed by Louiegene T. Donato, ICT Coordinator</div>
        </footer>
      </div>
    </main>
  );
}
