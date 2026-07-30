'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [savedPlans, setSavedPlans] = useState<any[]>([]);
  const [savedExams, setSavedExams] = useState<any[]>([]);
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);
  const [savedMasteryReports, setSavedMasteryReports] = useState<any[]>([]);
  const [globalKey, setGlobalKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem('gemini_api_key') || '';
    setGlobalKey(key);
    setHasKey(!!key);
    if (!key) {
      setShowApiKeyModal(true);
    }
  }, []);

  const handleSaveGlobalKey = (val: string) => {
    setGlobalKey(val);
    if (val.trim()) {
      localStorage.setItem('gemini_api_key', val.trim());
      setHasKey(true);
    } else {
      localStorage.removeItem('gemini_api_key');
      setHasKey(false);
    }
  };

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

  const handleDeleteMasteryReport = (id: string) => {
    const updated = savedMasteryReports.filter(m => m.id !== id);
    setSavedMasteryReports(updated);
    localStorage.setItem('mastery_reports', JSON.stringify(updated));
  };

  const handleDeletePlan = (id: string) => {
    const updated = savedPlans.filter(p => p.id !== id);
    setSavedPlans(updated);
    localStorage.setItem('drafted_lesson_plans', JSON.stringify(updated));
  };

  const handleDeleteExam = (id: string) => {
    const updated = savedExams.filter(e => e.id !== id);
    setSavedExams(updated);
    localStorage.setItem('generated_exams', JSON.stringify(updated));
  };

  const handleDeleteCurriculum = (idOrLearningArea: string) => {
    const updated = savedCurriculums.filter(c => (c.id || c.learningArea) !== idOrLearningArea);
    setSavedCurriculums(updated);
    localStorage.setItem('extracted_curriculums', JSON.stringify(updated));
  };

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16 flex flex-col justify-between">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#004A83] via-[#003762] to-[#BCB47C] text-white shadow-md">
        <div className="max-w-6xl mx-auto px-8 py-3 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-3">
            <img src="/assets/lshs-logo.png" alt="LSHS Logo" className="h-8 w-8 object-contain bg-white rounded-full p-0.5 border border-[#BCB47C]/50 shadow-sm" />
            <span className="ml-1">Department of Education • Division of Bataan • Limay SHS</span>
          </div>
          <span className="bg-[#004A83]/30 px-2 py-0.5 rounded border border-white/10">Project L.I.G.H.T. v2.0</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl w-full mx-auto px-6 py-12 space-y-12 flex-1 flex flex-col justify-center">
        {/* Welcome Section */}
        <header className="text-center space-y-4 max-w-3xl mx-auto flex flex-col items-center">
          <img src="/assets/lshs-logo.png" alt="LSHS Logo" className="h-24 w-24 object-contain mb-2 animate-fadeIn" />
          <h1 className="text-4xl font-extrabold tracking-tight text-[#004A83] uppercase drop-shadow-sm sm:text-5xl">
            Limay SHS Project L.I.G.H.T.
          </h1>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest -mt-1">
            Lesson Innovation and Generative Hub for Teachers
          </p>
          <h2 className="text-sm font-semibold text-gray-700 max-w-md mx-auto leading-relaxed">
            An Automated Workflow Co-Pilot for Limay SHS Educators
          </h2>
          <div className="py-2">
            <span className="text-xs font-bold italic text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full shadow-sm">
              Less time prepping, more time teaching.
            </span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <button
              onClick={() => setIsTutorialOpen(true)}
              className="bg-white text-[#004A83] border border-blue-200 hover:bg-blue-50 px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-md flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              Get Started Guide
            </button>
            
            {/* Quick Links Section under the Guide */}
            <div className="flex flex-wrap justify-center gap-3 mt-1.5">
              <a 
                href="https://www.deped.gov.ph/strengthened-shs-program/?_gl=1*wi468w*_ga*MTQ3MzU0NDI2My4xNzgzMjYzNDI1*_ga_W56M66QXKT*czE3ODMyNjM0MjQkbzEkZzAkdDE3ODMyNjM0MjQkajYwJGwwJGgw#/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
              >
                Strengthened SHS Program
              </a>
              <a 
                href="https://aistudio.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
              >
                Google AI Studio Portal
              </a>
            </div>
          </div>
          <div className="w-24 h-1.5 bg-[#004A83] mx-auto rounded-full mt-4"></div>
        </header>

        {/* Localized Greeting Banner */}
        <div className="text-center max-w-3xl mx-auto w-full space-y-2 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm animate-fadeIn">
          <p className="text-base sm:text-lg md:text-2xl font-extrabold text-[#004A83] tracking-wide">
            Good day, Teacher! Welcome back to Project L.I.G.H.T.
          </p>
          <p className="text-[11px] sm:text-xs md:text-sm text-gray-500 font-semibold leading-relaxed max-w-xl mx-auto">
            What are we shifting off your plate today? Let's get you back to doing what you love.
          </p>
        </div>

        {/* Global API Key Setup Card */}
        <div className="max-w-2xl mx-auto w-full bg-white border border-[#004A83]/20 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-left flex-1">
            <h3 className="text-sm font-bold text-[#004A83] flex items-center gap-1.5">
              <span>Global Gemini API Key Setup</span>
              {hasKey ? (
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-300">Active</span>
              ) : (
                <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-300 animate-pulse">Required</span>
              )}
            </h3>
            <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
              Your Google Gemini API Key is configured and shared across all generators. You can view or change it here anytime.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => setShowApiKeyModal(true)}
              className="bg-[#004A83] hover:bg-[#003762] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all cursor-pointer active:scale-95 flex items-center justify-center min-h-[34px]"
            >
              Configure / Change Key
            </button>
            {hasKey && (
              <button
                onClick={() => {
                  localStorage.removeItem('gemini_api_key');
                  setGlobalKey('');
                  setHasKey(false);
                }}
                className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-3 py-2 rounded-xl border border-red-200 transition-colors flex items-center justify-center min-h-[34px]"
                title="Clear global key"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Action Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-[1200px] mx-auto w-full pt-4">
          <Link
            href="/generator"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-emerald-300 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:bg-[#004A83] group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Draft Lesson Plan</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Co-piloting your next lesson. Input your subject, and L.I.G.H.T. will handle the alignment and layout structure.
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
              Mapping your curriculum targets to give you back your weekends. Ingest and extract Budget of Work (BOW) guides.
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
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-gray-800">Create Presentation</h2>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">Preview</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Draft structured slide decks and presentation guides from your lessons to minimize preparation stress. <span className="text-amber-700/80 font-medium italic block mt-1">(Under development; may generate inaccurate output)</span>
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
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-gray-800">Create Activity Sheets</h2>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">Preview</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Co-piloting student activities. Focus on interaction while L.I.G.H.T. structures activity sheets and tasks. <span className="text-amber-700/80 font-medium italic block mt-1">(Under development; may generate inaccurate output)</span>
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
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-gray-800">Quiz & Exam Maker</h2>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">Preview</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Creating assessments tailored for your students. Draft tests, exams, and matching TOS tables. <span className="text-amber-700/80 font-medium italic block mt-1">(Under development; may generate inaccurate output)</span>
            </p>
          </Link>

          <Link
            href="/mastery-tracker"
            className="group p-8 bg-white rounded-2xl shadow-sm border border-gray-200/80 hover:border-emerald-400 hover:shadow-xl transition-all hover:-translate-y-1 text-left space-y-4"
          >
            <div className="h-12 w-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m-9-6h9.75M9.75 9l3 3m0 0 3-3m-3 3V6" />
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-gray-800">Least & Most Mastered</h2>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">New Feature</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Track student MPS, identify least & most mastered competencies, and generate DepEd-aligned intervention action plans.
            </p>
          </Link>
        </div>

        {/* Saved Files & Retrieval Hub */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 uppercase tracking-wide">Teacher's Retrieval Hub</h2>
              <p className="text-xs text-gray-500 font-medium">Quickly retrieve and manage all local lesson plans, exams, and curriculum guides saved in your browser.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Column 1: Saved Lesson Plans */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 border-b border-emerald-50 pb-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                </svg>
                <h3 className="text-xs font-bold uppercase tracking-wider">Lesson Plans ({savedPlans.length})</h3>
              </div>
              {savedPlans.length === 0 ? (
                <p className="text-[11px] text-gray-400 italic">No lesson plans generated yet.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedPlans.map(plan => (
                    <div key={plan.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-[11px]">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-gray-800 block truncate">{plan.lesson_title}</span>
                        <span className="text-[10px] text-gray-500 font-medium">{plan.subject_name} • {new Date(plan.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex gap-1 shrink-0">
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
                          className="bg-white hover:bg-slate-100 text-slate-700 font-bold p-1 rounded border border-slate-200 transition-colors flex items-center justify-center w-6 h-6"
                          title="Open Generator"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          onClick={() => handleDeletePlan(plan.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-650 p-1 rounded border border-red-200 transition-colors cursor-pointer flex items-center justify-center w-6 h-6"
                          title="Delete Plan"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Column 2: Saved Exams */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-rose-800 border-b border-rose-50 pb-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                </svg>
                <h3 className="text-xs font-bold uppercase tracking-wider">Saved Exams ({savedExams.length})</h3>
              </div>
              {savedExams.length === 0 ? (
                <p className="text-[11px] text-gray-400 italic">No exams generated yet.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedExams.map(ex => (
                    <div key={ex.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-[11px]">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-gray-800 block truncate">{ex.title}</span>
                        <span className="text-[10px] text-gray-500 font-medium">{ex.subject} • {ex.items} items</span>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Link 
                          href="/quiz-maker" 
                          className="bg-white hover:bg-slate-100 text-slate-700 font-bold p-1 rounded border border-slate-200 transition-colors flex items-center justify-center w-6 h-6"
                          title="Open Quiz Maker"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          onClick={() => handleDeleteExam(ex.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-650 p-1 rounded border border-red-200 transition-colors cursor-pointer flex items-center justify-center w-6 h-6"
                          title="Delete Exam"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Column 3: Ingested Curriculums */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-blue-800 border-b border-blue-50 pb-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
                <h3 className="text-xs font-bold uppercase tracking-wider">Curriculum Guides ({savedCurriculums.length})</h3>
              </div>
              {savedCurriculums.length === 0 ? (
                <p className="text-[11px] text-gray-400 italic">No curriculum guides uploaded.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedCurriculums.map((curr, idx) => {
                    const identifier = curr.id || curr.learningArea;
                    return (
                      <div key={idx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-[11px]">
                        <div className="space-y-0.5 truncate mr-2">
                          <span className="font-semibold text-gray-800 block truncate">{curr.learningArea || curr.subject_name || 'Curriculum Guide'}</span>
                          <span className="text-[10px] text-gray-500 font-medium">BOW Guide</span>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Link 
                            href="/settings" 
                            className="bg-white hover:bg-slate-100 text-slate-700 font-bold p-1 rounded border border-slate-200 transition-colors flex items-center justify-center w-6 h-6"
                            title="View settings"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                            </svg>
                          </Link>
                          <button
                            onClick={() => handleDeleteCurriculum(identifier)}
                            className="bg-red-50 hover:bg-red-100 text-red-650 p-1 rounded border border-red-200 transition-colors cursor-pointer flex items-center justify-center w-6 h-6"
                            title="Delete curriculum"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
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

            {/* Column 4: Saved Mastery Reports */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 border-b border-emerald-100 pb-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m-9-6h9.75M9.75 9l3 3m0 0 3-3m-3 3V6" />
                </svg>
                <h3 className="text-xs font-bold uppercase tracking-wider">Mastery Reports ({savedMasteryReports.length})</h3>
              </div>
              {savedMasteryReports.length === 0 ? (
                <p className="text-[11px] text-gray-400 italic">No mastery reports saved yet.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedMasteryReports.map((rep) => (
                    <div key={rep.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 flex items-center justify-between text-[11px]">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-gray-800 block truncate">{rep.subject}</span>
                        <span className="text-[10px] text-gray-500 font-medium">MPS: <strong className="text-emerald-700">{rep.overallMPS?.toFixed(1)}%</strong> • {rep.term}</span>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Link 
                          href="/mastery-tracker" 
                          className="bg-white hover:bg-slate-100 text-slate-700 font-bold p-1 rounded border border-slate-200 transition-colors flex items-center justify-center w-6 h-6"
                          title="Open Mastery Tracker"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          onClick={() => handleDeleteMasteryReport(rep.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-650 p-1 rounded border border-red-200 transition-colors cursor-pointer flex items-center justify-center w-6 h-6"
                          title="Delete Report"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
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
        </div>
      </div>

      {/* Footer Info */}
      <footer className="text-center text-xs text-gray-400 space-y-1 py-8 border-t border-slate-200/80 bg-white">
        <div>Powered by Google Gemini AI. Fully client-side storage.</div>
        <div className="font-semibold text-gray-500">Developed by Louiegene T. Donato, ICT Coordinator</div>
      </footer>

      {isTutorialOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full p-8 overflow-y-auto max-h-[95vh] flex flex-col">
            <div className="border-b border-gray-100 pb-4 text-center">
              <h2 className="text-2xl font-extrabold uppercase tracking-wide text-[#004A83]">
                ILAW Planner Setup & Complete User Guide
              </h2>
              <p className="text-xs text-gray-500 mt-1">Get your digital assistant ready and draft official lesson plans and classroom assets in four simple steps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-6 overflow-y-auto flex-1">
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
                      <li>Click **Configure / Change Key** on the dashboard and paste this key.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 italic mt-2 border-t border-blue-100/50 pt-2">
                  <strong>Beginner Tip:</strong> Think of this key as a free "digital pen license." No credit card is required, and usage is completely free.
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
                  <strong>Seasoned Tip:</strong> This database runs 100% offline in your browser. Your curriculum guide files stay on your device and are never shared.
                </p>
              </div>

              {/* Step 3 */}
              <div className="space-y-3 bg-purple-50/40 p-5 rounded-2xl border border-purple-100 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-purple-100 text-purple-800 font-bold text-xs flex items-center justify-center">3</span>
                    <h3 className="font-bold uppercase text-purple-900 tracking-wide">Draft ILAW Lesson Plans</h3>
                  </div>
                  <p className="text-[11px] text-gray-650 leading-normal">
                    Generate daily lesson plans aligned with DepEd DO 3 s.2026 guidelines using the interactive generation form.
                  </p>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-purple-200/50 space-y-1.5 text-[10.5px]">
                    <span className="font-semibold text-purple-955 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-gray-600 space-y-1 text-[10px]">
                      <li>Open the <Link href="/generator" className="text-purple-600 hover:underline font-semibold" onClick={() => setIsTutorialOpen(false)}>Lesson Planner</Link> form.</li>
                      <li>Select your saved subject, week, and quarter—the correct competencies will load automatically.</li>
                      <li>Choose options (Learner Context context cohort options, cross-curricular integrations, reference matrix).</li>
                      <li>Click <strong>Draft ILAW Matrix (AI)</strong>. Check the preview modal, edit if needed, and hit <strong>Print</strong>.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 italic mt-2 border-t border-purple-100/50 pt-2">
                  <strong>Format Tip:</strong> Daily lesson plans are perfectly formatted to fit <strong>Long Legal Landscape (8.5 x 13)</strong> paper size for official submission.
                </p>
              </div>

              {/* Step 4 */}
              <div className="space-y-3 bg-rose-50/40 p-5 rounded-2xl border border-rose-100 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-rose-100 text-rose-800 font-bold text-xs flex items-center justify-center">4</span>
                    <h3 className="font-bold uppercase text-rose-900 tracking-wide">Classroom Assets</h3>
                  </div>
                  <p className="text-[11px] text-gray-650 leading-normal">
                    Generate PowerPoint slides, activity worksheets, and summative quizzes/exams with TOS, using the plans you already created.
                  </p>
                  <div className="bg-white/80 p-2.5 rounded-lg border border-rose-200/50 space-y-1.5 text-[10.5px]">
                    <span className="font-semibold text-rose-955 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-gray-600 space-y-1 text-[10px]">
                      <li>From the dashboard, choose **Create Presentation**, **Create Activity Sheets**, or **Quiz & Exam Maker**.</li>
                      <li>Select your active lesson draft from the dropdown.</li>
                      <li>For quizzes, specify number of questions and cognitive levels.</li>
                      <li>Click **Generate Preview** to view the live rendering, then print or download instantly.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 italic mt-2 border-t border-rose-100/50 pt-2">
                  <strong>Efficiency Tip:</strong> Reuse your drafted lesson plan data to generate all classroom assets in seconds without typing anything twice!
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4 flex justify-end shrink-0">
              <button
                onClick={() => setIsTutorialOpen(false)}
                className="bg-[#004A83] hover:bg-emerald-600 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer animate-pulse"
              >
                Ok, Understood!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global API Key Onboarding Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-slate-100 flex flex-col items-center text-center space-y-6 relative">
            {/* Close button (only visible if a key is already saved) */}
            {hasKey && (
              <button
                type="button"
                onClick={() => setShowApiKeyModal(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}

            <div className="bg-blue-50 p-4 rounded-full shadow-inner text-[#004A83]">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-12 h-12">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25z" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-gray-800 uppercase tracking-wide">Enter Gemini API Key</h2>
              <p className="text-xs text-gray-500 font-medium leading-relaxed">
                Welcome to Limay SHS ILAW Teacher Co-Pilot. Please provide your Google Gemini API Key to unlock all lesson planning, presentation slides, student sheets, and exam makers.
              </p>
              <p className="text-[10px] text-gray-400">
                Your key is saved 100% locally in your browser storage and is never sent to external servers.
              </p>
            </div>

            <div className="w-full space-y-4">
              <input
                type="password"
                placeholder="Paste Gemini API Key..."
                value={globalKey}
                onChange={(e) => handleSaveGlobalKey(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl text-xs font-mono bg-slate-50 focus:ring-2 focus:ring-[#004A83] focus:border-transparent outline-none shadow-inner"
              />
              <button
                type="button"
                onClick={() => {
                  if (globalKey.trim()) {
                    localStorage.setItem('gemini_api_key', globalKey.trim());
                    setHasKey(true);
                    setShowApiKeyModal(false);
                  }
                }}
                disabled={!globalKey.trim()}
                className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors active:scale-95 text-xs flex items-center justify-center gap-1.5 disabled:bg-slate-300 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Unlock Platform</span>
              </button>
              <div className="text-[10.5px] text-gray-500 font-semibold">
                Don't have a key?{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-805 hover:underline font-bold text-[#004A83]"
                >
                  Get a free key from Google AI Studio
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
