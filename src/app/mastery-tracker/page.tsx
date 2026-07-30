'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { renderToString } from 'react-dom/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { safeParseJson } from '@/lib/utils';
import { CompetencyMasteryReport, CompetencyMasteryItem, SelectedSignatory } from '@/types';
import { MasteryReportPDF } from '@/components/document/MasteryReportPDF';
import { MasteryCharts } from '@/components/analytics/MasteryCharts';
import { TOSUploadModal } from '@/components/forms/TOSUploadModal';

export default function MasteryTrackerPage() {
  const [savedReports, setSavedReports] = useState<CompetencyMasteryReport[]>([]);
  const [activeReport, setActiveReport] = useState<CompetencyMasteryReport | null>(null);

  // Form inputs
  const [subject, setSubject] = useState('General Mathematics');
  const [gradeLevelSection, setGradeLevelSection] = useState('Grade 11 - STEM A');
  const [trackPathway, setTrackPathway] = useState('Academic Track - STEM');
  const [term, setTerm] = useState('Term 1 (1st Quarter)');
  const [examName, setExamName] = useState('1st Quarter Summative Examination');
  const [schoolYear, setSchoolYear] = useState('2025-2026');
  const [teacherName, setTeacherName] = useState('Juan Dela Cruz');
  const [totalStudents, setTotalStudents] = useState<number>(45);
  const [tosFileName, setTosFileName] = useState<string>('');

  // Modal State
  const [isTOSModalOpen, setIsTOSModalOpen] = useState(false);

  // Signatory states
  const [headTeacher, setHeadTeacher] = useState('Maria Santos, Ph.D. / Master Teacher I');
  const [principalName, setPrincipalName] = useState('Dr. Roberto Garcia / School Principal IV');

  // Competency items state
  const [items, setItems] = useState<CompetencyMasteryItem[]>([
    {
      id: '1',
      code: 'M11GM-Ia-1',
      description: 'Represents real-life situations using functions, including piece-wise functions.',
      totalStudentsTested: 45,
      totalItems: 5,
      correctAnswers: 190, // 190 / (45 * 5 = 225) = 84.4%
      studentsPassed: 38,
      itemNumbers: 'Items 1-5',
      cognitiveDomain: 'Applying',
      mps: 84.4,
      category: 'most_mastered',
      rank: 1,
      rootCause: 'Clear real-world contextualization during classroom practice',
      interventionPlan: 'Peer mentoring & extension problem sets on piecewise functions',
      timeframe: 'Ongoing Enrichment'
    },
    {
      id: '2',
      code: 'M11GM-Ia-2',
      description: 'Evaluates functions accurately given specific domain values.',
      totalStudentsTested: 45,
      totalItems: 5,
      correctAnswers: 180, // 180 / 225 = 80.0%
      studentsPassed: 36,
      itemNumbers: 'Items 6-10',
      cognitiveDomain: 'Understanding',
      mps: 80.0,
      category: 'most_mastered',
      rank: 2,
      rootCause: 'Sufficient guided practice and direct substitution drills',
      interventionPlan: 'Advanced algebraic substitution drills',
      timeframe: 'Ongoing Enrichment'
    },
    {
      id: '3',
      code: 'M11GM-Ib-1',
      description: 'Performs addition, subtraction, multiplication, division, and composition of functions.',
      totalStudentsTested: 45,
      totalItems: 5,
      correctAnswers: 160, // 160 / 225 = 71.1%
      studentsPassed: 32,
      itemNumbers: 'Items 11-15',
      cognitiveDomain: 'Analyzing',
      mps: 71.1,
      category: 'least_mastered',
      rank: 3,
      rootCause: 'Difficulty in simplifying complex composite functions and polynomial operations',
      interventionPlan: 'Step-by-step remedial worksheets & guided function composition drills',
      timeframe: 'Week 5 Remediation Block'
    },
    {
      id: '4',
      code: 'M11GM-Ic-1',
      description: 'Solves rational equations and inequalities using algebraic methods.',
      totalStudentsTested: 45,
      totalItems: 5,
      correctAnswers: 140, // 140 / 225 = 62.2%
      studentsPassed: 28,
      itemNumbers: 'Items 16-20',
      cognitiveDomain: 'Evaluating',
      mps: 62.2,
      category: 'least_mastered',
      rank: 4,
      rootCause: 'Confusion with finding Least Common Denominators (LCD) and handling extraneous solutions',
      interventionPlan: 'Targeted Reteaching Session with visual LCD charts & diagnostic practice tests',
      timeframe: 'Week 6 Remediation Block'
    }
  ]);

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

  // Recalculate MPS scores and categories
  const handleRecalculate = () => {
    const updated = items.map((item) => {
      const totalPossible = (item.totalStudentsTested || totalStudents) * (item.totalItems || 1);
      const mps = totalPossible > 0
        ? (item.correctAnswers / totalPossible) * 100
        : item.mps;
      
      let category: 'most_mastered' | 'least_mastered' | 'average' = 'average';
      if (mps >= 80) category = 'most_mastered';
      else if (mps < 75) category = 'least_mastered';

      return {
        ...item,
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
    const defaultItemsCount = 5;
    const defaultCorrect = Math.round(totalStudents * defaultItemsCount * 0.76);
    const newItem: CompetencyMasteryItem = {
      id: crypto.randomUUID(),
      code: `COMP-${items.length + 1}`,
      description: 'New Learning Competency',
      totalStudentsTested: totalStudents,
      totalItems: defaultItemsCount,
      correctAnswers: defaultCorrect,
      studentsPassed: Math.round(totalStudents * 0.76),
      itemNumbers: `Items ${items.length * 5 + 1}-${(items.length + 1) * 5}`,
      cognitiveDomain: 'Understanding',
      mps: 76.0,
      category: 'average',
      rootCause: 'To be analyzed',
      interventionPlan: 'Differentiated activity sheet & peer tutoring'
    };
    setItems([...items, newItem]);
  };

  // Delete competency row
  const handleDeleteItem = (id: string) => {
    setItems(items.filter((i) => i.id !== id));
  };

  // Callback when TOS is imported
  const handleImportTOS = (importedItems: CompetencyMasteryItem[], fileName: string) => {
    setItems(importedItems);
    setTosFileName(fileName);
    setStatusMsg({ type: 'success', text: `Successfully imported Table of Specification from "${fileName}"! (${importedItems.length} competencies mapped)` });
  };

  // AI Generation of DepEd Intervention & Root Cause Analysis
  const handleGenerateAIAnalysis = async () => {
    let apiKey = localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (apiKey === 'placeholder-key') apiKey = '';
    if (!apiKey) {
      setStatusMsg({ type: 'error', text: 'Gemini API Key is missing! Please configure it on the home page or settings.' });
      return;
    }

    setGenerating(true);
    setStatusMsg({ type: 'info', text: 'Analyzing item scores & TOS mapping via AI to generate DepEd action plans...' });

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const savedModel = localStorage.getItem('gemini_model') || 'gemini-1.5-flash';
      const model = genAI.getGenerativeModel({ model: savedModel });

      const prompt = `
        You are an expert DepEd Senior High School Master Teacher and Curriculum Analyst at Limay SHS.
        Analyze these competency assessment scores and TOS data for Subject: "${subject}", ${gradeLevelSection}, ${trackPathway}, ${term}:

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

      const result = await model.generateContent(prompt);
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
    let count = 1;

    curr.extracted_data.terms.forEach((t: any) => {
      t.weeks?.forEach((w: any) => {
        if (!w.is_exam && Array.isArray(w.competencies)) {
          w.competencies.forEach((compText: string) => {
            const defaultItemsCount = 5;
            const defaultCorrect = Math.round(totalStudents * defaultItemsCount * 0.76);
            newItems.push({
              id: crypto.randomUUID(),
              code: `COMP-${count}`,
              description: compText,
              totalStudentsTested: totalStudents,
              totalItems: defaultItemsCount,
              correctAnswers: defaultCorrect,
              studentsPassed: Math.round(totalStudents * 0.76),
              itemNumbers: `Items ${(count - 1) * 5 + 1}-${count * 5}`,
              cognitiveDomain: 'Understanding',
              mps: 76.0,
              category: 'average',
              rank: count,
              rootCause: 'Concept introduction & application',
              interventionPlan: 'Guided practice & formative checking'
            });
            count++;
          });
        }
      });
    });

    if (newItems.length > 0) {
      setSubject(currSubject);
      setItems(newItems);
      setStatusMsg({ type: 'success', text: `Loaded ${newItems.length} competencies from Curriculum Guide: ${currSubject}` });
    }
  };

  // Save Report to Local Storage
  const handleSaveReport = () => {
    const signatories: SelectedSignatory[] = [
      { role: 'Checked by', name: headTeacher.split('/')[0].trim(), title: headTeacher.split('/')[1]?.trim() || 'Master Teacher' },
      { role: 'Approved by', name: principalName.split('/')[0].trim(), title: principalName.split('/')[1]?.trim() || 'School Principal' }
    ];

    const newReport: CompetencyMasteryReport = {
      id: activeReport?.id || crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      subject,
      gradeLevelSection,
      trackPathway,
      term,
      examName,
      schoolYear,
      teacherName,
      totalStudents,
      overallMPS: calculatedOverallMPS,
      items,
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
    if (!confirm('Are you sure you want to delete this mastery report?')) return;
    const updated = savedReports.filter((r) => r.id !== id);
    setSavedReports(updated);
    if (activeReport?.id === id) setActiveReport(null);
    localStorage.setItem('mastery_reports', JSON.stringify(updated));
    setStatusMsg({ type: 'success', text: 'Report deleted.' });
  };

  // Print PDF Report
  const handlePrintPDF = () => {
    const currentReport: CompetencyMasteryReport = activeReport || {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      subject,
      gradeLevelSection,
      trackPathway,
      term,
      examName,
      schoolYear,
      teacherName,
      totalStudents,
      overallMPS: calculatedOverallMPS,
      items,
      tosFileName,
      signatories: [
        { role: 'Checked by', name: headTeacher.split('/')[0].trim(), title: headTeacher.split('/')[1]?.trim() || 'Master Teacher' },
        { role: 'Approved by', name: principalName.split('/')[0].trim(), title: principalName.split('/')[1]?.trim() || 'School Principal' }
      ]
    };

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups to print the report.');
      return;
    }

    const htmlContent = renderToString(<MasteryReportPDF report={currentReport} />);

    let stylesHtml = '';
    const styleElements = document.querySelectorAll('style, link[rel="stylesheet"]');
    styleElements.forEach((el) => {
      stylesHtml += el.outerHTML;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>DepEd Competency Mastery Report - ${currentReport.subject}</title>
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

  // Filtered items view
  const filteredItems = items.filter((item) => {
    if (activeTab === 'most_mastered') return item.category === 'most_mastered';
    if (activeTab === 'least_mastered') return item.category === 'least_mastered';
    return true;
  });

  const mostMasteredCount = items.filter((i) => i.category === 'most_mastered').length;
  const leastMasteredCount = items.filter((i) => i.category === 'least_mastered').length;

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* TOS Upload Modal */}
      <TOSUploadModal
        isOpen={isTOSModalOpen}
        onClose={() => setIsTOSModalOpen(false)}
        onImportTOS={handleImportTOS}
        totalStudents={totalStudents}
      />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#004A83] via-[#003762] to-[#BCB47C] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-3">
            <Link href="/" className="hover:text-amber-200 transition-colors flex items-center gap-1 py-1 px-2 rounded bg-[#004A83]/40 hover:bg-[#004A83]/80">
              ← Back to Home
            </Link>
            <span className="hidden sm:inline">Department of Education • Division of Bataan • Limay SHS</span>
          </div>
          <span className="bg-[#004A83]/30 px-2 py-0.5 rounded border border-white/10">DepEd Order Aligned</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {/* Page Title */}
        <header className="text-center space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#004A83] uppercase drop-shadow-sm sm:text-4xl flex items-center justify-center gap-3">
            Least & Most Mastered Competencies Tracker
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-300 normal-case tracking-normal">DepEd Standard</span>
          </h1>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider -mt-1">
            Lesson Innovation and Generative Hub for Teachers (Project L.I.G.H.T.)
          </p>
          <h2 className="text-sm font-semibold text-gray-700 max-w-2xl mx-auto leading-relaxed">
            Automated Mean Percentage Score (MPS) Computation, TOS Alignment, Graphical Data Charts, and DepEd Action Plans
          </h2>
          <div className="w-24 h-1 bg-[#004A83] mx-auto rounded-full mt-3"></div>
        </header>

        {/* Status Alerts */}
        {statusMsg && (
          <div className={`p-4 rounded-xl text-xs font-medium border flex items-center justify-between ${
            statusMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
            statusMsg.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
            'bg-blue-50 border-blue-200 text-blue-800 animate-pulse'
          }`}>
            <span>{statusMsg.text}</span>
            <button onClick={() => setStatusMsg(null)} className="font-bold text-slate-500 hover:text-slate-700 ml-2">✕</button>
          </div>
        )}

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Config & Form Parameters */}
          <div className="lg:col-span-1 space-y-6">
            {/* Subject & Assessment Config Card */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-800 border-b pb-2 flex items-center justify-between">
                <span>Assessment Parameters</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">DepEd Form</span>
              </h2>

              {/* Upload TOS Integration Button */}
              <div className="bg-emerald-50/80 border border-emerald-200 p-3.5 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-emerald-900 text-xs">Table of Specification (TOS)</span>
                  {tosFileName && (
                    <span className="text-[9px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
                      Mapped
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-emerald-700 leading-relaxed">
                  Upload a TOS (CSV/JSON) to automatically map test items, item placements, and Bloom's cognitive domains.
                </p>
                <button
                  type="button"
                  onClick={() => setIsTOSModalOpen(true)}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-3 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                  {tosFileName ? `Change TOS (${tosFileName})` : 'Upload / Import TOS Data'}
                </button>
              </div>

              {/* Saved Curriculum Auto-Load */}
              {savedCurriculums.length > 0 && (
                <div className="space-y-1 bg-blue-50/70 border border-blue-200 p-3 rounded-xl">
                  <label className="block text-[11px] font-bold text-blue-900">Load from Curriculum Guide</label>
                  <select
                    onChange={(e) => e.target.value && handleLoadFromCurriculum(e.target.value)}
                    className="w-full p-2 border border-blue-300 rounded-lg text-xs bg-white text-slate-800 font-medium"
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
                  <label className="block font-bold text-gray-700 mb-1">Subject Name</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-800 font-medium"
                    placeholder="e.g. General Mathematics"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Grade & Section</label>
                    <input
                      type="text"
                      value={gradeLevelSection}
                      onChange={(e) => setGradeLevelSection(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Track & Strand</label>
                    <input
                      type="text"
                      value={trackPathway}
                      onChange={(e) => setTrackPathway(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-gray-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Term / Period</label>
                    <select
                      value={term}
                      onChange={(e) => setTerm(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-gray-800"
                    >
                      <option value="Term 1 (1st Quarter)">Term 1 (1st Quarter)</option>
                      <option value="Term 2 (2nd Quarter)">Term 2 (2nd Quarter)</option>
                      <option value="Term 3 (3rd Quarter)">Term 3 (3rd Quarter)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">School Year</label>
                    <input
                      type="text"
                      value={schoolYear}
                      onChange={(e) => setSchoolYear(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-gray-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Assessment Name</label>
                  <input
                    type="text"
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-800"
                    placeholder="e.g. 1st Quarter Summative Examination"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Total Test Takers</label>
                    <input
                      type="number"
                      value={totalStudents}
                      onChange={(e) => setTotalStudents(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg text-gray-800 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Teacher Name</label>
                    <input
                      type="text"
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-gray-800"
                    />
                  </div>
                </div>

                <div className="pt-2 space-y-2 border-t">
                  <label className="block font-bold text-gray-700">Signatories</label>
                  <input
                    type="text"
                    value={headTeacher}
                    onChange={(e) => setHeadTeacher(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-800 text-[11px]"
                    placeholder="Master Teacher / Dept Head"
                  />
                  <input
                    type="text"
                    value={principalName}
                    onChange={(e) => setPrincipalName(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-800 text-[11px]"
                    placeholder="School Principal"
                  />
                </div>
              </div>
            </div>

            {/* Quick Action Controls */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-3 text-xs">
              <h3 className="font-bold text-gray-800 uppercase text-xs">Actions & Exports</h3>

              <button
                onClick={handleGenerateAIAnalysis}
                disabled={generating || items.length === 0}
                className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-amber-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z" />
                </svg>
                {generating ? 'Generating AI Action Plans...' : 'Auto-Generate Action Plans (AI)'}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleRecalculate}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-3 rounded-lg border border-slate-300 transition-colors"
                >
                  Recalculate MPS
                </button>
                <button
                  onClick={handleSaveReport}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-3 rounded-lg shadow-sm transition-colors"
                >
                  Save Report
                </button>
              </div>

              <button
                onClick={handlePrintPDF}
                className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231a1.125 1.125 0 0 1-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m0 0a48.1 48.1 0 0 1 10.56 0m-10.56 0V3.75A2.25 2.25 0 0 1 9.375 1.5h5.25A2.25 2.25 0 0 1 16.875 3.75v3.456" />
                </svg>
                Print / Save Official DepEd PDF
              </button>
            </div>
          </div>

          {/* Right Column: Graphical Analytics & Data Grid */}
          <div className="lg:col-span-2 space-y-6">
            {/* Graphical Data Visualization Component */}
            <MasteryCharts items={items} overallMPS={calculatedOverallMPS} />

            {/* Filter Tabs & Add Item Controls */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      activeTab === 'all' ? 'bg-[#004A83] text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All ({items.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('most_mastered')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      activeTab === 'most_mastered' ? 'bg-emerald-700 text-white shadow-sm' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    Most Mastered ({mostMasteredCount})
                  </button>
                  <button
                    onClick={() => setActiveTab('least_mastered')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      activeTab === 'least_mastered' ? 'bg-rose-700 text-white shadow-sm' : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
                    }`}
                  >
                    Least Mastered ({leastMasteredCount})
                  </button>
                </div>

                <button
                  onClick={handleAddItem}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1 active:scale-95 cursor-pointer"
                >
                  + Add Competency
                </button>
              </div>

              {/* Enhanced Data Table Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 uppercase text-[10px] font-bold border-b border-slate-200">
                      <th className="p-2.5 w-8 text-center">Rank</th>
                      <th className="p-2.5 w-20">Code</th>
                      <th className="p-2.5 min-w-[180px]">Learning Competency & Placement</th>
                      <th className="p-2.5 w-16 text-center">Test Items</th>
                      <th className="p-2.5 w-28 text-center">Correct / Total Possible</th>
                      <th className="p-2.5 w-16 text-center">MPS (%)</th>
                      <th className="p-2.5 w-20 text-center">Category</th>
                      <th className="p-2.5 min-w-[180px]">Action Plan / Intervention</th>
                      <th className="p-2.5 w-8 text-center">✕</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-slate-800">
                    {filteredItems.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center py-8 text-slate-400 italic text-xs">
                          No competencies found in this view. Click "+ Add Competency" or import a TOS file.
                        </td>
                      </tr>
                    ) : (
                      filteredItems.map((item, idx) => {
                        const totalPossible = totalStudents * (item.totalItems || 1);
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="p-2 text-center font-bold text-slate-500">{item.rank || idx + 1}</td>
                            <td className="p-2">
                              <input
                                type="text"
                                value={item.code || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setItems(items.map((i) => (i.id === item.id ? { ...i, code: val } : i)));
                                }}
                                className="w-full p-1 border border-slate-200 rounded font-mono text-[11px] font-bold text-slate-800"
                              />
                            </td>
                            <td className="p-2 space-y-1">
                              <textarea
                                rows={2}
                                value={item.description}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setItems(items.map((i) => (i.id === item.id ? { ...i, description: val } : i)));
                                }}
                                className="w-full p-1 border border-slate-200 rounded text-xs leading-tight text-slate-800"
                              />
                              <div className="flex gap-2 text-[10px]">
                                <input
                                  type="text"
                                  placeholder="Placement e.g. Items 1-5"
                                  value={item.itemNumbers || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setItems(items.map((i) => (i.id === item.id ? { ...i, itemNumbers: val } : i)));
                                  }}
                                  className="p-1 border border-slate-200 rounded text-[10px] text-slate-600 flex-1"
                                />
                                <select
                                  value={item.cognitiveDomain || 'Understanding'}
                                  onChange={(e) => {
                                    const val = e.target.value as any;
                                    setItems(items.map((i) => (i.id === item.id ? { ...i, cognitiveDomain: val } : i)));
                                  }}
                                  className="p-1 border border-slate-200 rounded text-[10px] font-bold text-slate-700 bg-white"
                                >
                                  <option value="Remembering">Remembering</option>
                                  <option value="Understanding">Understanding</option>
                                  <option value="Applying">Applying</option>
                                  <option value="Analyzing">Analyzing</option>
                                  <option value="Evaluating">Evaluating</option>
                                  <option value="Creating">Creating</option>
                                </select>
                              </div>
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
                                className="w-12 p-1 border border-slate-200 rounded text-center text-xs font-bold"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <input
                                  type="number"
                                  value={item.correctAnswers}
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
                                  className="w-14 p-1 border border-slate-200 rounded text-center text-xs font-bold text-slate-900"
                                />
                                <span className="text-slate-400">/</span>
                                <span className="text-slate-600 font-bold text-[11px]" title="Total Possible Points (Students × Items)">
                                  {totalPossible}
                                </span>
                              </div>
                            </td>
                            <td className="p-2 text-center font-black text-xs">
                              <span className={item.mps >= 80 ? 'text-emerald-700' : item.mps < 75 ? 'text-rose-700' : 'text-amber-700'}>
                                {item.mps.toFixed(1)}%
                              </span>
                            </td>
                            <td className="p-2 text-center">
                              {item.category === 'most_mastered' && (
                                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                                  Most Mastered
                                </span>
                              )}
                              {item.category === 'least_mastered' && (
                                <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-300">
                                  Least Mastered
                                </span>
                              )}
                              {item.category === 'average' && (
                                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300">
                                  Average
                                </span>
                              )}
                            </td>
                            <td className="p-2">
                              <textarea
                                rows={2}
                                value={item.interventionPlan}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setItems(items.map((i) => (i.id === item.id ? { ...i, interventionPlan: val } : i)));
                                }}
                                className="w-full p-1 border border-slate-200 rounded text-[11px] leading-tight text-slate-800"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className="text-rose-500 hover:text-rose-700 p-1 font-bold text-xs"
                                title="Delete Row"
                              >
                                ✕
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

            {/* Saved Reports History Table */}
            {savedReports.length > 0 && (
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-3">
                <h3 className="font-bold text-gray-800 text-xs uppercase tracking-wide">Saved Competency Reports in Browser</h3>
                <div className="space-y-2">
                  {savedReports.map((rep) => (
                    <div key={rep.id} className="p-3 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50 text-xs">
                      <div>
                        <p className="font-bold text-slate-800">{rep.subject} — {rep.term}</p>
                        <p className="text-[10px] text-slate-500">
                          {rep.examName} • Overall MPS: <span className="font-bold text-emerald-700">{rep.overallMPS?.toFixed(1)}%</span> • {new Date(rep.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            setActiveReport(rep);
                            setSubject(rep.subject);
                            setGradeLevelSection(rep.gradeLevelSection);
                            setTrackPathway(rep.trackPathway);
                            setTerm(rep.term);
                            setExamName(rep.examName);
                            setTeacherName(rep.teacherName);
                            setItems(rep.items);
                          }}
                          className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1 rounded font-bold text-[11px]"
                        >
                          Open
                        </button>
                        <button
                          onClick={() => handleDeleteReport(rep.id)}
                          className="bg-rose-50 text-rose-700 hover:bg-rose-100 px-2.5 py-1 rounded font-bold text-[11px]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
