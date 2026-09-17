'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { renderToString } from 'react-dom/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { safeParseJson } from '@/lib/utils';
import { getModelFallbackList } from '@/lib/gemini';
import {
  CompetencyMasteryReport,
  CompetencyMasteryItem,
  TOSGridRow,
  ItemAnalysisEntry,
  SelectedSignatory
} from '@/types';
import { MasteryReportPDF } from '@/components/document/MasteryReportPDF';
import { DepEdItemAnalysisPDF } from '@/components/document/DepEdItemAnalysisPDF';
import { MasteryCharts } from '@/components/analytics/MasteryCharts';
import { TOSUploadModal } from '@/components/forms/TOSUploadModal';
import { TOSInteractiveGrid } from '@/components/forms/TOSInteractiveGrid';
import { DepEdItemAnalysisTable } from '@/components/forms/DepEdItemAnalysisTable';
import {
  buildItemAnalysisFromTOS,
  calculateCompetencyMasteryFromItemAnalysis,
  recalculateItemAnalysisEntry
} from '@/lib/assessment';

export default function MasteryTrackerPage() {
  const [savedReports, setSavedReports] = useState<CompetencyMasteryReport[]>([]);
  const [activeReport, setActiveReport] = useState<CompetencyMasteryReport | null>(null);

  // Form inputs (guided placeholders, zero sample data)
  const [subject, setSubject] = useState('');
  const [gradeLevelSection, setGradeLevelSection] = useState('');
  const [trackPathway, setTrackPathway] = useState('');
  const [term, setTerm] = useState('Term 1');
  const [examName, setExamName] = useState('');
  const [schoolYear, setSchoolYear] = useState('2025-2026');
  const [teacherName, setTeacherName] = useState('');
  const [totalStudents, setTotalStudents] = useState<number>(40);
  const [tosFileName, setTosFileName] = useState<string>('');

  // Tab View Control: 'tos_grid' | 'item_analysis' | 'mastery_action_plan'
  const [activeViewTab, setActiveViewTab] = useState<'tos_grid' | 'item_analysis' | 'mastery_action_plan'>('tos_grid');

  // Modal State
  const [isTOSModalOpen, setIsTOSModalOpen] = useState(false);

  // Dynamic Signatories state
  const [signatories, setSignatories] = useState<SelectedSignatory[]>([
    { role: 'Prepared by', name: '', title: 'Subject Teacher' },
    { role: 'Checked & Reviewed by', name: '', title: 'Master Teacher / Dept Head' },
    { role: 'Approved by', name: '', title: 'School Principal' }
  ]);

  const handleAddSignatory = () => {
    setSignatories([...signatories, { role: 'Reviewed by', name: '', title: 'Coordinator' }]);
  };

  const handleRemoveSignatory = (idx: number) => {
    setSignatories(signatories.filter((_, i) => i !== idx));
  };

  const handleUpdateSignatory = (idx: number, field: keyof SelectedSignatory, val: string) => {
    setSignatories(
      signatories.map((sig, i) => (i === idx ? { ...sig, [field]: val } : sig))
    );
  };

  // 1. TOS Grid State (Clean placeholders, no hardcoded sample data)
  const [tosGridRows, setTosGridRows] = useState<TOSGridRow[]>([]);

  // 2. DepEd Item Analysis State (Clean placeholders)
  const [itemAnalysisEntries, setItemAnalysisEntries] = useState<ItemAnalysisEntry[]>([]);

  // 3. Competency Mastery Items State
  const [items, setItems] = useState<CompetencyMasteryItem[]>([]);

  // UI state
  const [activeTab, setActiveTab] = useState<'all' | 'most_mastered' | 'least_mastered'>('all');
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);

  // Load saved reports & curriculums on mount
  useEffect(() => {
    try {
      const reports = JSON.parse(localStorage.getItem('mastery_reports') || '[]');
      setSavedReports(reports);

      const currs = JSON.parse(localStorage.getItem('extracted_curriculums') || '[]');
      setSavedCurriculums(currs);
    } catch (e) {
      console.error('Failed to load local storage:', e);
    }
  }, []);

  // Compute Overall MPS
  const calculatedOverallMPS = items.length > 0
    ? items.reduce((sum, item) => sum + item.mps, 0) / items.length
    : 0;

  // Auto-sync Item Analysis & Mastery Items from TOS Grid
  const handleSyncFromTOSGrid = () => {
    if (tosGridRows.length === 0) {
      setStatusMsg({ type: 'error', text: 'TOS Grid is empty! Add items to the TOS Grid first.' });
      return;
    }

    // 1. Build Item Analysis Entries from TOS Grid, preserving existing teacher-entered correct counts
    const newAnalysisEntries = buildItemAnalysisFromTOS(tosGridRows, totalStudents, itemAnalysisEntries);
    setItemAnalysisEntries(newAnalysisEntries);

    // 2. Compute Competency Mastery Items from Item Analysis & TOS Grid
    const newMasteryItems = calculateCompetencyMasteryFromItemAnalysis(tosGridRows, newAnalysisEntries, totalStudents);
    setItems(newMasteryItems);

    setStatusMsg({
      type: 'success',
      text: `Successfully synced ${newAnalysisEntries.length} test items from TOS Grid into Item Analysis & Competency Matrix!`
    });
  };

  // Synchronize competency scores whenever teacher updates item analysis entries
  const handleItemAnalysisChange = (newEntries: ItemAnalysisEntry[]) => {
    setItemAnalysisEntries(newEntries);

    // Automatically recalculate Competency Mastery scores in real time
    if (tosGridRows.length > 0) {
      const updatedMastery = calculateCompetencyMasteryFromItemAnalysis(tosGridRows, newEntries, totalStudents);
      setItems(updatedMastery);
    } else if (items.length > 0) {
      const updated = items.map((item) => {
        const matched = newEntries.filter(
          (e) => (item.code && e.competencyCode === item.code) || (e.competencyDescription === item.description)
        );
        if (matched.length === 0) return item;
        const correctAnswers = matched.reduce((sum, e) => sum + (e.correctCount || 0), 0);
        const totalPossible = (item.totalStudentsTested || totalStudents) * (item.totalItems || 1);
        const mps = totalPossible > 0 ? (correctAnswers / totalPossible) * 100 : 0;
        let category: 'most_mastered' | 'least_mastered' | 'average' = 'average';
        if (mps >= 80) category = 'most_mastered';
        else if (mps < 75) category = 'least_mastered';
        return {
          ...item,
          correctAnswers,
          totalStudentsTested: totalStudents,
          mps,
          category
        };
      });
      updated.sort((a, b) => b.mps - a.mps);
      setItems(updated.map((item, idx) => ({ ...item, rank: idx + 1 })));
    }
  };

  // Handle Total Students change across entire assessment suite
  const handleTotalStudentsChange = (newTotal: number) => {
    const val = isNaN(newTotal) || newTotal <= 0 ? 1 : newTotal;
    setTotalStudents(val);

    if (itemAnalysisEntries.length > 0) {
      const updatedEntries = itemAnalysisEntries.map((e) =>
        recalculateItemAnalysisEntry({ ...e, totalStudents: val }, val)
      );
      setItemAnalysisEntries(updatedEntries);

      if (tosGridRows.length > 0) {
        setItems(calculateCompetencyMasteryFromItemAnalysis(tosGridRows, updatedEntries, val));
      }
    }
  };

  // Recalculate MPS scores and categories from Item Analysis / Correct Counts
  const handleRecalculate = () => {
    if (items.length === 0 && itemAnalysisEntries.length === 0 && tosGridRows.length === 0) {
      setStatusMsg({ type: 'error', text: 'No competencies or test items to recalculate. Please add items to the TOS Grid or Item Analysis.' });
      return;
    }

    if (tosGridRows.length > 0 && itemAnalysisEntries.length > 0) {
      const updatedMastery = calculateCompetencyMasteryFromItemAnalysis(tosGridRows, itemAnalysisEntries, totalStudents);
      setItems(updatedMastery);
      setStatusMsg({ type: 'success', text: `Recalculated MPS scores, correct answers ratios, and rankings for ${updatedMastery.length} competencies across ${itemAnalysisEntries.length} items!` });
      return;
    }

    // Update Mastery Items based on Item Analysis inputs if available
    const updated = items.map((item) => {
      // Find matching item analysis entries by competency code or description
      const matchedEntries = itemAnalysisEntries.filter(
        (e) => (item.code && e.competencyCode === item.code) || (e.competencyDescription === item.description)
      );

      let totalCorrect = item.correctAnswers;
      if (matchedEntries.length > 0) {
        totalCorrect = matchedEntries.reduce((sum, e) => sum + (e.correctCount || 0), 0);
      }

      const totalPossible = (item.totalStudentsTested || totalStudents) * (item.totalItems || 1);
      const mps = totalPossible > 0 ? (totalCorrect / totalPossible) * 100 : item.mps;

      let category: 'most_mastered' | 'least_mastered' | 'average' = 'average';
      if (mps >= 80) category = 'most_mastered';
      else if (mps < 75) category = 'least_mastered';

      return {
        ...item,
        correctAnswers: totalCorrect,
        totalStudentsTested: totalStudents,
        mps,
        category
      };
    });

    // Sort descending by MPS for ranking
    updated.sort((a, b) => b.mps - a.mps);
    const ranked = updated.map((item, idx) => ({ ...item, rank: idx + 1 }));

    setItems(ranked);
    setStatusMsg({ type: 'success', text: 'Recalculated MPS scores, correct answers ratios, and competency rankings!' });
  };

  // Add new blank competency row
  const handleAddItem = () => {
    const newItem: CompetencyMasteryItem = {
      id: crypto.randomUUID(),
      code: `COMP-${items.length + 1}`,
      description: '',
      totalStudentsTested: totalStudents,
      totalItems: 1,
      correctAnswers: 0,
      studentsPassed: 0,
      itemNumbers: `Item ${items.length + 1}`,
      cognitiveDomain: 'Understanding',
      mps: 0,
      category: 'least_mastered',
      rootCause: '',
      interventionPlan: ''
    };
    setItems([...items, newItem]);
  };

  // Delete competency row
  const handleDeleteItem = (id: string) => {
    setItems(items.filter((i) => i.id !== id));
  };

  // Callback when TOS File is imported
  const handleImportTOSFile = (
    importedTOSRows: TOSGridRow[],
    fileName: string,
    importedMasteryItems?: CompetencyMasteryItem[]
  ) => {
    setTosFileName(fileName);
    setTosGridRows(importedTOSRows);

    // Generate Item Analysis rows for every test item mapped by itemPlacement from the uploaded TOS
    const analysisEntries = buildItemAnalysisFromTOS(importedTOSRows, totalStudents, itemAnalysisEntries);
    setItemAnalysisEntries(analysisEntries);

    // Build or use competency mastery items
    const mastery = importedMasteryItems && importedMasteryItems.length > 0
      ? importedMasteryItems
      : calculateCompetencyMasteryFromItemAnalysis(importedTOSRows, analysisEntries, totalStudents);
    setItems(mastery);

    setStatusMsg({
      type: 'success',
      text: `Successfully imported TOS "${fileName}"! Mapped ${analysisEntries.length} test items and ${importedTOSRows.length} competencies into the Assessment Matrix.`
    });
  };

  // AI Generation of DepEd Intervention & Root Cause Analysis
  const handleGenerateAIAnalysis = async () => {
    let apiKey = localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (apiKey === 'placeholder-key') apiKey = '';
    if (!apiKey) {
      setStatusMsg({ type: 'error', text: 'Gemini API Key is missing! Please configure it on the home page or settings.' });
      return;
    }

    if (items.length === 0) {
      setStatusMsg({ type: 'error', text: 'No competencies found! Add items to the TOS Grid or Competency Matrix first.' });
      return;
    }

    setGenerating(true);
    setStatusMsg({ type: 'info', text: 'Analyzing item scores and TOS mapping to formulate DepEd action plans...' });

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const savedModel = localStorage.getItem('gemini_model') || 'gemini-2.5-flash';
      const modelsToTry = getModelFallbackList(savedModel);

      const prompt = `
        You are an expert DepEd Senior High School Master Teacher and Curriculum Analyst at Limay SHS.
        Analyze these competency assessment scores and TOS data for Subject: "${subject || 'General Subject'}", ${gradeLevelSection}, ${trackPathway}, ${term}:

        Competencies & Scores Data:
        ${JSON.stringify(items.map((i) => ({
          code: i.code,
          description: i.description,
          totalItems: i.totalItems,
          correctAnswers: i.correctAnswers,
          mps: i.mps,
          cognitiveDomain: i.cognitiveDomain
        })))}

        Tasks:
        1. Categorize each competency strictly based on DepEd thresholds:
           - "most_mastered" if MPS >= 80%
           - "least_mastered" if MPS < 75%
           - "average" if MPS between 75% and 79.9%
        2. For LEAST MASTERED competencies (<75%):
           - Identify the specific student learning barrier or root cause (pedagogical or cognitive difficulty).
           - Formulate a specific, actionable DepEd Remediation Strategy / Action Plan (e.g. contextualized Learning Activity Sheets, reteaching with visual scaffolds, peer tutoring, step-by-step practice).
           - Suggest a practical timeframe (e.g. "Week 5 Remediation Block").
        3. For MOST MASTERED competencies (>=80%):
           - Provide an Enrichment / Maintenance Strategy (e.g. peer mentoring, real-world application projects, extension problem sets).

        Return ONLY a JSON array matching this exact structure:
        [
          {
            "code": "string",
            "description": "string",
            "mps": number,
            "category": "most_mastered" | "least_mastered" | "average",
            "rootCause": "string",
            "interventionPlan": "string",
            "timeframe": "string"
          }
        ]
      `;

      let result = null;
      let lastError = null;
      for (const mName of modelsToTry) {
        try {
          const model = genAI.getGenerativeModel({ model: mName });
          result = await model.generateContent(prompt);
          break;
        } catch (err: any) {
          console.warn(`Mastery analysis failed with model ${mName}, trying next fallback...`, err);
          lastError = err;
        }
      }

      if (!result) throw lastError || new Error('All models failed');

      const responseText = result.response.text();
      const aiResults = safeParseJson<any[]>(responseText);

      if (Array.isArray(aiResults)) {
        const merged = items.map((item) => {
          const match = aiResults.find((r) => r.code === item.code || r.description === item.description);
          if (match) {
            return {
              ...item,
              category: match.category || item.category,
              rootCause: match.rootCause || item.rootCause,
              interventionPlan: match.interventionPlan || item.interventionPlan,
              timeframe: match.timeframe || item.timeframe
            };
          }
          return item;
        });

        // Re-sort and rank
        merged.sort((a, b) => b.mps - a.mps);
        const ranked = merged.map((item, idx) => ({ ...item, rank: idx + 1 }));
        setItems(ranked);
        setStatusMsg({ type: 'success', text: 'AI successfully generated DepEd root causes and targeted intervention plans!' });
      }
    } catch (err: any) {
      console.error('AI Analysis failed:', err);
      setStatusMsg({ type: 'error', text: `AI Generation error: ${err.message}` });
    } finally {
      setGenerating(false);
    }
  };

  // Populate competencies from selected Curriculum Guide
  const handleLoadFromCurriculum = (currSubject: string) => {
    const curr = savedCurriculums.find((c) => c.subject_name === currSubject);
    if (!curr || !curr.extracted_data?.terms) return;

    const newItems: CompetencyMasteryItem[] = [];
    const tosRows: TOSGridRow[] = [];
    let count = 1;

    curr.extracted_data.terms.forEach((t: any) => {
      t.weeks?.forEach((w: any) => {
        if (!w.is_exam && Array.isArray(w.competencies)) {
          w.competencies.forEach((compText: string) => {
            newItems.push({
              id: crypto.randomUUID(),
              code: `COMP-${count}`,
              description: compText,
              totalStudentsTested: totalStudents,
              totalItems: 1,
              correctAnswers: 0,
              studentsPassed: 0,
              itemNumbers: `Item ${count}`,
              cognitiveDomain: 'Understanding',
              mps: 0,
              category: 'least_mastered',
              rank: count,
              rootCause: '',
              interventionPlan: ''
            });

            tosRows.push({
              id: crypto.randomUUID(),
              itemNumber: count,
              competencyCode: `COMP-${count}`,
              competencyDescription: compText,
              cognitiveLevel: 'Understanding',
              weightPercent: 0
            });

            count++;
          });
        }
      });
    });

    if (newItems.length > 0) {
      setSubject(currSubject);
      setItems(newItems);
      setTosGridRows(tosRows);
      setStatusMsg({ type: 'success', text: `Loaded ${newItems.length} competencies from Curriculum Guide: ${currSubject}` });
    }
  };

  // Save Report to Local Storage
  const handleSaveReport = () => {
    const newReport: CompetencyMasteryReport = {
      id: activeReport?.id || crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      subject: subject || 'Unspecified Subject',
      gradeLevelSection: gradeLevelSection || 'Grade 11',
      trackPathway: trackPathway || 'SHS Track',
      term,
      examName: examName || 'Summative Assessment',
      schoolYear,
      teacherName: teacherName || 'Subject Teacher',
      totalStudents,
      overallMPS: calculatedOverallMPS,
      items,
      itemAnalysisData: itemAnalysisEntries,
      tosGridData: tosGridRows,
      tosFileName,
      signatories
    };

    const existing = savedReports.filter((r) => r.id !== newReport.id);
    const updated = [newReport, ...existing];
    setSavedReports(updated);
    setActiveReport(newReport);
    localStorage.setItem('mastery_reports', JSON.stringify(updated));
    setStatusMsg({ type: 'success', text: 'Competency Mastery Report saved to browser storage!' });
  };

  // Delete Report from Local Storage
  const handleDeleteReport = (id: string) => {
    if (!confirm('Delete Mastery Report: Are you sure you want to permanently delete this competency mastery record?')) return;
    const updated = savedReports.filter((r) => r.id !== id);
    setSavedReports(updated);
    if (activeReport?.id === id) setActiveReport(null);
    localStorage.setItem('mastery_reports', JSON.stringify(updated));
    setStatusMsg({ type: 'success', text: 'Report deleted.' });
  };

  // Print DepEd Official PDF Report (TOS + Item Analysis + Mastery Action Plan)
  const handlePrintPDF = () => {
    const currentReport: CompetencyMasteryReport = activeReport || {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      subject: subject || 'General Mathematics',
      gradeLevelSection: gradeLevelSection || 'Grade 11 - SHS',
      trackPathway: trackPathway || 'Academic Track',
      term,
      examName: examName || 'Summative Examination',
      schoolYear,
      teacherName: teacherName || 'Subject Teacher',
      totalStudents,
      overallMPS: calculatedOverallMPS,
      items,
      itemAnalysisData: itemAnalysisEntries,
      tosGridData: tosGridRows,
      tosFileName,
      signatories
    };

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups to print the report.');
      return;
    }

    const htmlContent = renderToString(<DepEdItemAnalysisPDF report={currentReport} />);

    let stylesHtml = '';
    const styleElements = document.querySelectorAll('style, link[rel="stylesheet"]');
    styleElements.forEach((el) => {
      stylesHtml += el.outerHTML;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>DepEd TOS, Item Analysis & Mastery Report - ${currentReport.subject}</title>
          ${stylesHtml}
        </head>
        <body>
          ${htmlContent}
          <script>
            window.addEventListener('load', () => {
              setTimeout(() => {
                window.print();
                window.close();
              }, 500);
            });
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Filtered items view for Action Plan tab
  const filteredItems = items.filter((item) => {
    if (activeTab === 'most_mastered') return item.category === 'most_mastered';
    if (activeTab === 'least_mastered') return item.category === 'least_mastered';
    return true;
  });

  const mostMasteredCount = items.filter((i) => i.category === 'most_mastered').length;
  const leastMasteredCount = items.filter((i) => i.category === 'least_mastered').length;

  return (
    <div className="w-full flex-1 flex flex-col justify-between">
      <TOSUploadModal
        isOpen={isTOSModalOpen}
        onClose={() => setIsTOSModalOpen(false)}
        onImportTOS={handleImportTOSFile}
        totalStudents={totalStudents}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
        <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Link href="/dashboard" className="hover:text-[#004A83] dark:hover:text-sky-400">Dashboard</Link>
                <span>/</span>
                <span className="text-[#004A83] dark:text-sky-400">Item Analysis & TOS</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Item Analysis, Table of Specifications (TOS) & Competency Mastery
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-50 dark:bg-blue-950/50 text-[#004A83] dark:text-blue-300 text-xs font-bold px-2.5 py-1 rounded-md border border-blue-100 dark:border-blue-900/50">
                DepEd Standard Matrix
              </span>
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                MPS & Remediation
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-3">
            Construct interactive Table of Specifications (TOS) grids, analyze test item difficulty index ($P$) and discrimination, identify least & most mastered competencies, and formulate evidence-based DepEd remediation action plans.
          </p>
        </header>
        {statusMsg && (
          <div className={`p-4 rounded-xl text-xs font-medium border flex items-center justify-between ${
            statusMsg.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300' :
            statusMsg.type === 'error' ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300' :
            'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 font-medium'
          }`}>
            <span>{statusMsg.text}</span>
            <button 
              onClick={() => setStatusMsg(null)} 
              className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 ml-2 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Dismiss message"
              aria-label="Dismiss message"
            >
              <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-2 flex items-center justify-between">
                <span>Assessment Parameters</span>
                <span className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded">DepEd Form</span>
              </h2>
              {savedCurriculums.length > 0 && (
                <div className="space-y-1 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 p-3 rounded-xl">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Load from Curriculum Guide</label>
                  <select
                    onChange={(e) => e.target.value && handleLoadFromCurriculum(e.target.value)}
                    className="w-full p-2 border border-blue-300 dark:border-blue-800 rounded-lg text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium"
                    defaultValue=""
                  >
                    <option value="" disabled>-- Select Extracted Subject --</option>
                    {savedCurriculums.map((c) => (
                      <option key={c.id || c.subject_name} value={c.subject_name}>
                        {c.subject_name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Subject Name</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. General Mathematics"
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 font-medium placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Grade & Section</label>
                    <input
                      type="text"
                      value={gradeLevelSection}
                      onChange={(e) => setGradeLevelSection(e.target.value)}
                      placeholder="e.g. Grade 11 - STEM A"
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Track & Strand</label>
                    <input
                      type="text"
                      value={trackPathway}
                      onChange={(e) => setTrackPathway(e.target.value)}
                      placeholder="e.g. Academic Track - STEM"
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Term / Period</label>
                    <select
                      value={term}
                      onChange={(e) => setTerm(e.target.value)}
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 font-medium text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="Term 1">Term 1</option>
                      <option value="Term 2">Term 2</option>
                      <option value="Term 3">Term 3</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">School Year</label>
                    <input
                      type="text"
                      value={schoolYear}
                      onChange={(e) => setSchoolYear(e.target.value)}
                      placeholder="e.g. 2025-2026"
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Assessment Name</label>
                  <input
                    type="text"
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    placeholder="e.g. 1st Quarter Summative Examination"
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Total Test Takers</label>
                    <input
                      type="number"
                      value={totalStudents}
                      onChange={(e) => handleTotalStudentsChange(Number(e.target.value))}
                      placeholder="e.g. 40"
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 font-semibold placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1">Teacher Name</label>
                    <input
                      type="text"
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      placeholder="Teacher full name"
                      className="w-full p-2 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 text-xs focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div className="pt-3 space-y-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Signatories</label>
                    <button
                      type="button"
                      onClick={handleAddSignatory}
                      className="text-[#004A83] dark:text-sky-400 font-semibold text-xs flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      + Add Signatory
                    </button>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {signatories.map((sig, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5 relative group">
                        <div className="flex justify-between items-center">
                          <input
                            type="text"
                            placeholder="Role (e.g. Prepared by)"
                            value={sig.role}
                            onChange={(e) => handleUpdateSignatory(idx, 'role', e.target.value)}
                            className="font-semibold text-slate-800 dark:text-slate-200 bg-transparent text-xs outline-none border-b border-dashed border-slate-300 dark:border-slate-600 focus:border-[#004A83] dark:focus:border-sky-400 focus:ring-1 focus:ring-[#004A83] rounded-xs px-1 w-[80%]"
                          />
                          {signatories.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSignatory(idx)}
                              className="text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-300 p-1 font-semibold text-xs inline-flex items-center justify-center rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                              title="Remove Signatory"
                              aria-label="Remove Signatory"
                            >
                              <svg className="w-3.5 h-3.5" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                              </svg>
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          placeholder="Signatory full name"
                          value={sig.name}
                          onChange={(e) => handleUpdateSignatory(idx, 'name', e.target.value)}
                          className="w-full p-1 border border-slate-200 dark:border-slate-700 rounded text-xs bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                        />
                        <input
                          type="text"
                          placeholder="Position / Title (e.g. Master Teacher I)"
                          value={sig.title}
                          onChange={(e) => handleUpdateSignatory(idx, 'title', e.target.value)}
                          className="w-full p-1 border border-slate-200 dark:border-slate-700 rounded text-xs bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 text-xs">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 uppercase text-xs">Actions & Report Generation</h3>

              <button
                onClick={handleGenerateAIAnalysis}
                disabled={generating}
                className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-semibold text-sm py-2.5 px-4 rounded-lg shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 dark:disabled:bg-slate-800"
              >
                {generating ? 'Synthesizing Remediation Plan...' : 'Synthesize Remediation Plan'}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleRecalculate}
                  className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors text-xs"
                >
                  Recalculate Mastery Percentages
                </button>
                <button
                  onClick={handleSaveReport}
                  className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-semibold py-2 px-3 rounded-lg shadow-sm transition-colors text-xs"
                >
                  Save Mastery Analytics Report
                </button>
              </div>

              <button
                onClick={handlePrintPDF}
                className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer text-xs"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231a1.125 1.125 0 0 1-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m0 0a48.1 48.1 0 0 1 10.56 0m-10.56 0V3.75A2.25 2.25 0 0 1 9.375 1.5h5.25A2.25 2.25 0 0 1 16.875 3.75v3.456" />
                </svg>
                Print / Export DepEd PDF
              </button>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-6">
            <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-semibold gap-1.5">
              <button
                onClick={() => setActiveViewTab('tos_grid')}
                className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 font-semibold text-xs ${
                  activeViewTab === 'tos_grid'
                    ? 'bg-[#004A83] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                }`}
              >
                <span>1. TOS Grid</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                  activeViewTab === 'tos_grid' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {tosGridRows.length}
                </span>
              </button>

              <button
                onClick={() => setActiveViewTab('item_analysis')}
                className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 font-semibold text-xs ${
                  activeViewTab === 'item_analysis'
                    ? 'bg-[#004A83] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                }`}
              >
                <span>2. DepEd Item Analysis</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                  activeViewTab === 'item_analysis' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {itemAnalysisEntries.length}
                </span>
              </button>

              <button
                onClick={() => setActiveViewTab('mastery_action_plan')}
                className={`flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 font-semibold text-xs ${
                  activeViewTab === 'mastery_action_plan'
                    ? 'bg-[#004A83] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent'
                }`}
              >
                <span>3. Mastery & Action Plan</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                  activeViewTab === 'mastery_action_plan' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}>
                  {items.length}
                </span>
              </button>
            </div>
            {activeViewTab === 'tos_grid' && (
              <div className="space-y-4">
                <TOSInteractiveGrid
                  rows={tosGridRows}
                  onChangeRows={setTosGridRows}
                  onImportTOSFileClick={() => setIsTOSModalOpen(true)}
                />

                {tosGridRows.length > 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSyncFromTOSGrid}
                      className="bg-[#004A83] hover:bg-[#003762] text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-sm transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                      </svg>
                      Sync TOS Calculations
                    </button>
                  </div>
                )}
              </div>
            )}
            {activeViewTab === 'item_analysis' && (
              <DepEdItemAnalysisTable
                entries={itemAnalysisEntries}
                totalStudents={totalStudents}
                onChangeEntries={handleItemAnalysisChange}
                onPopulateFromTOS={handleSyncFromTOSGrid}
              />
            )}
            {activeViewTab === 'mastery_action_plan' && (
              <div className="space-y-6">
                {items.length > 0 && <MasteryCharts items={items} overallMPS={calculatedOverallMPS} />}
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveTab('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          activeTab === 'all' ? 'bg-[#004A83] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        All ({items.length})
                      </button>
                      <button
                        onClick={() => setActiveTab('most_mastered')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          activeTab === 'most_mastered' ? 'bg-emerald-700 text-white shadow-sm' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                        }`}
                      >
                        Most Mastered ({mostMasteredCount})
                      </button>
                      <button
                        onClick={() => setActiveTab('least_mastered')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          activeTab === 'least_mastered' ? 'bg-rose-700 text-white shadow-sm' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40'
                        }`}
                      >
                        Least Mastered ({leastMasteredCount})
                      </button>
                    </div>

                    <button
                      onClick={handleAddItem}
                      className="bg-[#004A83] hover:bg-[#003762] text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                      Add Competency
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase text-xs font-semibold border-b border-slate-200 dark:border-slate-700">
                          <th className="p-2.5 w-8 text-center">Rank</th>
                          <th className="p-2.5 min-w-[220px]">Learning Competency</th>
                          <th className="p-2.5 w-16 text-center">Items</th>
                          <th className="p-2.5 w-24 text-center">Correct / Total</th>
                          <th className="p-2.5 w-16 text-center">MPS (%)</th>
                          <th className="p-2.5 w-24 text-center">Category</th>
                          <th className="p-2.5 min-w-[180px]">DepEd Action Plan</th>
                          <th className="p-2.5 w-8 text-center"><span className="sr-only">Actions</span></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                        {filteredItems.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center py-8 text-slate-400 dark:text-slate-500 italic text-xs">
                              No competencies in matrix yet. Add TOS items in Tab 1 or click "Add Competency".
                            </td>
                          </tr>
                        ) : (
                          filteredItems.map((item, idx) => {
                            const totalPossible = (item.totalStudentsTested || totalStudents) * (item.totalItems || 1);
                            return (
                              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td className="p-2 text-center font-semibold text-slate-500 dark:text-slate-400">{item.rank || idx + 1}</td>
                                <td className="p-2">
                                  <input
                                    type="text"
                                    placeholder="Enter learning competency description..."
                                    value={item.description}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setItems(items.map((i) => (i.id === item.id ? { ...i, description: val } : i)));
                                    }}
                                    className="w-full p-1 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <input
                                    type="number"
                                    min={1}
                                    value={item.totalItems || 1}
                                    onChange={(e) => {
                                      const count = Number(e.target.value) || 1;
                                      setItems(
                                        items.map((i) => {
                                          if (i.id === item.id) {
                                            const poss = totalStudents * count;
                                            const mps = poss > 0 ? (i.correctAnswers / poss) * 100 : i.mps;
                                            return { ...i, totalItems: count, mps };
                                          }
                                          return i;
                                        })
                                      );
                                    }}
                                    className="w-12 p-1 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded text-center text-xs font-semibold"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <div className="flex items-center justify-center gap-1">
                                    <input
                                      type="number"
                                      placeholder="0"
                                      value={item.correctAnswers || ''}
                                      onChange={(e) => {
                                        const correct = Number(e.target.value);
                                        setItems(
                                          items.map((i) => {
                                            if (i.id === item.id) {
                                              const poss = totalStudents * (i.totalItems || 1);
                                              const mps = poss > 0 ? (correct / poss) * 100 : i.mps;
                                              return { ...i, correctAnswers: correct, mps };
                                            }
                                            return i;
                                          })
                                        );
                                      }}
                                      className="w-14 p-1 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-center text-xs font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                    />
                                    <span className="text-slate-400 dark:text-slate-500">/</span>
                                    <span className="text-slate-600 dark:text-slate-400 font-semibold text-xs">{totalPossible}</span>
                                  </div>
                                </td>
                                <td className="p-2 text-center font-semibold text-xs">
                                  <span className={item.mps >= 80 ? 'text-emerald-700 dark:text-emerald-400' : item.mps < 75 ? 'text-rose-700 dark:text-rose-400' : 'text-amber-700 dark:text-amber-400'}>
                                    {item.mps.toFixed(1)}%
                                  </span>
                                </td>
                                <td className="p-2 text-center">
                                  {item.category === 'most_mastered' && (
                                    <span className="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-semibold px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                                      Most Mastered
                                    </span>
                                  )}
                                  {item.category === 'least_mastered' && (
                                    <span className="bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 text-xs font-semibold px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-800">
                                      Least Mastered
                                    </span>
                                  )}
                                  {item.category === 'average' && (
                                    <span className="bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-semibold px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                                      Average
                                    </span>
                                  )}
                                </td>
                                <td className="p-2">
                                  <input
                                    type="text"
                                    placeholder="Targeted intervention or enrichment plan..."
                                    value={item.interventionPlan}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setItems(items.map((i) => (i.id === item.id ? { ...i, interventionPlan: val } : i)));
                                    }}
                                    className="w-full p-1 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                  />
                                </td>
                                <td className="p-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 rounded-md transition-colors"
                                    title="Delete Row"
                                    aria-label="Delete Row"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4" aria-hidden="true">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wide">Saved Reports in Browser Storage</h3>
              {savedReports.length === 0 ? (
                <div className="py-8 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
                    </svg>
                  </div>
                  <h4 className="text-base font-semibold text-slate-800 dark:text-slate-200">No Mastery Reports Saved</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md">
                    Complete an item analysis or TOS calculation above and save to preserve competency analytics locally.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {savedReports.map((rep) => (
                    <div key={rep.id} className="p-3 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 text-xs">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{rep.subject} • {rep.term}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {rep.examName} • Overall MPS: <span className="font-semibold text-emerald-700 dark:text-emerald-400">{rep.overallMPS?.toFixed(1)}%</span> • {new Date(rep.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveReport(rep);
                            setSubject(rep.subject);
                            setGradeLevelSection(rep.gradeLevelSection);
                            setTrackPathway(rep.trackPathway);
                            setTerm(rep.term);
                            setExamName(rep.examName);
                            setTeacherName(rep.teacherName);
                            if (rep.totalStudents) setTotalStudents(rep.totalStudents);
                            if (rep.schoolYear) setSchoolYear(rep.schoolYear);
                            if (rep.tosFileName) setTosFileName(rep.tosFileName);
                            if (rep.signatories) setSignatories(rep.signatories);
                            setItems(rep.items);
                            if (rep.tosGridData) setTosGridRows(rep.tosGridData);
                            if (rep.itemAnalysisData) setItemAnalysisEntries(rep.itemAnalysisData);
                          }}
                          className="bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 px-2.5 py-1 rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReport(rep.id)}
                          className="bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 px-2.5 py-1 rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
