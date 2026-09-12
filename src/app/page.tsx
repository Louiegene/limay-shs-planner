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
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-16 flex flex-col justify-between">
      {/* Institutional Top Banner */}
      <div className="bg-[#004A83] text-white border-b border-[#003762]">
        <div className="max-w-6xl mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between text-xs font-semibold gap-2">
          <div className="flex items-center gap-2.5">
            <img 
              src="/assets/lshs-logo.png" 
              alt="LSHS Logo" 
              className="h-7 w-7 object-contain bg-white rounded-full p-0.5 border border-[#BCB47C]/60 shrink-0" 
            />
            <span>Department of Education • Division of Bataan • Limay Senior High School</span>
          </div>
          <span className="bg-[#003762] px-2.5 py-0.5 rounded text-slate-200 border border-white/10 text-xs">
            Project L.I.G.H.T. v2.0
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl w-full mx-auto px-6 py-10 space-y-10 flex-1 flex flex-col justify-center">
        {/* Institutional Hero Section */}
        <header className="text-center space-y-4 max-w-3xl mx-auto flex flex-col items-center">
          <img 
            src="/assets/lshs-logo.png" 
            alt="Limay Senior High School Crest" 
            className="h-20 w-20 object-contain mb-1" 
          />
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#004A83] uppercase">
              Limay SHS Project L.I.G.H.T.
            </h1>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Lesson Innovation and Generative Hub for Teachers
            </p>
          </div>
          <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
            DepEd Order No. 003, s. 2026 compliant instructional planning and classroom assessment platform designed for Limay Senior High School educators.
          </p>
          
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setIsTutorialOpen(true)}
              className="inline-flex items-center gap-2 bg-[#004A83] hover:bg-[#003762] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
              </svg>
              <span>View User Guide & Instructions</span>
            </button>
            <a 
              href="https://www.deped.gov.ph/strengthened-shs-program/?_gl=1*wi468w*_ga*MTQ3MzU0NDI2My4xNzgzMjYzNDI1*_ga_W56M66QXKT*czE3ODMyNjM0MjQkbzEkZzAkdDE3ODMyNjM0MjQkajYwJGwwJGgw#/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg border border-slate-200 shadow-sm transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 text-slate-500" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              <span>Strengthened SHS Program</span>
            </a>
            <a 
              href="https://aistudio.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg border border-slate-200 shadow-sm transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 text-slate-500" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              <span>Google AI Studio Portal</span>
            </a>
          </div>
        </header>

        {/* Global Gemini API Key Setup Card */}
        <div className="max-w-4xl mx-auto w-full bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Google Gemini AI Engine Status
              </h3>
              {hasKey ? (
                <span className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200 inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  Active
                </span>
              ) : (
                <span className="bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                  API Key Required
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your Google Gemini API Key powers lesson matrix drafting, curriculum ingestion, and assessment generation. Stored locally in your browser.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            <button
              onClick={() => setShowApiKeyModal(true)}
              className="bg-[#004A83] hover:bg-[#003762] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              Configure Gemini Key
            </button>
            {hasKey && (
              <button
                onClick={() => {
                  if (confirm('Remove Saved API Key: Are you sure you want to clear your stored Gemini API key from this device?')) {
                    localStorage.removeItem('gemini_api_key');
                    setGlobalKey('');
                    setHasKey(false);
                  }
                }}
                className="bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-semibold px-3 py-2 rounded-lg border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
                title="Remove stored Gemini API key"
              >
                Clear Key
              </button>
            )}
          </div>
        </div>

        {/* Core Instructional Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto w-full">
          {/* Module 1: Lesson Generator */}
          <Link
            href="/generator"
            className="group p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-[#004A83] hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 text-[#004A83] flex items-center justify-center mb-4 group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-slate-900">Draft Lesson Plan</h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                Generate DO 3 s.2026 daily lesson plan matrixes (ILAW) with automatic curriculum alignment, COT indicators, and differentiated instructions.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#004A83] group-hover:text-[#003762]">
              <span>Launch Module</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </Link>

          {/* Module 2: Settings & BOW */}
          <Link
            href="/settings"
            className="group p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-[#004A83] hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 text-[#004A83] flex items-center justify-center mb-4 group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-slate-900">Curriculum Settings</h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                Ingest and extract Budget of Work (BOW) guides, manage institutional signatories, and configure Google Gemini AI models.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#004A83] group-hover:text-[#003762]">
              <span>Launch Module</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </Link>

          {/* Module 3: Presentation Studio */}
          <Link
            href="/presentation"
            className="group p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-[#004A83] hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 text-[#004A83] flex items-center justify-center mb-4 group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125Z" />
                </svg>
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold text-slate-900">Presentation Studio</h2>
                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  Preview
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                Convert approved lesson plans into classroom presentation slides with pedagogical timings, discussion prompts, and visual layouts.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#004A83] group-hover:text-[#003762]">
              <span>Launch Module</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </Link>

          {/* Module 4: Activity Sheets */}
          <Link
            href="/activity-sheets"
            className="group p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-[#004A83] hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 text-[#004A83] flex items-center justify-center mb-4 group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold text-slate-900">Activity Worksheet Studio</h2>
                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  Preview
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                Generate differentiated student activity sheets, problem sets, and formative exercises directly aligned with your lesson objectives.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#004A83] group-hover:text-[#003762]">
              <span>Launch Module</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </Link>

          {/* Module 5: Quiz & Exam Maker */}
          <Link
            href="/quiz-maker"
            className="group p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-[#004A83] hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 text-[#004A83] flex items-center justify-center mb-4 group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
                </svg>
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold text-slate-900">Quiz & Exam Maker</h2>
                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  Preview
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                Author summative assessments and periodic examinations with automated Table of Specifications (TOS) calculations and Bloom's taxonomy.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#004A83] group-hover:text-[#003762]">
              <span>Launch Module</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </Link>

          {/* Module 6: Least & Most Mastered */}
          <Link
            href="/mastery-tracker"
            className="group p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-[#004A83] hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div>
              <div className="h-11 w-11 rounded-lg bg-blue-50 text-[#004A83] flex items-center justify-center mb-4 group-hover:bg-[#004A83] group-hover:text-white transition-colors shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m-9-6h9.75M9.75 9l3 3m0 0 3-3m-3 3V6" />
                </svg>
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold text-slate-900">Least & Most Mastered</h2>
                <span className="bg-blue-50 text-[#004A83] border border-blue-200 text-xs font-semibold px-2 py-0.5 rounded-full">
                  Analytics
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">
                Track Mean Percentage Score (MPS), analyze competency mastery distributions, and synthesize DepEd-compliant remediation action plans.
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#004A83] group-hover:text-[#003762]">
              <span>Launch Module</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </Link>
        </div>

        {/* Saved Files & Retrieval Hub */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h2 className="text-xl font-semibold text-slate-900">Teacher's Retrieval Hub</h2>
            <p className="text-sm text-slate-600 mt-0.5">Quickly retrieve and manage all local lesson plans, exams, and curriculum guides saved in your browser.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Column 1: Saved Lesson Plans */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#004A83]" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                  </svg>
                  <span>Lesson Plans</span>
                </div>
                <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                  {savedPlans.length}
                </span>
              </div>
              {savedPlans.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  <p className="text-xs font-semibold text-slate-700">No Lesson Plans Saved Yet</p>
                  <p className="text-xs text-slate-500 mt-1">Click 'Draft Lesson Plan' to generate a DO 3 s.2026 matrix.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedPlans.map(plan => (
                    <div key={plan.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between text-xs hover:bg-slate-100/70 transition-colors">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-slate-900 block truncate">{plan.lesson_title}</span>
                        <span className="text-xs text-slate-500 block truncate">{plan.subject_name} • {new Date(plan.created_at).toLocaleDateString()}</span>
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
                          className="bg-white hover:bg-slate-100 text-[#004A83] p-1.5 rounded-md border border-slate-200 transition-colors flex items-center justify-center w-7 h-7"
                          title="Open in Lesson Generator"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          onClick={() => handleDeletePlan(plan.id)}
                          className="bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 p-1.5 rounded-md border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer flex items-center justify-center w-7 h-7"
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

            {/* Column 2: Saved Exams */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#004A83]" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                  </svg>
                  <span>Saved Exams</span>
                </div>
                <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                  {savedExams.length}
                </span>
              </div>
              {savedExams.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  <p className="text-xs font-semibold text-slate-700">No Summative Exams Generated Yet</p>
                  <p className="text-xs text-slate-500 mt-1">Author periodic exams in the Quiz & Exam Maker.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedExams.map(ex => (
                    <div key={ex.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between text-xs hover:bg-slate-100/70 transition-colors">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-slate-900 block truncate">{ex.title}</span>
                        <span className="text-xs text-slate-500 block truncate">{ex.subject} • {ex.items} items</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link 
                          href="/quiz-maker" 
                          className="bg-white hover:bg-slate-100 text-[#004A83] p-1.5 rounded-md border border-slate-200 transition-colors flex items-center justify-center w-7 h-7"
                          title="Open Quiz & Exam Maker"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          onClick={() => handleDeleteExam(ex.id)}
                          className="bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 p-1.5 rounded-md border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer flex items-center justify-center w-7 h-7"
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

            {/* Column 3: Ingested Curriculums */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#004A83]" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                  <span>Curriculum Guides</span>
                </div>
                <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                  {savedCurriculums.length}
                </span>
              </div>
              {savedCurriculums.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  <p className="text-xs font-semibold text-slate-700">No Curriculum Guides Uploaded</p>
                  <p className="text-xs text-slate-500 mt-1">Upload a Budget of Work guide in Curriculum Settings.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedCurriculums.map((curr, idx) => {
                    const identifier = curr.id || curr.learningArea;
                    return (
                      <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between text-xs hover:bg-slate-100/70 transition-colors">
                        <div className="space-y-0.5 truncate mr-2">
                          <span className="font-semibold text-slate-900 block truncate">{curr.learningArea || curr.subject_name || 'Curriculum Guide'}</span>
                          <span className="text-xs text-slate-500 block truncate">Budget of Work Map</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Link 
                            href="/settings" 
                            className="bg-white hover:bg-slate-100 text-[#004A83] p-1.5 rounded-md border border-slate-200 transition-colors flex items-center justify-center w-7 h-7"
                            title="Open Curriculum Settings"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                            </svg>
                          </Link>
                          <button
                            onClick={() => handleDeleteCurriculum(identifier)}
                            className="bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 p-1.5 rounded-md border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer flex items-center justify-center w-7 h-7"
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

            {/* Column 4: Saved Mastery Reports */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#004A83]" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m-9-6h9.75M9.75 9l3 3m0 0 3-3m-3 3V6" />
                  </svg>
                  <span>Mastery Reports</span>
                </div>
                <span className="bg-slate-100 text-slate-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                  {savedMasteryReports.length}
                </span>
              </div>
              {savedMasteryReports.length === 0 ? (
                <div className="text-center py-6 px-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  <p className="text-xs font-semibold text-slate-700">No Mastery Reports Saved Yet</p>
                  <p className="text-xs text-slate-500 mt-1">Compute MPS in the Least & Most Mastered tracker.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedMasteryReports.map((rep) => (
                    <div key={rep.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between text-xs hover:bg-slate-100/70 transition-colors">
                      <div className="space-y-0.5 truncate mr-2">
                        <span className="font-semibold text-slate-900 block truncate">{rep.subject}</span>
                        <span className="text-xs text-slate-500 block truncate">
                          MPS: <strong className="text-slate-800 font-semibold">{rep.overallMPS?.toFixed(1)}%</strong> • {rep.term}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link 
                          href="/mastery-tracker" 
                          className="bg-white hover:bg-slate-100 text-[#004A83] p-1.5 rounded-md border border-slate-200 transition-colors flex items-center justify-center w-7 h-7"
                          title="Open Least & Most Mastered"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                          </svg>
                        </Link>
                        <button
                          onClick={() => handleDeleteMasteryReport(rep.id)}
                          className="bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 p-1.5 rounded-md border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer flex items-center justify-center w-7 h-7"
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
        </div>
      </div>

      {/* Institutional Footer */}
      <footer className="text-center text-xs text-slate-500 space-y-1 py-8 border-t border-slate-200 bg-white">
        <div>Department of Education • Division of Bataan • Limay Senior High School</div>
        <div>Project L.I.G.H.T. (Lesson Innovation and Generative Hub for Teachers) • Fully Client-Side Storage</div>
        <div className="font-semibold text-slate-700">Developed by Louiegene T. Donato, ICT Coordinator</div>
      </footer>

      {isTutorialOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-5xl w-full p-6 md:p-8 overflow-y-auto max-h-[90vh] flex flex-col border border-slate-200">
            <div className="border-b border-slate-200 pb-4 text-center">
              <h2 className="text-2xl font-semibold uppercase tracking-wide text-[#004A83]">
                ILAW Planner Setup & Complete User Guide
              </h2>
              <p className="text-xs text-slate-500 mt-1">Get your digital assistant ready and draft official lesson plans and classroom assets in four simple steps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-6 overflow-y-auto flex-1">
              {/* Step 1 */}
              <div className="space-y-3 bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-blue-100 text-[#004A83] font-semibold text-xs flex items-center justify-center shrink-0">1</span>
                    <h3 className="font-semibold uppercase text-slate-900 tracking-wide text-xs">Set Up Gemini AI</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-normal">
                    This planner uses Google Gemini AI to draft content. To allow Gemini to write for you, you need a free <strong>API Key</strong> (a secure access code) from Google.
                  </p>
                  <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-slate-600 space-y-1 text-xs">
                      <li>Open <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#004A83] hover:underline font-semibold">Google AI Studio</a>.</li>
                      <li>Sign in using your Google (Gmail) account.</li>
                      <li>Click <strong>Get API key</strong> in the sidebar.</li>
                      <li>Select <strong>Create API key</strong>, then copy the key.</li>
                      <li>Click <strong>Configure Gemini Key</strong> and save it.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-xs text-slate-500 italic mt-2 border-t border-slate-200 pt-2">
                  <strong>Beginner Tip:</strong> Think of this key as a free digital pen license. No credit card is required, and usage is completely free.
                </p>
              </div>

              {/* Step 2 */}
              <div className="space-y-3 bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-blue-100 text-[#004A83] font-semibold text-xs flex items-center justify-center shrink-0">2</span>
                    <h3 className="font-semibold uppercase text-slate-900 tracking-wide text-xs">Import Curriculum</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-normal">
                    Instead of copy-pasting competencies manually every week, ingest your official curriculum guide to automate the loading process.
                  </p>
                  <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-slate-600 space-y-1 text-xs">
                      <li>Go to the <Link href="/settings" className="text-[#004A83] hover:underline font-semibold" onClick={() => setIsTutorialOpen(false)}>Curriculum Settings</Link> page.</li>
                      <li>In the <strong>Extract Curriculum</strong> panel, upload your Budget of Work (BOW) guide.</li>
                      <li>Gemini parses and extracts competencies by quarters and weeks.</li>
                      <li>Click <strong>Save to Browser</strong> to store the data locally.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-xs text-slate-500 italic mt-2 border-t border-slate-200 pt-2">
                  <strong>Offline Security:</strong> This database runs 100% offline in your browser. Your curriculum files stay on your device and are never shared.
                </p>
              </div>

              {/* Step 3 */}
              <div className="space-y-3 bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-blue-100 text-[#004A83] font-semibold text-xs flex items-center justify-center shrink-0">3</span>
                    <h3 className="font-semibold uppercase text-slate-900 tracking-wide text-xs">Draft ILAW Plans</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-normal">
                    Generate daily lesson plans aligned with DepEd DO 3 s.2026 guidelines using the interactive generation form.
                  </p>
                  <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-slate-600 space-y-1 text-xs">
                      <li>Open the <Link href="/generator" className="text-[#004A83] hover:underline font-semibold" onClick={() => setIsTutorialOpen(false)}>Lesson Planner</Link> form.</li>
                      <li>Select your saved subject, week, and quarter—competencies load automatically.</li>
                      <li>Set learner context, cross-curricular links, and references.</li>
                      <li>Click <strong>Draft ILAW Matrix</strong>, review live, and print or export.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-xs text-slate-500 italic mt-2 border-t border-slate-200 pt-2">
                  <strong>Paper Standard:</strong> Daily lesson plans are formatted for <strong>Long Legal Landscape (8.5 x 13)</strong> paper size for official submission.
                </p>
              </div>

              {/* Step 4 */}
              <div className="space-y-3 bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-blue-100 text-[#004A83] font-semibold text-xs flex items-center justify-center shrink-0">4</span>
                    <h3 className="font-semibold uppercase text-slate-900 tracking-wide text-xs">Classroom Assets</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-normal">
                    Generate PowerPoint slides, activity worksheets, and summative quizzes/exams with TOS, using the plans you already created.
                  </p>
                  <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                    <span className="font-semibold text-slate-900 block">Quick Steps:</span>
                    <ol className="list-decimal pl-4 text-slate-600 space-y-1 text-xs">
                      <li>From the dashboard, choose Presentation, Activity Sheets, or Quiz Maker.</li>
                      <li>Select your active lesson draft from the dropdown.</li>
                      <li>For quizzes, specify question counts and cognitive distribution.</li>
                      <li>Preview live rendering, then print or download instantly.</li>
                    </ol>
                  </div>
                </div>
                <p className="text-xs text-slate-500 italic mt-2 border-t border-slate-200 pt-2">
                  <strong>Efficiency Tip:</strong> Reuse your drafted lesson plan data to generate all classroom assets in seconds without typing anything twice!
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex justify-end shrink-0">
              <button
                onClick={() => setIsTutorialOpen(false)}
                className="bg-[#004A83] hover:bg-[#003762] text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Dismiss User Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global API Key Onboarding Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 max-w-md w-full shadow-xl border border-slate-200 flex flex-col items-center text-center space-y-4 relative">
            {/* Close button (only visible if a key is already saved) */}
            {hasKey && (
              <button
                type="button"
                onClick={() => setShowApiKeyModal(false)}
                className="absolute right-4 top-4 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                title="Dismiss Dialog"
                aria-label="Dismiss Dialog"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}

            <div className="bg-blue-50 p-3.5 rounded-full text-[#004A83]">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25z" />
              </svg>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold text-slate-900 uppercase tracking-wide">
                Configure Gemini API Key
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Welcome to Limay SHS ILAW Teacher Co-Pilot. Please provide your Google Gemini API Key to unlock all lesson planning, presentation slides, student sheets, and exam makers.
              </p>
              <p className="text-xs text-slate-500">
                Your key is saved 100% locally in your browser storage and is never sent to external servers.
              </p>
            </div>

            <div className="w-full space-y-3 pt-2">
              <input
                type="password"
                placeholder="Paste Gemini API Key..."
                value={globalKey}
                onChange={(e) => handleSaveGlobalKey(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-lg text-xs font-mono bg-slate-50 focus:ring-2 focus:ring-[#004A83] focus:border-transparent outline-none"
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
                className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors text-xs flex items-center justify-center gap-1.5 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Save Gemini API Key</span>
              </button>
              <div className="text-xs text-slate-600 font-semibold">
                Don't have a key?{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#004A83] hover:underline font-semibold"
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
