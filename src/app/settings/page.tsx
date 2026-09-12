'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CurriculumUploader from '@/components/forms/CurriculumUpload';
import { MODEL_OPTIONS, detectBestGeminiModel } from '@/lib/gemini';

interface PersonnelSignatory {
  id: string;
  name: string;
  title: string;
}

export default function SettingsPage() {
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);
  const [loadingCurriculums, setLoadingCurriculums] = useState(true);
  
  // API Config states
  const [apiKey, setApiKey] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [isDetecting, setIsDetecting] = useState(false);

  // Personnel Signatories pool
  const [signatoriesPool, setSignatoryPool] = useState<PersonnelSignatory[]>([]);
  const [newSignatoryName, setNewSignatoryName] = useState('');
  const [newSignatoryTitle, setNewSignatoryTitle] = useState('Subject Teacher');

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

  const handleSaveApiKey = () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) return;
    setApiKey(trimmed);
    localStorage.setItem('gemini_api_key', trimmed);
    detectBestModel(trimmed);
  };

  const handleClearApiKey = () => {
    if (!confirm('Remove Saved API Key: Are you sure you want to clear your stored Gemini API key from this device?')) return;
    localStorage.removeItem('gemini_api_key');
    setApiKey('');
    setApiKeyInput('');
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

  const fetchSignatories = () => {
    const saved = localStorage.getItem('signatories_pool');
    if (saved) {
      try {
        setSignatoryPool(JSON.parse(saved));
        return;
      } catch (err) {
        console.error('Failed to parse signatories pool:', err);
      }
    }
    const defaultSignatories: PersonnelSignatory[] = [
      { id: '1', name: '', title: 'Subject Teacher' },
      { id: '2', name: '', title: 'Master Teacher / Peer Reviewer' },
      { id: '3', name: '', title: 'Assistant Principal II' },
      { id: '4', name: '', title: 'School Principal IV' },
    ];
    setSignatoryPool(defaultSignatories);
  };

  useEffect(() => {
    fetchCurriculums();
    fetchSignatories();

    const savedKey = localStorage.getItem('gemini_api_key');
    const defaultKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    let activeKey = '';
    if (savedKey) {
      activeKey = savedKey;
      setApiKey(savedKey);
      setApiKeyInput(savedKey);
    } else if (defaultKey && defaultKey !== 'placeholder-key') {
      activeKey = defaultKey;
      setApiKey(defaultKey);
      setApiKeyInput(defaultKey);
    }

    const savedModel = localStorage.getItem('gemini_model');
    if (savedModel) {
      setSelectedModel(savedModel);
    } else if (activeKey) {
      detectBestModel(activeKey);
    }
  }, []);

  const handleSavePersonnelProfile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newSignatoryName.trim()) return;
    const newEntry: PersonnelSignatory = {
      id: crypto.randomUUID(),
      name: newSignatoryName.trim(),
      title: newSignatoryTitle.trim() || 'Subject Teacher',
    };
    const updated = [...signatoriesPool, newEntry];
    setSignatoryPool(updated);
    localStorage.setItem('signatories_pool', JSON.stringify(updated));
    setNewSignatoryName('');
  };

  const handleUpdateSignatory = (id: string, field: 'name' | 'title', val: string) => {
    const updated = signatoriesPool.map((s) => (s.id === id ? { ...s, [field]: val } : s));
    setSignatoryPool(updated);
    localStorage.setItem('signatories_pool', JSON.stringify(updated));
  };

  const handleRemoveSignatory = (id: string) => {
    const updated = signatoriesPool.filter((s) => s.id !== id);
    setSignatoryPool(updated);
    localStorage.setItem('signatories_pool', JSON.stringify(updated));
  };

  const handleDeleteCurriculum = (id: string) => {
    if (!confirm('Delete Subject Curriculum: Are you sure you want to permanently remove this subject curriculum from your browser storage?')) return;
    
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
    <main className="min-h-screen bg-slate-50 p-6 md:p-8 text-slate-900">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Header & Institutional Branding */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <img 
              src="/assets/lshs-logo.png" 
              alt="LSHS Logo" 
              className="h-12 w-12 object-contain bg-white rounded-full p-0.5 border border-[#BCB47C]/50 shadow-sm shrink-0" 
            />
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#004A83] uppercase">
                Curriculum Guide Configuration
              </h1>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Manage institutional signatories, Gemini AI models, and curriculum maps.
              </p>
            </div>
          </div>
          <Link 
            href="/generator"
            className="inline-flex items-center gap-2 self-start sm:self-auto bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs px-3 py-1.5 border border-slate-200 rounded-lg shadow-sm transition-colors"
          >
            <svg className="w-4 h-4 text-slate-600" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
            <span>Back to ILAW Planner</span>
          </Link>
        </header>

        {/* Gemini AI Model & API Key Configuration Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-semibold text-[#004A83] flex items-center gap-2">
                <svg className="w-5 h-5 text-[#004A83]" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 16.5V21m3.75-18v1.5m0 16.5V21m-9-1.5h10.5a2.25 2.25 0 0 0 2.25-2.25V5.25a2.25 2.25 0 0 0-2.25-2.25H6.75A2.25 2.25 0 0 0 4.5 5.25v13.5A2.25 2.25 0 0 0 6.75 21Z" />
                </svg>
                <span>Primary Gemini AI Model</span>
                {isDetecting && (
                  <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full animate-pulse">Detecting...</span>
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
                className="text-xs font-semibold text-[#004A83] bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors cursor-pointer"
              >
                {isDetecting ? 'Detecting...' : 'Auto-Detect Best Model'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
                Active Gemini Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg py-2.5 px-3 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-[#004A83] focus:outline-none"
              >
                {MODEL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} {opt.badge ? `(${opt.badge})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 text-xs flex flex-col justify-center space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Model Strategy</span>
              <p className="text-xs text-slate-700 leading-snug">
                <strong>{MODEL_OPTIONS.find(m => m.id === selectedModel)?.name || selectedModel}</strong>: {MODEL_OPTIONS.find(m => m.id === selectedModel)?.description || 'High-performance AI model.'}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold pt-0.5">
                <svg className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
                </svg>
                <span>Automatic fallback cascade active (Pro → Flash 2.5 → Flash Latest → 2.0 → 1.5).</span>
              </div>
            </div>
          </div>

          {/* Gemini API Key Configuration Section */}
          <div className="border-t border-slate-100 pt-4 mt-2 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Gemini API Key Configuration
              </label>
              {apiKey && (
                <button
                  type="button"
                  onClick={handleClearApiKey}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors"
                >
                  Clear Saved Key
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                placeholder="Enter Gemini API Key (AIzaSy...)"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-300 rounded-lg py-2 px-3 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-[#004A83] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveApiKey}
                className="bg-[#004A83] hover:bg-[#003762] text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
              >
                Save Gemini API Key
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Stored securely in local browser storage (<code className="font-mono bg-slate-100 px-1 py-0.5 rounded">gemini_api_key</code>). Never sent to any external server.
            </p>
          </div>
        </div>

        {/* Institutional Signatories Personnel Pool Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-semibold text-[#004A83] flex items-center gap-2">
              <svg className="w-5 h-5 text-[#004A83]" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
              </svg>
              <span>Personnel Signatory Pool</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Maintain institutional signatory profiles (teachers, reviewers, and administrators) used across generated lesson matrices and TOS mastery reports.
            </p>
          </div>

          {/* Add Signatory Input Form */}
          <form onSubmit={handleSavePersonnelProfile} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Personnel Name
              </label>
              <input
                type="text"
                placeholder="e.g., Juan C. Dela Cruz, LPT"
                value={newSignatoryName}
                onChange={(e) => setNewSignatoryName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-[#004A83] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Institutional Role / Title
              </label>
              <input
                type="text"
                placeholder="e.g., Master Teacher II"
                value={newSignatoryTitle}
                onChange={(e) => setNewSignatoryTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-[#004A83] focus:outline-none"
              />
            </div>
            <div>
              <button
                type="submit"
                className="w-full bg-[#004A83] hover:bg-[#003762] text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
              >
                Save Personnel Profile
              </button>
            </div>
          </form>

          {/* Signatory List */}
          <div className="space-y-2 pt-2">
            {signatoriesPool.map((sig) => (
              <div key={sig.id} className="flex items-center justify-between gap-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                  <input
                    type="text"
                    placeholder="Enter Personnel Name"
                    value={sig.name}
                    onChange={(e) => handleUpdateSignatory(sig.id, 'name', e.target.value)}
                    className="bg-white border border-slate-200 rounded px-2 py-1 text-xs font-semibold text-slate-800"
                  />
                  <input
                    type="text"
                    placeholder="Designation / Title"
                    value={sig.title}
                    onChange={(e) => handleUpdateSignatory(sig.id, 'title', e.target.value)}
                    className="bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-600 font-medium"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveSignatory(sig.id)}
                  className="text-rose-600 hover:text-rose-800 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Remove Signatory"
                  aria-label="Remove Signatory"
                >
                  <svg className="w-4 h-4" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Curriculum Guides Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Uploader Column */}
          <div>
            <CurriculumUploader 
              onUploadComplete={fetchCurriculums} 
              apiKeyProp={apiKey}
              modelProp={selectedModel}
            />
          </div>

          {/* Saved Curriculums Column */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-xl font-semibold text-slate-900">Saved Curriculums</h2>
            <p className="text-xs text-slate-500">Curriculum guides stored locally in your browser storage. You can print them as PDFs anytime.</p>
            
            {loadingCurriculums ? (
              <p className="text-sm text-slate-500 italic">Loading saved subjects...</p>
            ) : savedCurriculums.length === 0 ? (
              <div className="text-center py-8 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <svg className="w-10 h-10 text-slate-400 mx-auto mb-2" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
                <h3 className="text-base font-semibold text-slate-800">No Curriculum Guides Uploaded</h3>
                <p className="text-xs text-slate-500 font-medium mt-1 max-w-sm mx-auto">
                  Upload a Budget of Work PDF or plain text guide to automatically pre-fill competencies in the lesson generator.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {savedCurriculums.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-all">
                    <div>
                      <h3 className="font-semibold text-sm text-slate-900">{c.subject_name}</h3>
                      <p className="text-xs text-slate-500">
                        Saved: {new Date(c.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleDownloadCurriculumPDF(c)}
                        className="text-emerald-700 hover:text-emerald-900 p-1.5 rounded-lg hover:bg-emerald-50 transition-colors"
                        title="Download Curriculum as PDF"
                        aria-label="Download Curriculum as PDF"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                      </button>

                      <button
                        onClick={() => handleExportCurriculumJSON(c)}
                        className="text-[#004A83] hover:text-[#003762] p-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                        title="Export Curriculum as JSON File"
                        aria-label="Export Curriculum as JSON File"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 13.5l3 3m0 0l3-3m-3 3v-6m1.06-4.19l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
                        </svg>
                      </button>

                      <button 
                        onClick={() => handleDeleteCurriculum(c.id)}
                        className="text-rose-600 hover:text-rose-800 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Delete Subject Curriculum"
                        aria-label="Delete Subject Curriculum"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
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
        <footer className="text-center text-xs text-slate-500 space-y-1 pt-6 border-t border-slate-200">
          <div>Powered by Google Gemini AI. Fully client-side storage.</div>
          <div className="font-semibold text-slate-600">Developed by Louiegene T. Donato, ICT Coordinator</div>
        </footer>
      </div>
    </main>
  );
}
