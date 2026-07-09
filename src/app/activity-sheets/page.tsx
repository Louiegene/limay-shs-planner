'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface SavedLessonPlan {
  id: string;
  lesson_title: string;
  subject_name: string;
  created_at: string;
  lesson_data: any;
}

export default function ActivitySheetsPage() {
  const [savedPlans, setSavedPlans] = useState<SavedLessonPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [sheetType, setSheetType] = useState<'worksheet' | 'activity' | 'performance' | 'quiz' | 'summative' | 'term_exam'>('worksheet');
  const [quizFormat, setQuizFormat] = useState<string>('multiple_choice');
  const [quizItems, setQuizItems] = useState<number>(10);
  const [targetSession, setTargetSession] = useState<string>('all');
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [generatedContent, setGeneratedContent] = useState<string>('');

  // API Config State
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash-lite');

  const isCancelledRef = useRef(false);

  // Load saved plans and API config from localStorage on mount
  useEffect(() => {
    fetchSavedPlans();
    
    const savedKey = localStorage.getItem('gemini_api_key');
    const defaultKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (savedKey) {
      setApiKey(savedKey);
    } else if (defaultKey && defaultKey !== 'placeholder-key') {
      setApiKey(defaultKey);
    }

    const savedModel = localStorage.getItem('gemini_model');
    if (savedModel) {
      setSelectedModel(savedModel);
    }
  }, []);

  const fetchSavedPlans = () => {
    try {
      const savedPlansStr = localStorage.getItem('drafted_lesson_plans') || '[]';
      const plans = JSON.parse(savedPlansStr);
      plans.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setSavedPlans(plans);
    } catch (err) {
      console.error('Failed to load saved plans:', err);
    }
  };

  const handleSelectPlan = (id: string) => {
    setSelectedPlanId(id);
    if (!id) {
      setSelectedPlan(null);
      return;
    }
    const plan = savedPlans.find((p) => p.id === id);
    if (plan) {
      setSelectedPlan(plan.lesson_data);
      setMessage(null);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.name.endsWith('.pdf')) {
      setPdfFile(file);
      setSelectedPlan(null);
      setSelectedPlanId('pdf-uploaded');
      setMessage({ type: 'success', text: `Loaded PDF file: ${file.name}. Ready to draft sheets.` });
      return;
    }

    if (!file.name.endsWith('.json')) {
      setMessage({ type: 'error', text: 'Please upload a valid lesson plan .json or .pdf file.' });
      return;
    }

    try {
      setPdfFile(null);
      const text = await file.text();
      const planData = JSON.parse(text);
      if (!planData.header || !planData.session_matrix) {
        throw new Error('Invalid ILAW lesson plan format. Must contain header and session matrix.');
      }
      setSelectedPlan(planData);
      setSelectedPlanId('uploaded');
      setMessage({ type: 'success', text: `Successfully loaded uploaded lesson plan: ${planData.header.lesson_title || 'Untitled'}` });
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Failed to parse uploaded file: ${err.message}` });
    }
  };

  const handleGenerateSheets = async () => {
    if (!selectedPlan && !pdfFile) return;

    let activeApiKey = apiKey || localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (activeApiKey === 'placeholder-key') activeApiKey = '';
    if (!activeApiKey) {
      setMessage({ type: 'error', text: 'Gemini API Key is missing! Please configure it on this page or in Settings first.' });
      return;
    }

    setGenerating(true);
    setProgress(15);
    setStatusText('Reviewing lesson plan details...');
    isCancelledRef.current = false;
    setGeneratedContent('');

    try {
      let promptText = '';
      const contents: any[] = [];
      
      const sheetTypeName = 
        sheetType === 'worksheet' ? 'Student Worksheet (Formative Practice)' :
        sheetType === 'activity' ? 'Activity Sheet (Active Learning Exercise)' :
        sheetType === 'performance' ? 'Performance Task & Rubric' :
        sheetType === 'quiz' ? `Student Quiz (${quizFormat.replace('_', ' ')} - ${quizItems} items)` :
        sheetType === 'summative' ? 'Summative Examination with Table of Specifications (TOS)' :
        'Quarterly/Term Examination with Table of Specifications (TOS)';

      let promptInstructions = '';
      if (sheetType === 'quiz') {
        promptInstructions = `
          Draft a highly structured, classroom-ready Student Quiz under the DepEd curriculum guidelines.
          Quiz Configuration:
          - Format: ${quizFormat.replace('_', ' ')}
          - Number of Items: ${quizItems} items
          - Target Session Competencies: ${targetSession === 'all' ? 'All sessions in the lesson plan' : `Session ${targetSession}`}
          
          Include:
          1. Student Header (Limay SHS logo text header, Subject Name, Quiz Title, Student Name and Date fields).
          2. Explicit list of quiz instructions/directions.
          3. ${quizItems} quiz items. Make them challenging and standard-aligned.
          4. A complete Answer Key at the very bottom.
        `;
      } else if (sheetType === 'summative' || sheetType === 'term_exam') {
        promptInstructions = `
          Draft a highly structured, official DepEd classroom exam matching the standard DepEd format.
          Exam Type: ${sheetType === 'summative' ? 'Summative Examination' : 'Quarterly/Term Examination'}
          
          Include:
          1. Student Header (Limay SHS official heading text, Subject Name, Exam Title, Student Name, Section, and Date fields).
          2. **Table of Specifications (TOS)** in table format:
             - Columns:
               - Learning Competencies / Objectives
               - Hours/Days Taught
               - Weight (%)
               - No. of Items
               - Cognitive Process Dimensions (Remembering, Understanding, Applying, Analyzing, Evaluating, Creating)
               - Item Placement
             - Ensure totals row at the bottom sums to 100% and matching item count.
          3. The actual examination questions representing this TOS. Create a mix of Multiple Choice (A, B, C, D) and matching type or identification items. Include clear directions for each section.
          4. A complete Answer Key at the very bottom.
        `;
      } else {
        promptInstructions = `
          Draft a highly structured, classroom-ready ${sheetTypeName} for ${targetSession === 'all' ? 'ALL active sessions in the lesson plan sequentially' : `Session ${targetSession} only`}.
          
          Academic Instructions context:
          - For each session sheet, include a student header (Limay SHS logo text header, Subject Name, Title, Student Name and Date fields).
          - Outline the learning objectives derived from this session's matrix.
          - Create a "Quick Key Concepts Summary" box detailing core terms/principles.
          - Define specific, engaging exercises:
            - If Worksheet: Create multi-level exercises, short quizzes, definition problems, or matching activities.
            - If Activity Sheet: Detail structured collaborative tasks, discussion prompts, or graphic organizers.
            - If Performance Task: Specify the hands-on creation steps, safety instructions, required tools, and a clear rating rubric table (Criteria, Points, Description).
          - Add a brief student "Reflection / Self-Check" (e.g. 'How confident are you with this lesson? What challenges did you face?').
        `;
      }

      if (pdfFile) {
        setProgress(20);
        setStatusText('Reading PDF file...');
        const pdfBase64 = await fileToBase64(pdfFile);
        contents.push({
          inlineData: {
            data: pdfBase64,
            mimeType: 'application/pdf'
          }
        });
        
        promptText = `
          You are an expert Senior High School teacher and learning designer.
          Attached is the ILAW Daily Lesson Plan PDF.
          
          Task:
          ${promptInstructions}
          
          Important formatting rule:
          - Return output using clean, beautiful Markdown.
          - Separate pages or sections with a clear horizontal rule '---'.
          - Write directly for the students to print and fill out. Do not include markdown code block wrapping around the entire text.
        `;
      } else {
        promptText = `
          You are an expert Senior High School teacher and learning designer.
          Attached is the ILAW Daily Lesson Plan details:
          
          Subject: ${selectedPlan.header?.learning_area || 'General'}
          Lesson Title: ${selectedPlan.header?.lesson_title || 'General Lesson'}
          Grade Level: ${selectedPlan.header?.grade_level_section || 'SHS'}
          Learning Competency: ${selectedPlan.intentions?.curriculum_standards?.learning_competency || 'DepEd competencies.'}
          
          Task:
          ${promptInstructions}
          
          Important formatting rule:
          - Return output using clean, beautiful Markdown.
          - Separate pages or sections with a clear horizontal rule '---'.
          - Write directly for the students to print and fill out. Do not include markdown code block wrapping around the entire text.
        `;
      }

      contents.unshift(promptText);

      if (isCancelledRef.current) return;
      setProgress(40);
      setStatusText('Initiating Gemini AI generation...');

      const genAI = new GoogleGenerativeAI(activeApiKey);
      const activeModelName = selectedModel || localStorage.getItem('gemini_model') || 'gemini-1.5-flash';
      const modelsToTry = Array.from(new Set([
        activeModelName,
        'gemini-2.5-flash',
        'gemini-1.5-flash',
        'gemini-2.0-flash',
        'gemini-1.5-pro',
        'gemini-3-flash-preview'
      ]));

      let result = null;
      let lastError = null;
      for (const mName of modelsToTry) {
        if (isCancelledRef.current) return;
        const apiModelName = mName === 'gemini-3-flash' ? 'gemini-3-flash-preview' : mName;
        try {
          const model = genAI.getGenerativeModel({ model: apiModelName });
          setStatusText(`Drafting sheets using ${mName}...`);
          result = await model.generateContent(contents);
          break;
        } catch (err: any) {
          console.warn(`Activity Sheet generation failed with model ${mName}, trying next...`, err);
          lastError = err;
        }
      }
      if (!result) throw lastError || new Error('All models failed');

      if (isCancelledRef.current) return;
      setProgress(85);
      setStatusText('Formatting generated sheets...');

      const responseText = result.response.text();
      setGeneratedContent(responseText);
      setProgress(100);
      setStatusText('Activity Sheets Drafted!');
      setMessage({ type: 'success', text: 'Successfully generated sheets. Preview and print below!' });
    } catch (err: any) {
      console.error(err);
      if (isCancelledRef.current) return;
      setMessage({ type: 'error', text: `Failed to generate: ${err.message}` });
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    if (!generatedContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups to print the sheets.');
      return;
    }

    const htmlContent = parseMarkdownToHtml(generatedContent);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ILAW Generated Sheets</title>
          <style>
            body {
              font-family: 'Times New Roman', Times, serif;
              padding: 20px;
              color: #1a202c;
              line-height: 1.6;
              font-size: 11pt;
            }
            .print-title {
              color: #004A83;
              text-align: center;
              border-bottom: 2.5px solid #004A83;
              padding-bottom: 6px;
              font-size: 18pt;
              font-weight: 800;
              margin-top: 0;
              margin-bottom: 15px;
              font-family: Arial, Helvetica, sans-serif;
              text-transform: uppercase;
            }
            .print-section {
              color: #22543D;
              border-bottom: 1.5px solid #718096;
              padding-bottom: 4px;
              font-size: 13pt;
              font-weight: 700;
              margin-top: 25px;
              margin-bottom: 10px;
              font-family: Arial, Helvetica, sans-serif;
            }
            .print-subtitle {
              color: #2D3748;
              font-size: 11pt;
              font-weight: 700;
              margin-top: 15px;
              margin-bottom: 5px;
              font-family: Arial, Helvetica, sans-serif;
            }
            .print-subsubtitle {
              color: #4A5568;
              font-size: 10pt;
              font-weight: 700;
              margin-top: 12px;
              margin-bottom: 4px;
              font-family: Arial, Helvetica, sans-serif;
            }
            .print-p {
              margin-top: 0;
              margin-bottom: 10px;
              text-align: justify;
            }
            .print-list {
              list-style-type: disc;
              padding-left: 20px;
              margin-top: 0;
              margin-bottom: 10px;
            }
            .print-list-ordered {
              list-style-type: decimal;
              padding-left: 20px;
              margin-top: 0;
              margin-bottom: 10px;
            }
            .list-item-bullet, .list-item-order {
              margin-bottom: 4px;
            }
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 12px;
              margin-bottom: 12px;
              font-size: 9.5pt;
            }
            .print-th, .print-td {
              border: 1px solid #718096;
              padding: 6px 8px;
              text-align: left;
            }
            .print-th {
              background-color: #f7fafc;
              font-weight: bold;
              text-align: center;
              font-family: Arial, Helvetica, sans-serif;
            }
            .page-break {
              page-break-before: always;
              margin-top: 40px;
              border-top: 2px dashed #cbd5e0;
              padding-top: 20px;
            }
            @media print {
              body {
                padding: 0;
                margin: 0;
              }
              .page-break {
                border-top: none;
                padding-top: 0;
              }
              @page {
                size: 8.5in 13in;
                margin: 0.5in;
              }
            }
          </style>
        </head>
        <body>
          <p style="text-align: center; font-style: italic; font-size: 9px; margin-bottom: 20px; color: #718096;">
            Generated via AI ILAW Lesson Planner • Department of Education
          </p>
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

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* Premium Header Banner */}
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
        <header className="text-center space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#004A83] uppercase drop-shadow-sm sm:text-5xl flex items-center justify-center gap-3">
            Create Activity & Worksheets
            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-250 normal-case tracking-normal">Preview</span>
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed">
            Generate student worksheets, classroom active activity sheets, or laboratory performance tasks aligned with your drafted ILAW lesson plan. <span className="text-amber-700/80 font-medium italic block mt-1">(Under development: this feature may generate inaccurate output)</span>
          </p>
          <div className="w-24 h-1 bg-[#004A83] mx-auto rounded-full mt-4"></div>
        </header>

        {/* New Features & Disclaimer Alert Box */}
        <div className="bg-[#004A83]/5 border border-[#004A83]/20 rounded-xl p-5 space-y-2 text-xs text-gray-700 animate-fadeIn">
          <div className="flex items-center gap-2 text-[#004A83] font-bold uppercase tracking-wider text-[11px]">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-505"></span>
            </span>
            🚀 New Feature: Direct PDF Processing & Live Document Previews
          </div>
          <p className="leading-relaxed">
            <strong>What's New:</strong> You can now upload complete ILAW Lesson Plans in <strong>PDF format</strong> directly! The system will automatically extract and structure your lesson data.
          </p>
          <p className="leading-relaxed text-gray-500 italic">
            <strong>Disclaimer:</strong> This tool uses generative AI to draft student activities, quizzes, and exams based on your lesson plan content. It summarises, reformats, and structures materials dynamically according to DepEd guidelines without copying raw bulk paragraphs directly. Please review generated previews prior to printing.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-800 border-b pb-2">Select ILAW Lesson Plan</h2>

            {/* Selection Options */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                Option A: Choose from Drafted Plans ({savedPlans.length})
              </label>
              <select
                value={selectedPlanId}
                onChange={(e) => handleSelectPlan(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-gray-800 font-medium bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              >
                <option value="">-- Choose saved plan --</option>
                {savedPlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.lesson_title} ({p.subject_name})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="text-[10px] font-bold text-gray-400 uppercase">OR</span>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                Option B: Upload Lesson Plan File (.JSON or .PDF)
              </label>
              <input
                type="file"
                accept=".json,.pdf"
                onChange={handleFileUpload}
                className="w-full text-xs text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
              />
            </div>

            {/* Gemini API Configuration Block */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide border-b pb-2">Gemini API Configuration</h3>
              
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-[11px] font-semibold text-gray-600">Gemini API Key</label>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[9px] font-bold text-emerald-600 hover:text-emerald-700 underline"
                  >
                    Get Free Key
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => {
                      setApiKey(e.target.value);
                      localStorage.setItem('gemini_api_key', e.target.value);
                    }}
                    placeholder="Enter your Gemini API Key"
                    className="w-full p-2 border border-gray-300 rounded-lg text-xs bg-white pr-10 outline-none focus:ring-1 focus:ring-emerald-500 focus:border-transparent font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2 top-2 text-gray-400 hover:text-gray-600 text-[10px] font-bold cursor-pointer"
                  >
                    {showApiKey ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-gray-600">Gemini Model</label>
                <select
                  value={selectedModel}
                  onChange={(e) => {
                    setSelectedModel(e.target.value);
                    localStorage.setItem('gemini_model', e.target.value);
                  }}
                  className="w-full p-2 border border-gray-300 rounded-lg text-xs text-gray-800 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-transparent outline-none"
                >
                  <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite (Default / Fast)</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                  <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                  <option value="gemini-1.5-pro">gemini-1.5-pro (Creative / Broad)</option>
                  <option value="gemini-3-flash-preview">gemini-3-flash-preview</option>
                </select>
              </div>
            </div>

            {(selectedPlan || pdfFile) && (
              <>
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Configure Output Sheets</h3>
                  
                  {/* Sheet Type */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-gray-600">Choose Sheet Format</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSheetType('worksheet')}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          sheetType === 'worksheet' 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800' 
                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        📚 Worksheet
                      </button>
                      <button
                        type="button"
                        onClick={() => setSheetType('activity')}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          sheetType === 'activity' 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800' 
                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        🧩 Activity Sheet
                      </button>
                      <button
                        type="button"
                        onClick={() => setSheetType('performance')}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          sheetType === 'performance' 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800' 
                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        ⚡ Perf. Task
                      </button>
                      <button
                        type="button"
                        onClick={() => setSheetType('quiz')}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          sheetType === 'quiz' 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800' 
                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        📝 Quiz
                      </button>
                      <button
                        type="button"
                        onClick={() => setSheetType('summative')}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          sheetType === 'summative' 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800' 
                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        📊 Summative
                      </button>
                      <button
                        type="button"
                        onClick={() => setSheetType('term_exam')}
                        className={`p-2 rounded-lg border text-xs font-bold transition-all ${
                          sheetType === 'term_exam' 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800' 
                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-600'
                        }`}
                      >
                        🏛️ Term Exam
                      </button>
                    </div>
                  </div>

                  {/* Quiz Configuration (Conditional) */}
                  {sheetType === 'quiz' && (
                    <div className="space-y-3 p-3 bg-slate-50 rounded-lg border border-gray-150 animate-fadeIn">
                      <h4 className="text-[11px] font-bold text-gray-700 uppercase tracking-wide">Quiz Settings</h4>
                      
                      <div className="space-y-1">
                        <label className="block text-[10px] font-semibold text-gray-500">Quiz Format</label>
                        <select
                          value={quizFormat}
                          onChange={(e) => setQuizFormat(e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-lg text-xs text-gray-800 bg-white"
                        >
                          <option value="multiple_choice">Multiple Choice (A, B, C, D)</option>
                          <option value="fill_in_blanks">Fill in the Blanks</option>
                          <option value="identification">Identification</option>
                          <option value="true_false">True or False</option>
                          <option value="essay">Short Essay / Discussion</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-semibold text-gray-500">Number of Items</label>
                        <select
                          value={quizItems}
                          onChange={(e) => setQuizItems(Number(e.target.value))}
                          className="w-full p-2 border border-gray-300 rounded-lg text-xs text-gray-800 bg-white"
                        >
                          <option value={5}>5 items</option>
                          <option value={10}>10 items</option>
                          <option value={15}>15 items</option>
                          <option value={20}>20 items</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Target Session (Conditional) */}
                  {sheetType !== 'summative' && sheetType !== 'term_exam' && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold text-gray-600">Target Session Column</label>
                      <select
                        value={targetSession}
                        onChange={(e) => setTargetSession(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg text-xs text-gray-800 bg-white"
                      >
                        <option value="all">Generate for ALL sessions</option>
                        <option value="1">Session 1 only</option>
                        <option value="2">Session 2 only</option>
                        <option value="3">Session 3 only</option>
                        <option value="4">Session 4 (Remediation/Enrichment) only</option>
                      </select>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleGenerateSheets}
                  disabled={generating}
                  className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors active:scale-95 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                  {generating ? (
                    sheetType === 'worksheet' ? 'Drafting Student Worksheet...' :
                    sheetType === 'activity' ? 'Drafting Activity Sheet...' :
                    sheetType === 'performance' ? 'Drafting Performance Task...' :
                    sheetType === 'quiz' ? 'Drafting Student Quiz...' :
                    sheetType === 'summative' ? 'Generating Summative Exam...' :
                    'Generating Term Exam...'
                  ) : (
                    sheetType === 'worksheet' ? 'Draft Student Worksheet' :
                    sheetType === 'activity' ? 'Draft Activity Sheet' :
                    sheetType === 'performance' ? 'Draft Performance Task' :
                    sheetType === 'quiz' ? 'Draft Student Quiz' :
                    sheetType === 'summative' ? 'Generate Summative Exam' :
                    'Generate Term Exam'
                  )}
                </button>
              </>
            )}

            {message && (
              <div className={`p-4 rounded-xl text-xs border ${
                message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700 font-medium' : 
                message.type === 'error' ? 'bg-red-50 border-red-200 text-red-700 font-medium' :
                'bg-blue-50 border-blue-200 text-blue-700 animate-pulse'
              }`}>
                {message.text}
              </div>
            )}
          </div>

          {/* List and Details Column */}
          <div className="lg:col-span-2 space-y-6">
            {selectedPlan && (
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide border-b pb-2">Active Plan Details</h3>
                <div className="text-xs space-y-2 text-gray-700">
                  <p><strong>Lesson Title:</strong> {selectedPlan.header?.lesson_title || 'Untitled'}</p>
                  <p><strong>Learning Area:</strong> {selectedPlan.header?.learning_area || 'General'}</p>
                  <p><strong>Grade Level & Section:</strong> {selectedPlan.header?.grade_level_section || 'N/A'}</p>
                  <p><strong>Prepared by:</strong> {selectedPlan.header?.teachers || 'N/A'}</p>
                </div>
              </div>
            )}

            {pdfFile && (
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide border-b pb-2">Active PDF Details</h3>
                <div className="text-xs space-y-2 text-gray-700">
                  <p><strong>File Name:</strong> {pdfFile.name}</p>
                  <p><strong>File Size:</strong> {(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  <p><strong>Status:</strong> Ready to generate sheets.</p>
                </div>
              </div>
            )}

            {!generatedContent && (
              <div className="bg-white rounded-xl p-16 border-2 border-dashed border-slate-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
                <div className="bg-blue-50 p-4 rounded-full shadow-sm text-[#004A83]">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-700">No Activity Sheets Drafted</h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 leading-normal">
                    Select a generated lesson plan, choose a worksheet/activity type, and hit **Draft Worksheet** to see the interactive student material loaded here.
                  </p>
                </div>
              </div>
            )}

        {/* Preview Output Section */}
        {generatedContent && (
          <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">Drafted Materials Preview</h3>
                <p className="text-xs text-gray-500">Drafted client-side using Gemini AI model</p>
              </div>
              <button
                onClick={handlePrint}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2.5 px-4 rounded-lg shadow-sm text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.82l-.24-2.128A3.375 3.375 0 0 1 9.8 8.358h4.4a3.375 3.375 0 0 1 3.32 3.334l-.24 2.128M12 18.75V3M8.25 15h7.5M12 18.75c-2.071 0-3.75-1.679-3.75-3.75v0c0-2.071 1.679-3.75 3.75-3.75h0c2.071 0 3.75 1.679 3.75 3.75v0c0 2.071-1.679 3.75-3.75 3.75Z" />
                </svg>
                Print / Download PDF
              </button>
            </div>
            
            {/* Render Preview (Formatted HTML representation) */}
            <div>
              <style dangerouslySetInnerHTML={{ __html: `
                .print-preview-container .print-title {
                  color: #004A83;
                  text-align: center;
                  border-bottom: 2px solid #004A83;
                  padding-bottom: 8px;
                  font-size: 16pt;
                  font-weight: 850;
                  margin-top: 0;
                  margin-bottom: 15px;
                  font-family: ui-sans-serif, system-ui, sans-serif;
                  text-transform: uppercase;
                }
                .print-preview-container .print-section {
                  color: #22543D;
                  border-bottom: 1.5px solid #e2e8f0;
                  padding-bottom: 4px;
                  font-size: 12pt;
                  font-weight: 700;
                  margin-top: 20px;
                  margin-bottom: 10px;
                  font-family: ui-sans-serif, system-ui, sans-serif;
                }
                .print-preview-container .print-subtitle {
                  color: #2D3748;
                  font-size: 10.5pt;
                  font-weight: 700;
                  margin-top: 12px;
                  margin-bottom: 4px;
                  font-family: ui-sans-serif, system-ui, sans-serif;
                }
                .print-preview-container .print-subsubtitle {
                  color: #4A5568;
                  font-size: 9.5pt;
                  font-weight: 700;
                  margin-top: 10px;
                  margin-bottom: 3px;
                  font-family: ui-sans-serif, system-ui, sans-serif;
                }
                .print-preview-container .print-p {
                  margin-top: 0;
                  margin-bottom: 8px;
                  line-height: 1.6;
                  text-align: justify;
                }
                .print-preview-container .print-list {
                  list-style-type: disc;
                  padding-left: 20px;
                  margin-top: 0;
                  margin-bottom: 8px;
                }
                .print-preview-container .print-list-ordered {
                  list-style-type: decimal;
                  padding-left: 20px;
                  margin-top: 0;
                  margin-bottom: 8px;
                }
                .print-preview-container .list-item-bullet,
                .print-preview-container .list-item-order {
                  margin-bottom: 3px;
                }
                .print-preview-container .print-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-top: 10px;
                  margin-bottom: 10px;
                  font-size: 9pt;
                }
                .print-preview-container .print-th,
                .print-preview-container .print-td {
                  border: 1px solid #cbd5e0;
                  padding: 6px 8px;
                  text-align: left;
                }
                .print-preview-container .print-th {
                  background-color: #f7fafc;
                  font-weight: bold;
                  text-align: center;
                  font-family: ui-sans-serif, system-ui, sans-serif;
                }
                .print-preview-container .page-break {
                  border-top: 2px dashed #cbd5e0;
                  margin-top: 30px;
                  padding-top: 15px;
                }
              `}} />
              <div 
                className="print-preview-container text-sm text-gray-800 font-serif leading-relaxed max-h-[600px] overflow-y-auto bg-white p-8 rounded-lg border border-gray-200 shadow-sm"
                dangerouslySetInnerHTML={{ __html: parseMarkdownToHtml(generatedContent) }}
              />
            </div>
          </div>
        )}
      </div> {/* Closes right column lg:col-span-2 */}
    </div> {/* Closes grid grid-cols-1 lg:grid-cols-3 */}
  </div> {/* Closes main container max-w-[1600px] */}

      {/* Loading Modal Overlay */}
      {generating && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-slate-100 flex flex-col items-center text-center space-y-6">
            <div className="relative flex items-center justify-center w-24 h-24">
              <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-ping"></div>
              <div className="absolute inset-2 rounded-full border-4 border-emerald-500/20"></div>
              <div className="absolute inset-2 rounded-full border-4 border-transparent border-t-[#004A83] animate-spin"></div>
              <div className="relative bg-emerald-100 text-emerald-700 p-4 rounded-full shadow-inner animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-gray-800">
                {sheetType === 'worksheet' ? 'Drafting Student Worksheet' :
                 sheetType === 'activity' ? 'Drafting Activity Sheet' :
                 sheetType === 'performance' ? 'Drafting Performance Task' :
                 sheetType === 'quiz' ? 'Drafting Student Quiz' :
                 sheetType === 'summative' ? 'Generating Summative Exam' :
                 'Generating Term Exam'}
              </h3>
              <p className="text-sm text-gray-500 min-h-[40px] px-2 leading-relaxed animate-pulse">
                {statusText}
              </p>
            </div>

            <div className="w-full space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-emerald-800">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#004A83] h-full rounded-full transition-all duration-300 ease-out" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  isCancelledRef.current = true;
                  setGenerating(false);
                  setMessage({ type: 'error', text: 'Generation was cancelled by the user.' });
                }}
                className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 border border-rose-200 transition-colors font-bold text-xs py-2.5 px-4 rounded-lg shadow-sm active:scale-95 cursor-pointer"
              >
                Cancel Drafting
              </button>
            </div>
            
            <p className="text-[10px] text-gray-400 italic">
              ILAW Materials Studio • Client-side Gemini processing
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

function parseMarkdownToHtml(markdown: string): string {
  if (!markdown) return '';

  let html = markdown;

  // Escape basic tags to avoid HTML issues but keep format safe
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Parse Tables
  const lines = html.split('\n');
  let inTable = false;
  let tableRows: string[] = [];
  const processedLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      tableRows.push(line);
    } else {
      if (inTable) {
        processedLines.push(buildHtmlTable(tableRows));
        inTable = false;
      }
      processedLines.push(lines[i]);
    }
  }
  if (inTable) {
    processedLines.push(buildHtmlTable(tableRows));
  }
  html = processedLines.join('\n');

  // Headers
  html = html.replace(/^# (.*$)/gim, '<h1 class="print-title">$1</h1>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="print-section">$1</h2>');
  html = html.replace(/^### (.*$)/gim, '<h3 class="print-subtitle">$1</h3>');
  html = html.replace(/^#### (.*$)/gim, '<h4 class="print-subsubtitle">$1</h4>');

  // Bold / Italic
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

  // Lists (unordered list)
  html = html.replace(/^\s*[-*+]\s+(.*$)/gim, '<li class="list-item-bullet">$1</li>');
  html = html.replace(/(<li class="list-item-bullet">.*<\/li>)\n?(?!<li class="list-item-bullet">)/g, '$1</ul>');
  html = html.replace(/(?<!<\/ul>\n?)(<li class="list-item-bullet">)/g, '<ul class="print-list">$1');

  // Ordered list
  html = html.replace(/^\s*\d+\.\s+(.*$)/gim, '<li class="list-item-order">$1</li>');
  html = html.replace(/(<li class="list-item-order">.*<\/li>)\n?(?!<li class="list-item-order">)/g, '$1</ol>');
  html = html.replace(/(?<!<\/ol>\n?)(<li class="list-item-order">)/g, '<ol class="print-list-ordered">$1');

  // Page Breaks
  html = html.replace(/---/g, '<div class="page-break"></div>');

  // Paragraphs
  const paragraphLines = html.split('\n');
  const finalHtmlLines = paragraphLines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<h') || trimmed.startsWith('<div') || trimmed.startsWith('<table') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol') || trimmed.startsWith('<li') || trimmed.startsWith('</ul') || trimmed.startsWith('</ol') || trimmed.startsWith('<tr') || trimmed.startsWith('</tr') || trimmed.startsWith('</td') || trimmed.startsWith('</th')) {
      return line;
    }
    return `<p class="print-p">${line}</p>`;
  });
  html = finalHtmlLines.join('\n');

  return html;
}

function buildHtmlTable(rows: string[]): string {
  if (rows.length === 0) return '';
  
  let tableHtml = '<table class="print-table">';
  let headerProcessed = false;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cols = row.split('|').map(c => c.trim()).filter((c, idx, arr) => idx > 0 && idx < arr.length - 1);
    
    const isSeparator = cols.every(c => /^:-*:$/.test(c) || /^-+$/.test(c));
    if (isSeparator) {
      continue;
    }

    tableHtml += '<tr>';
    for (let j = 0; j < cols.length; j++) {
      const colText = cols[j];
      if (!headerProcessed) {
        tableHtml += `<th class="print-th">${colText}</th>`;
      } else {
        tableHtml += `<td class="print-td">${colText}</td>`;
      }
    }
    tableHtml += '</tr>';

    if (cols.length > 0 && !isSeparator) {
      headerProcessed = true;
    }
  }

  tableHtml += '</table>';
  return tableHtml;
}
