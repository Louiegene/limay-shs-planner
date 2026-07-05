'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16 flex flex-col justify-between">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-8 py-3 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Department of Education • Division of Bataan • Limay SHS</span>
          </div>
          <span className="bg-emerald-900/50 px-2 py-0.5 rounded border border-emerald-500/20">ILAW Planner v2.0</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl w-full mx-auto px-6 py-12 space-y-12 flex-1 flex flex-col justify-center">
        {/* Welcome Section */}
        <header className="text-center space-y-4 max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#1E7E34] uppercase drop-shadow-sm sm:text-5xl">
            ILAW Lesson Planner
          </h1>
          <p className="text-base text-gray-600 font-medium leading-relaxed">
            Generate, customize, and print fully-compliant DepEd lesson plans (DO 3 s.2026) using Google Gemini AI. Everything is processed client-side in your browser.
          </p>
          <div className="flex justify-center gap-3">
            <button
              onClick={() => setIsTutorialOpen(true)}
              className="bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
              </svg>
              How to Use / Platform Tutorial
            </button>
          </div>
          <div className="w-24 h-1.5 bg-[#1E7E34] mx-auto rounded-full mt-4"></div>
        </header>

        {/* Action Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-[1200px] mx-auto w-full pt-4">
          <Link
            href="/generator"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-emerald-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:bg-[#1E7E34] group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Draft Lesson Plan</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Create a new 2, 3, 4, or 5-session lesson plan using the ILAW framework. Map objectives, flows, integrations, and reflections instantly.
            </p>
          </Link>

          <Link
            href="/settings"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-blue-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Curriculum Settings</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Extract and ingest competencies from your Budget of Work (BOW) guides to store them offline in your browser database.
            </p>
          </Link>

          <Link
            href="/presentation"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-violet-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-violet-50 rounded-xl flex items-center justify-center text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Create Presentation</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Generate formatted presentation slides and lecture decks tailored to your lesson plan's objectives.
            </p>
          </Link>

          <Link
            href="/activity-sheets"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-amber-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Create Activity Sheets</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Draft session-by-session student worksheets, performance tasks, and interactive activity sheets.
            </p>
          </Link>

          <Link
            href="/quiz-maker"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-rose-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Quiz & Exam Maker</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Draft official student quizzes, summative tests, and periodical exams with TOS and Answer Keys.
            </p>
          </Link>
        </div>
      </div>

      {/* Footer Info */}
      <footer className="text-center text-xs text-gray-400 space-y-1 py-8 border-t border-slate-200/80 bg-white">
        <div>Powered by Google Gemini AI. Fully client-side storage.</div>
        <div className="font-semibold text-gray-500">Developed by Louiegene T. Donato, ICT Coordinator</div>
      </footer>

      {/* Tutorial Modal */}
      {isTutorialOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-8 overflow-y-auto max-h-[90vh] flex flex-col">
            <div className="border-b border-gray-100 pb-4 text-center">
              <h2 className="text-2xl font-extrabold text-emerald-850 uppercase tracking-wide text-emerald-800">
                ILAW Planner Setup & User Guide
              </h2>
              <p className="text-xs text-gray-500 mt-1">Get your digital assistant ready and draft official lesson plans in three simple steps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 overflow-y-auto flex-1">
              {/* Step 1 */}
              <div className="space-y-3 bg-blue-50/40 p-5 rounded-2xl border border-blue-100 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">1</span>
                    <h3 className="font-bold uppercase text-blue-900 tracking-wide">Set Up Gemini AI</h3>
                  </div>
                  <p className="text-[11px] text-gray-650 leading-normal">
                    This planner uses Google Gemini AI to draft content. To allow Gemini to write for you, you need a free <strong>API Key</strong> (a secure access code) from Google.
                  </p>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-blue-200/50 space-y-1.5 text-[10.5px]">
                    <span className="font-semibold text-blue-950 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-gray-600 space-y-1 text-[10px]">
                      <li>Open <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-semibold">Google AI Studio</a>.</li>
                      <li>Sign in using your Google (Gmail) account.</li>
                      <li>Click <strong>Get API key</strong> in the sidebar.</li>
                      <li>Select <strong>Create API key</strong>, then copy the key.</li>
                      <li>Paste this key into the <strong>Gemini API Key</strong> field on Settings or Generator.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 italic mt-2 border-t border-blue-100/50 pt-2">
                  💡 <strong>Beginner Tip:</strong> Think of this key as a free "digital pen license." No credit card is required, and usage is completely free.
                </p>
              </div>

              {/* Step 2 */}
              <div className="space-y-3 bg-emerald-50/40 p-5 rounded-2xl border border-emerald-100 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">2</span>
                    <h3 className="font-bold uppercase text-emerald-900 tracking-wide">Import Curriculum</h3>
                  </div>
                  <p className="text-[11px] text-gray-650 leading-normal">
                    Instead of copy-pasting competencies and codes manually every week, ingest your official curriculum guide to automate the loading process.
                  </p>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-emerald-200/50 space-y-1.5 text-[10.5px]">
                    <span className="font-semibold text-emerald-950 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-gray-600 space-y-1 text-[10px]">
                      <li>Go to the <Link href="/settings" className="text-emerald-600 hover:underline font-semibold" onClick={() => setIsTutorialOpen(false)}>Curriculum Settings</Link> page.</li>
                      <li>In the <strong>Extract Curriculum</strong> panel, upload your Budget of Work (BOW) guide (PDF, CSV, or TXT).</li>
                      <li>Gemini parses and extracts competencies by quarters and weeks.</li>
                      <li>Click <strong>Save to Browser</strong> to store the data locally.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 italic mt-2 border-t border-emerald-100/50 pt-2">
                  🛡️ <strong>Seasoned Tip:</strong> This database runs 100% offline in your browser. Your curriculum guide files stay on your device and are never shared.
                </p>
              </div>

              {/* Step 3 */}
              <div className="space-y-3 bg-purple-50/40 p-5 rounded-2xl border border-purple-100 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-purple-100 text-purple-800 font-bold text-xs flex items-center justify-center">3</span>
                    <h3 className="font-bold uppercase text-purple-900 tracking-wide">Draft & Print Plans</h3>
                  </div>
                  <p className="text-[11px] text-gray-650 leading-normal">
                    Generate multi-session daily lesson plans aligned with DepEd DO 3 s.2026 guidelines using the interactive generation form.
                  </p>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-purple-200/50 space-y-1.5 text-[10.5px]">
                    <span className="font-semibold text-purple-950 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-gray-600 space-y-1 text-[10px]">
                      <li>Open the <Link href="/generator" className="text-purple-600 hover:underline font-semibold" onClick={() => setIsTutorialOpen(false)}>Lesson Planner</Link> form.</li>
                      <li>Select your saved subject, week, and quarter—the correct competencies will load automatically.</li>
                      <li>Set options (Learner Context summary, cross-curricular integrations, reference matrix).</li>
                      <li>Click <strong>Draft ILAW Matrix (AI)</strong>.</li>
                      <li>Check the preview, edit if needed, and hit <strong>Print</strong> (top right).</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 italic mt-2 border-t border-purple-100/50 pt-2">
                  📄 <strong>Format Tip:</strong> Plans are perfectly formatted to fit <strong>Long Legal Landscape (8.5 x 13)</strong> paper size.
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 flex justify-end shrink-0">
              <button
                onClick={() => setIsTutorialOpen(false)}
                className="bg-[#1E7E34] hover:bg-emerald-800 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer animate-pulse"
              >
                Ok, Understood!
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
