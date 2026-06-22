'use client';

import { useState } from 'react';
import Link from 'next/link';
import GeneratorForm from '@/components/forms/GeneratorForm';
import LessonPreview from '@/components/preview/LessonPreview';

export default function GeneratorPage() {
  const [lessonPlan, setLessonPlan] = useState<any>(null);

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* Premium Gradient Top Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white shadow-md">
        <div className="max-w-[1600px] mx-auto px-8 py-2 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>DepEd Limay SHS Portal</span>
          </div>
          <Link 
            href="/"
            className="hover:text-emerald-200 transition-colors flex items-center gap-1 py-1 px-2 rounded bg-emerald-900/40 hover:bg-emerald-900/80"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-8 py-10 space-y-10">
        {/* Global Page Header Configuration */}
        <header className="text-center space-y-3 max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#1E7E34] uppercase drop-shadow-sm sm:text-5xl">
            ILAW Lesson Planner
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            "Generate a 2, 3, 4, or 5-session DepEd learning design using AI based on the ILAW Matrix template."
          </p>
          <div className="w-24 h-1 bg-[#1E7E34] mx-auto rounded-full mt-4"></div>
        </header>

        {/* Form and Preview Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Section */}
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <GeneratorForm onGenerate={(data) => setLessonPlan(data)} />
            </div>
          </div>

          {/* Preview Section */}
          <div className="lg:col-span-6 xl:col-span-5 lg:sticky lg:top-6 lg:h-[calc(100vh-100px)] flex flex-col">
            <LessonPreview data={lessonPlan} />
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
