'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CurriculumUploader from '@/components/forms/CurriculumUpload';
import { MODEL_OPTIONS, detectBestGeminiModel } from '@/lib/gemini';

export default function SettingsPage() {
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);
  const [loadingCurriculums, setLoadingCurriculums] = useState(true);
  
  // API Config states
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [isDetecting, setIsDetecting] = useState(false);

  const detectBestModel = async (key: string) => {
    if (!key || key === 'placeholder-key') return;
    setIsDetecting(true);
    try {
      const best = await detectBestGeminiModel(key);
      setSelectedModel(best);
      localStorage.setItem('gemini_model', best);
    } catch (err) {
      console.error('Error auto-detecting model:', err);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleApiKeyChange = (val: string) => {
    setApiKey(val);
    localStorage.setItem('gemini_api_key', val);
    detectBestModel(val);
  };

  const handleModelChange = (val: string) => {
    setSelectedModel(val);
    localStorage.setItem('gemini_model', val);
  };

  const fetchCurriculums = () => {
    setLoadingCurriculums(true);
    const saved = localStorage.getItem('extracted_curriculums');
    if (saved) {
      try {
        setSavedCurriculums(JSON.parse(saved));
      } catch (err) {
        console.error('Failed to parse curriculums from storage:', err);
      }
    } else {
      setSavedCurriculums([]);
    }
    setLoadingCurriculums(false);
  };

  useEffect(() => {
    fetchCurriculums();

    const savedKey = localStorage.getItem('gemini_api_key');
    const defaultKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    let activeKey = '';
    if (savedKey) {
      activeKey = savedKey;
      setApiKey(savedKey);
    } else if (defaultKey && defaultKey !== 'placeholder-key') {
      activeKey = defaultKey;
      setApiKey(defaultKey);
    }

    const savedModel = localStorage.getItem('gemini_model');
    if (savedModel) {
      setSelectedModel(savedModel);
    } else if (activeKey) {
      detectBestModel(activeKey);
    }
  }, []);

  const handleDeleteCurriculum = (id: string) => {
    if (!confirm('Are you sure you want to delete this subject data from your browser storage?')) return;
    
    const saved = localStorage.getItem('extracted_curriculums');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const filtered = parsed.filter((c: any) => c.id !== id);
        localStorage.setItem('extracted_curriculums', JSON.stringify(filtered));
        fetchCurriculums();
      } catch (err) {
        console.error('Failed to delete curriculum:', err);
      }
    }
  };

  const handleDownloadCurriculumPDF = (curriculum: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups to print/download the PDF.');
      return;
    }

    let termsHtml = '';
    curriculum.extracted_data.terms?.forEach((term: any) => {
      termsHtml += `
        <div class="term-block">
          <h2>${term.term}</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 10%">Week</th>
                <th style="width: 25%">Content Standards</th>
                <th style="width: 25%">Performance Standards</th>
                <th style="width: 40%">Learning Competencies</th>
              </tr>
            </thead>
            <tbody>
              ${term.weeks?.map((w: any) => `
                <tr>
                  <td style="font-weight: bold; text-align: center;">
                    ${w.is_opening_block 
                      ? 'Opening Block' 
                      : w.is_exam 
                        ? `<span style="color: #9B2C2C; font-weight: bold;">${w.exam_type || 'Summative Exam'}</span>` 
                        : `Week ${w.week}`}
                    ${w.dates ? `<br/><span style="font-size: 10px; font-weight: normal; color: #555;">(${w.dates})</span>` : ''}
                  </td>
                  <td>${w.content_standard || ''}</td>
                  <td>${w.performance_standard || ''}</td>
                  <td>
                    <ul>
                      ${w.competencies?.map((c: string) => `<li>${c}</li>`).join('') || ''}
                    </ul>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Budget of Works in ${curriculum.subject_name}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 10px;
              color: #333;
              background-color: #fff;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            h1 {
              color: #004A83;
              font-size: 24px;
              font-weight: 800;
              margin: 0;
              text-align: center;
              border-bottom: 2px solid #004A83;
              padding-bottom: 10px;
            }
            h2 {
              color: #22543D;
              border-bottom: 1px solid #ddd;
              padding-bottom: 5px;
              margin-top: 20px;
              margin-bottom: 8px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 25px;
              font-size: 12px;
            }
            tr {
              page-break-inside: avoid;
            }
            th, td {
              border: 1px solid #333;
              padding: 8px;
              text-align: left;
              vertical-align: top;
            }
            th {
              background-color: #f2f2f2;
              font-weight: bold;
              font-size: 11px;
            }
            ul {
              margin: 0;
              padding-left: 20px;
            }
            .term-block {
              page-break-after: always;
            }
            .term-block:last-child {
              page-break-after: avoid;
            }
            @media print {
              body {
                padding: 0;
                margin: 0;
              }
              button {
                display: none;
              }
              @page {
                size: 13in 8.5in;
                margin: 0.4in;
              }
            }
          </style>
        </head>
        <body>
          <h1>Budget of Works in ${curriculum.subject_name}</h1>
          <p style="text-align: center; font-style: italic; font-size: 11px; margin-top: 5px;">Extracted via AI ILAW Lesson Planner</p>
          ${termsHtml}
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

  const handleExportCurriculumJSON = (curriculum: any) => {
    if (!curriculum || !curriculum.extracted_data) return;
    const blob = new Blob([JSON.stringify(curriculum.extracted_data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${curriculum.subject_name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_curriculum.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-slate-50 p-8 text-gray-900">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/lshs-logo.png" alt="LSHS Logo" className="h-12 w-12 object-contain bg-white rounded-full p-0.5 border border-[#BCB47C]/50 shadow-sm shrink-0" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Curriculum Guide Configuration</h1>
              <p className="text-gray-500 text-xs sm:text-sm">Manage and export your curriculum maps without database storage requirements.</p>
            </div>
          </div>
          <Link 
            href="/generator"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
          >
            ← Back to ILAW Planner
          </Link>
        </header>

        {/* AI Model Configuration Card */}
        <div className="bg-white rounded-2xl p-6 border border-[#004A83]/20 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-[#004A83] flex items-center gap-2">
                <span>🤖 Primary Gemini AI Model</span>
                {isDetecting && (
                  <span className="text-[10px] text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full animate-pulse">Detecting...</span>
                )}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Choose your preferred model for lesson plan drafting, quizzes, and curriculum extraction. Automatic cascade fallback ensures your requests never fail.
              </p>
            </div>
            {apiKey && (
              <button
                type="button"
                onClick={() => detectBestModel(apiKey)}
                disabled={isDetecting}
                className="text-xs font-bold text-[#004A83] bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-200 transition-colors cursor-pointer"
              >
                {isDetecting ? 'Detecting...' : 'Auto-Detect Best Model'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1.5">
                Active Gemini Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl py-2.5 px-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#004A83] focus:outline-none"
              >
                {MODEL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} {opt.badge ? `(${opt.badge})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs flex flex-col justify-center space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Model Strategy</span>
              <p className="text-[11px] text-slate-700 leading-snug">
                <strong>{MODEL_OPTIONS.find(m => m.id === selectedModel)?.name || selectedModel}</strong>: {MODEL_OPTIONS.find(m => m.id === selectedModel)?.description || 'High-performance AI model.'}
              </p>
              <p className="text-[10px] text-emerald-700 font-semibold pt-0.5">
                🛡️ Automatic fallback cascade active (Pro → Flash 2.5 → Flash Latest → 2.0 → 1.5).
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Uploader Column */}
          <div>
            <CurriculumUploader 
              onUploadComplete={fetchCurriculums} 
              apiKeyProp={apiKey}
              modelProp={selectedModel}
            />
          </div>

          {/* List Column */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-gray-800">Saved Curriculums</h2>
            <p className="text-xs text-gray-500">Curriculum guides stored locally in your browser storage. You can print them as PDFs anytime.</p>
            
            {loadingCurriculums ? (
              <p className="text-sm text-gray-500 italic">Loading saved subjects...</p>
            ) : savedCurriculums.length === 0 ? (
              <p className="text-sm text-gray-500 italic text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                No curriculums extracted yet. Upload a PDF guide on the left to start.
              </p>
            ) : (
              <div className="space-y-3">
                {savedCurriculums.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-gray-200 transition-all">
                    <div>
                      <h3 className="font-semibold text-sm text-gray-800">{c.subject_name}</h3>
                      <p className="text-[10px] text-gray-400">
                        Saved: {new Date(c.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownloadCurriculumPDF(c)}
                        className="text-emerald-600 hover:text-emerald-800 p-1 rounded hover:bg-emerald-50"
                        title="Download as PDF"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleExportCurriculumJSON(c)}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                        title="Export as JSON File"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 13.5l3 3m0 0l3-3m-3 3v-6m1.06-4.19l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
                        </svg>
                      </button>

                      <button 
                        onClick={() => handleDeleteCurriculum(c.id)}
                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50"
                        title="Delete Curriculum"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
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

        {/* Footer Info */}
        <footer className="text-center text-xs text-gray-400 space-y-1 pt-8 border-t border-slate-200/80">
          <div>Powered by Google Gemini AI. Fully client-side storage.</div>
          <div className="font-semibold text-gray-500">Developed by Louiegene T. Donato, ICT Coordinator</div>
        </footer>
      </div>
    </main>
  );
}
