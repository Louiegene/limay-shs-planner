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

export default function QuizMakerPage() {
  const [savedPlans, setSavedPlans] = useState<SavedLessonPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  
  // Quiz parameters state
  const [quizTitle, setQuizTitle] = useState<string>('First Summative Examination');
  const [quizFormat, setQuizFormat] = useState<string>('multiple_choice');
  const [quizItems, setQuizItems] = useState<number>(15);
  const [targetSession, setTargetSession] = useState<string>('all');
  const [easyPct, setEasyPct] = useState<number>(60);
  const [mediumPct, setMediumPct] = useState<number>(30);
  const [hardPct, setHardPct] = useState<number>(10);
  const [includeTOS, setIncludeTOS] = useState<boolean>(true);
  const [includeKey, setIncludeKey] = useState<boolean>(true);
  
  // Operational state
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
      setQuizTitle(`Summative Test: ${plan.lesson_title || 'General Lesson'}`);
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
      setMessage({ type: 'success', text: `Loaded PDF file: ${file.name}. Ready to generate quiz/exam.` });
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
      setQuizTitle(`Summative Test: ${planData.header.lesson_title || 'General Lesson'}`);
      setSelectedPlanId('uploaded');
      setMessage({ type: 'success', text: `Loaded uploaded lesson plan: ${planData.header.lesson_title || 'Untitled'}` });
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Failed to parse uploaded file: ${err.message}` });
    }
  };

  const handleGenerateQuiz = async () => {
    if (!selectedPlan && !pdfFile) {
      setMessage({ type: 'error', text: 'Please select a lesson plan or upload a PDF/JSON file first.' });
      return;
    }

    // Verify percentages sum to 100
    if (easyPct + mediumPct + hardPct !== 100) {
      setMessage({ type: 'error', text: `Cognitive level percentages must sum to exactly 100%. Currently: ${easyPct + mediumPct + hardPct}%` });
      return;
    }

    let activeApiKey = apiKey || localStorage.getItem('gemini_api_key') || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (activeApiKey === 'placeholder-key') activeApiKey = '';
    if (!activeApiKey) {
      setMessage({ type: 'error', text: 'Gemini API Key is missing! Please configure it on this page or in Settings first.' });
      return;
    }

    setGenerating(true);
    setProgress(15);
    setStatusText('Reviewing curriculum alignment objectives...');
    isCancelledRef.current = false;
    setGeneratedContent('');

    try {
      let promptText = '';
      const contents: any[] = [];

      const promptInstructions = `
        You are a highly experienced Senior High School master teacher and test designer under the Department of Education (DepEd), division of Bataan, Philippines.
        Your task is to draft an official, classroom-ready examination paper.
        
        Exam Details:
        - Subject / Learning Area: ${selectedPlan?.header?.learning_area || 'General'}
        - Exam Title: ${quizTitle}
        - Format: ${
          quizFormat === 'mixed' 
            ? 'Mixed Format (comprising distinct sections: Part I Multiple Choice, Part II Matching Type, Part III Identification)' 
            : quizFormat.replace('_', ' ')
        }
        - Number of Items: ${quizItems} items
        - Difficulty Distribution: Easy (Remembering/Understanding): ${easyPct}%, Medium (Applying/Analyzing): ${mediumPct}%, Hard (Evaluating/Creating): ${hardPct}%
        - Target Content: Based on the provided lesson plan${targetSession === 'all' ? ' for all sessions' : ` for Session ${targetSession}`}
        
        Write directly for the students to print and fill out. Output must be in clean, well-formatted Markdown.
        
        Structure your output precisely in this order:
        
        1. **OFFICIAL EXAMINATION HEADER**:
           - Centered header text:
             ### REPUBLIC OF THE PHILIPPINES
             ### DEPARTMENT OF EDUCATION
             ### REGION III - CENTRAL LUZON
             ### SCHOOLS DIVISION OF BATAAN
             ### LIMAY SENIOR HIGH SCHOOL
             ### Limay, Bataan
           - A horizontal line divider (---).
           - Title in bold: **${quizTitle}**
           - Table/fields for: Student Name, Grade & Section, Date, Score.
           - General Directions: Add short, realistic examination instructions.
           
        ${includeTOS ? `
        2. **TABLE OF SPECIFICATIONS (TOS)** (Rendered as a markdown table):
           - Columns: | Learning Competency / Objective | Hours/Days Taught | Weight (%) | No. of Items | Remembering/Understanding | Applying/Analyzing | Evaluating/Creating | Item Placement |
           - Keep it mathematically coherent. The items count must sum to exactly ${quizItems}. The hours column should reflect typical sessions (${targetSession === 'all' ? (selectedPlan?.header?.no_of_sessions || 4) : 1} hour(s)).` : ''}
           
        3. **THE QUESTIONS SECTION**:
           - Print explicit instructions for each question type.
           - All questions must be numbered sequentially from 1 to ${quizItems}.
           - For Multiple Choice: provide 4 choices labeled A, B, C, D on separate lines.
           - For True/False: clear, curriculum-aligned statements.
           - For Identification: descriptive sentences with a blank space or a clear question prompt.
           - For Matching Type: two columns (Column A for descriptions, Column B for terms).
           - For Mixed format: Divide the ${quizItems} items proportionally among Multiple Choice (Part I), Matching Type (Part II), and Identification (Part III). Ensure numbering is consecutive (1 to ${quizItems}).
             
        ${includeKey ? `
        4. **ANSWER KEY SECTION**:
           - Separated from the exam by a horizontal rule '---'.
           - Centered title: "ANSWER KEY & EXPLANATIONS"
           - Provide the correct answer for each item, followed by a brief 1-sentence pedagogical explanation or rationale referencing the lesson plan objectives.` : ''}
      `;

      if (pdfFile) {
        setProgress(25);
        setStatusText('Reading uploaded PDF contents...');
        const pdfBase64 = await fileToBase64(pdfFile);
        contents.push({
          inlineData: {
            data: pdfBase64,
            mimeType: 'application/pdf'
          }
        });
        
        promptText = `
          Attached is the ILAW Daily Lesson Plan PDF.
          
          Task:
          ${promptInstructions}
          
          Formatting Rule:
          - Do not enclose your entire output in a markdown block code (e.g. \`\`\`markdown ... \`\`\`). Write the raw markdown directly.
        `;
      } else {
        promptText = `
          Attached is the ILAW Daily Lesson Plan details:
          
          Subject: ${selectedPlan.header?.learning_area || 'General'}
          Lesson Title: ${selectedPlan.header?.lesson_title || 'General Lesson'}
          Grade Level: ${selectedPlan.header?.grade_level_section || 'SHS'}
          Learning Competency: ${selectedPlan.intentions?.curriculum_standards?.learning_competency || 'DepEd competencies.'}
          
          Task:
          ${promptInstructions}
          
          Formatting Rule:
          - Do not enclose your entire output in a markdown block code (e.g. \`\`\`markdown ... \`\`\`). Write the raw markdown directly.
        `;
      }

      contents.unshift(promptText);

      if (isCancelledRef.current) return;
      setProgress(40);
      setStatusText('Drafting items & aligning cognitive levels...');

      const genAI = new GoogleGenerativeAI(activeApiKey);
      const model = genAI.getGenerativeModel({ model: selectedModel });
      
      setProgress(60);
      setStatusText('Generating Table of Specifications (TOS) & questions...');

      const result = await model.generateContent(contents);
      const responseText = result.response.text();

      if (isCancelledRef.current) return;
      setProgress(90);
      setStatusText('Formatting exam sheet...');
      
      setGeneratedContent(responseText);
      setProgress(100);
      setMessage({ type: 'success', text: `Successfully generated ${quizItems}-item exam: ${quizTitle}!` });
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Generation failed: ${err.message || err}` });
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    if (!generatedContent) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups for this website to print.');
      return;
    }

    const htmlContent = parseMarkdownToHtml(generatedContent);

    // Capture stylesheet links
    let stylesHtml = '';
    const styleElements = document.querySelectorAll('style, link[rel="stylesheet"]');
    styleElements.forEach(el => {
      stylesHtml += el.outerHTML;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${quizTitle || 'Exam'}</title>
          ${stylesHtml}
          <style>
            @page {
              size: portrait;
              margin: 0.5in;
            }
            @media print {
              body {
                background: white !important;
                color: black !important;
                padding: 0 !important;
                margin: 0 !important;
                font-family: 'Arial', sans-serif;
                font-size: 10pt;
                line-height: 1.3;
              }
              .no-print {
                display: none !important;
              }
              .page-break {
                page-break-before: always;
                margin-top: 20px;
              }
            }
            body {
              background-color: #f8fafc;
              margin: 0;
              padding: 40px;
              font-family: 'Arial', sans-serif;
            }
            .paper {
              background-color: white;
              padding: 40px;
              border: 1px solid #cbd5e1;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
              max-width: 800px;
              margin: 0 auto;
            }
            .print-title {
              font-size: 13pt;
              font-weight: bold;
              text-align: center;
              margin-top: 15px;
              margin-bottom: 5px;
              text-transform: uppercase;
            }
            .print-section {
              font-size: 11pt;
              font-weight: bold;
              margin-top: 15px;
              margin-bottom: 5px;
              text-transform: uppercase;
            }
            .print-subtitle {
              font-size: 10.5pt;
              font-weight: bold;
              margin-top: 10px;
              margin-bottom: 3px;
            }
            .print-subsubtitle {
              font-size: 10pt;
              font-weight: bold;
              margin-top: 8px;
              margin-bottom: 2px;
            }
            .print-p {
              margin: 0 0 8px 0;
              line-height: 1.3;
              font-size: 10pt;
            }
            .print-list {
              margin: 0 0 10px 0;
              padding-left: 20px;
              list-style-type: disc;
              font-size: 10pt;
            }
            .print-list-ordered {
              margin: 0 0 10px 0;
              padding-left: 20px;
              list-style-type: decimal;
              font-size: 10pt;
            }
            .list-item-bullet, .list-item-order {
              margin-bottom: 4px;
            }
            .page-break {
              border-top: 1px dashed #94a3b8;
              margin: 30px 0;
              text-align: center;
              position: relative;
            }
            .page-break::after {
              content: "PAGE BREAK / CUT HERE";
              font-size: 8px;
              color: #94a3b8;
              position: absolute;
              top: -6px;
              left: 50%;
              transform: translateX(-50%);
              background: white;
              padding: 0 8px;
              font-weight: bold;
            }
            .print-table {
              width: 100%;
              border-collapse: collapse;
              margin: 15px 0;
              font-size: 9.5pt;
            }
            .print-th {
              background-color: #f1f5f9;
              font-weight: bold;
              border: 1px solid #475569;
              padding: 6px;
              text-align: center;
            }
            .print-td {
              border: 1px solid #475569;
              padding: 6px;
            }
            .toolbar {
              position: sticky;
              top: 0;
              background-color: #065f46;
              color: white;
              padding: 12px 24px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              z-index: 1000;
              max-width: 800px;
              margin: 0 auto 15px auto;
              border-radius: 8px;
            }
            .print-btn {
              background-color: white;
              color: #065f46;
              border: none;
              padding: 8px 16px;
              border-radius: 6px;
              font-weight: bold;
              font-size: 12px;
              cursor: pointer;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
          </style>
        </head>
        <body>
          <div class="toolbar no-print">
            <div>
              <p style="margin:0; font-weight:bold; font-size:14px; text-transform:uppercase;">Quiz/Exam Paper Preview</p>
              <p style="margin:2px 0 0 0; font-size:10px; color:#a7f3d0;">DepEd Limay SHS Portrait Format</p>
            </div>
            <button onclick="window.print()" class="print-btn">Print Exam Document</button>
          </div>
          <div class="paper">
            ${htmlContent}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setMessage({ type: 'info', text: 'Exam content copied to clipboard!' });
    setTimeout(() => setMessage(null), 3500);
  };

  const saveSettings = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    localStorage.setItem('gemini_model', selectedModel);
    setMessage({ type: 'success', text: 'API settings saved to browser locally!' });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 pb-16">
      {/* Top Header Navigation */}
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

      <div className="max-w-[1600px] mx-auto px-6 py-10 space-y-8">
        {/* Page Title */}
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1E7E34] uppercase drop-shadow-sm sm:text-4xl">
            Quiz & Exam Maker
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 font-medium max-w-2xl mx-auto">
            Design highly aligned, curriculum-based student quizzes, summative exams, and term examinations from ILAW lesson plans using Gemini AI.
          </p>
          <div className="w-20 h-1 bg-[#1E7E34] mx-auto rounded-full mt-3"></div>
        </header>

        {/* Global Notifications */}
        {message && (
          <div className={`max-w-4xl mx-auto p-4 rounded-xl border flex items-center justify-between shadow-sm text-xs font-semibold transition-all ${
            message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
            message.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
            'bg-blue-50 border-blue-200 text-blue-800'
          }`}>
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)} className="text-gray-400 hover:text-gray-600">×</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* COLUMN 1 & 2: CONFIGURATION CONTROLS */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Gemini API Configurations */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b pb-2">
                ⚙️ API settings
              </h3>
              
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Gemini API Key</label>
                  <div className="relative">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:outline-none focus:border-emerald-500 font-mono text-[11px]"
                      placeholder="Paste AI Studio API Key..."
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-2.5 top-2.5 text-gray-450 hover:text-gray-600"
                    >
                      {showApiKey ? '👁️' : '🙈'}
                    </button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Model</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:outline-none focus:border-emerald-500 font-semibold"
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                    >
                      <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite</option>
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash (Thorough)</option>
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                    </select>
                  </div>
                  <button
                    onClick={saveSettings}
                    className="self-end bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold border border-emerald-250 py-2 px-3 rounded-lg cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>

            {/* Select/Upload Lesson Plan */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b pb-2">
                📂 Select Content Source
              </h3>
              
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Saved Lesson Plans</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:outline-none focus:border-emerald-500 font-semibold"
                    value={selectedPlanId}
                    onChange={(e) => handleSelectPlan(e.target.value)}
                  >
                    <option value="">-- Choose generated plan --</option>
                    {savedPlans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        [{plan.subject_name}] {plan.lesson_title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink mx-2 text-[10px] text-slate-400 font-bold">OR UPLOAD</span>
                  <div className="flex-grow border-t border-slate-200"></div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Upload PDF or JSON</label>
                  <input
                    type="file"
                    accept=".pdf,.json"
                    className="w-full border border-slate-200 text-slate-500 rounded-lg py-2 px-3 focus:outline-none focus:border-emerald-500 bg-slate-50 text-[11px]"
                    onChange={handleFileUpload}
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block font-medium">Upload standard ILAW Lesson Plan .json or direct .pdf</span>
                </div>
              </div>
            </div>

            {/* Exam Parameters settings */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider border-b pb-2">
                ✍️ Exam Configuration
              </h3>
              
              <div className="space-y-4 text-xs font-semibold">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Exam Title</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:outline-none font-semibold"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="First Summative Examination"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Quiz Format</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:outline-none font-semibold"
                      value={quizFormat}
                      onChange={(e) => setQuizFormat(e.target.value)}
                    >
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="true_false">True or False</option>
                      <option value="identification">Identification</option>
                      <option value="matching_type">Matching Type</option>
                      <option value="mixed">Mixed (Proportionate)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">No. of Items</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:outline-none font-extrabold text-slate-800"
                      value={quizItems}
                      onChange={(e) => setQuizItems(Number(e.target.value))}
                    >
                      <option value="5">5 items</option>
                      <option value="10">10 items</option>
                      <option value="15">15 items</option>
                      <option value="20">20 items</option>
                      <option value="25">25 items</option>
                      <option value="30">30 items</option>
                      <option value="40">40 items</option>
                      <option value="50">50 items</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Sessions</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 focus:outline-none font-semibold"
                    value={targetSession}
                    onChange={(e) => setTargetSession(e.target.value)}
                  >
                    <option value="all">All Sessions in Plan</option>
                    {selectedPlan?.header?.no_of_sessions && Array.from({ length: selectedPlan.header.no_of_sessions }).map((_, i) => (
                      <option key={i} value={i + 1}>Session {i + 1} Only</option>
                    ))}
                  </select>
                </div>

                <div className="border border-slate-100 p-3 rounded-lg space-y-3 bg-slate-50/50">
                  <span className="block text-[10px] font-bold text-slate-500 uppercase">DepEd Cognitive Dimensions</span>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[9px] text-slate-400 font-semibold mb-0.5">Easy (%)</label>
                      <input
                        type="number"
                        className="w-full border border-slate-200 bg-white rounded p-1.5 focus:outline-none text-center font-bold"
                        value={easyPct}
                        onChange={(e) => setEasyPct(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 font-semibold mb-0.5">Medium (%)</label>
                      <input
                        type="number"
                        className="w-full border border-slate-200 bg-white rounded p-1.5 focus:outline-none text-center font-bold"
                        value={mediumPct}
                        onChange={(e) => setMediumPct(Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 font-semibold mb-0.5">Hard (%)</label>
                      <input
                        type="number"
                        className="w-full border border-slate-200 bg-white rounded p-1.5 focus:outline-none text-center font-bold"
                        value={hardPct}
                        onChange={(e) => setHardPct(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  
                  <div className="text-[10px] text-center font-semibold text-slate-500">
                    Total Sum: <span className={easyPct + mediumPct + hardPct === 100 ? 'text-emerald-600' : 'text-red-500'}>
                      {easyPct + mediumPct + hardPct}%
                    </span> (must be exactly 100%)
                  </div>
                </div>

                <div className="space-y-2 pt-1 font-bold text-slate-700">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                      checked={includeTOS}
                      onChange={(e) => setIncludeTOS(e.target.checked)}
                    />
                    <span>Include Table of Specifications (TOS)</span>
                  </label>
                  
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                      checked={includeKey}
                      onChange={(e) => setIncludeKey(e.target.checked)}
                    />
                    <span>Include Answer Key & Rationales</span>
                  </label>
                </div>

                <button
                  type="button"
                  disabled={generating}
                  onClick={handleGenerateQuiz}
                  className="w-full bg-[#1E7E34] text-white hover:bg-emerald-800 py-3 rounded-xl font-bold shadow-md transition-all active:scale-98 disabled:bg-slate-300 cursor-pointer flex items-center justify-center gap-2 text-sm"
                >
                  {generating ? (
                    <>
                      <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                      Generating Exam...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                      </svg>
                      Draft Quiz/Exam Paper
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* COLUMN 3: PREVIEW PANEL */}
          <div className="lg:col-span-2 space-y-6">
            {generating && (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-md text-center space-y-4 animate-pulse">
                <div className="flex justify-center">
                  <span className="inline-block h-10 w-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></span>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-emerald-800 uppercase tracking-wide">{statusText}</h4>
                  <p className="text-xs text-gray-500 font-medium">Please wait. AI is cross-referencing your lesson goals...</p>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-emerald-600 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
            )}

            {!generating && !generatedContent && (
              <div className="bg-white rounded-2xl p-16 border-2 border-dashed border-slate-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4 min-h-[500px]">
                <div className="bg-emerald-50 p-4 rounded-full shadow-sm text-emerald-600">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.03 0 1.9.693 2.166 1.638m-7.332 0A2.25 2.25 0 0 0 5.25 6v13.5A2.25 2.25 0 0 0 7.5 21.75h9a2.25 2.25 0 0 0 2.25-2.25V6.75m-11.25 0h.008v.008H6.75V6.75Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-700">No Exam Document Drafted</h3>
                  <p className="text-xs text-gray-500 max-w-md mx-auto mt-1 leading-normal">
                    Select a generated lesson plan or upload a PDF/JSON, customize your item counts and format, then hit **Draft Quiz/Exam Paper** to see it aligned here.
                  </p>
                </div>
              </div>
            )}

            {!generating && generatedContent && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col min-h-[500px]">
                {/* Header Action Toolbar */}
                <div className="bg-[#1E7E34] px-6 py-4 flex flex-col sm:flex-row gap-3 justify-between items-center shrink-0 border-b border-emerald-800">
                  <div className="flex items-center gap-2 text-white">
                    <span className="p-1 bg-emerald-700 rounded text-emerald-100">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 11.69a2.625 2.625 0 1 1 3.5 3.5l-3.5-3.5ZM18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
                      </svg>
                    </span>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider">Exam Document Ready</h4>
                      <p className="text-[9px] text-emerald-200">Aligned with DepEd Cognitive levels</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 font-semibold">
                    <button
                      onClick={() => handleCopyText(generatedContent)}
                      className="bg-emerald-850 hover:bg-emerald-950 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg active:scale-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                    >
                      📋 Copy Markdown
                    </button>
                    <button
                      onClick={handlePrint}
                      className="bg-white text-emerald-900 font-extrabold text-xs px-3.5 py-1.5 rounded-lg hover:bg-emerald-50 active:scale-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                    >
                      🖨️ Print Exam Paper
                    </button>
                  </div>
                </div>

                {/* Simulated Paper Sheets */}
                <div className="flex-1 overflow-auto bg-slate-100 p-8 flex justify-center">
                  <div 
                    className="w-full max-w-[800px] bg-white border border-slate-300 shadow-xl p-10 font-sans text-xs leading-relaxed text-slate-800 selection:bg-emerald-100 print-sheet"
                    dangerouslySetInnerHTML={{ __html: parseMarkdownToHtml(generatedContent) }}
                  ></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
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
