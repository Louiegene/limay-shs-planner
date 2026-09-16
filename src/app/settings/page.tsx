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

type SettingsTab = 'ai' | 'curriculum' | 'signatories';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('ai');
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);
  const [loadingCurriculums, setLoadingCurriculums] = useState(true);

  // API Config states
  const [apiKey, setApiKey] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isEditingKey, setIsEditingKey] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectStatus, setDetectStatus] = useState<string | null>(null);

  // Personnel Signatories pool
  const [signatoriesPool, setSignatoryPool] = useState<PersonnelSignatory[]>([]);
  const [newSignatoryName, setNewSignatoryName] = useState('');
  const [newSignatoryTitle, setNewSignatoryTitle] = useState('Subject Teacher');
  const [signatorySaveMessage, setSignatorySaveMessage] = useState('');

  const detectBestModel = async (key: string) => {
    if (!key || key === 'placeholder-key') return;
    setIsDetecting(true);
    setDetectStatus(null);
    try {
      const best = await detectBestGeminiModel(key);
      setSelectedModel(best);
      localStorage.setItem('gemini_model', best);
      setDetectStatus('Model connection verified.');
      setTimeout(() => setDetectStatus(null), 4000);
    } catch (err) {
      console.error('Error detecting model:', err);
      setDetectStatus('Could not verify model. Check your API key.');
      setTimeout(() => setDetectStatus(null), 5000);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleSaveApiKey = () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) return;
    setApiKey(trimmed);
    localStorage.setItem('gemini_api_key', trimmed);
    window.dispatchEvent(new Event('gemini-key-updated'));
    setIsEditingKey(false);
    detectBestModel(trimmed);
  };

  const handleClearApiKey = () => {
    if (!confirm('Remove API Key: Are you sure you want to remove your Gemini API key from this device?')) return;
    localStorage.removeItem('gemini_api_key');
    window.dispatchEvent(new Event('gemini-key-updated'));
    setApiKey('');
    setApiKeyInput('');
    setIsEditingKey(false);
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

    // Check hash for direct tab navigation
    const hash = window.location.hash.replace('#', '');
    if (hash === 'curriculum' || hash === 'signatories' || hash === 'ai') {
      setActiveTab(hash as SettingsTab);
    }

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

  const switchTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', `#${tab}`);
  };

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
    showSignatorySaveConfirmation();
  };

  const showSignatorySaveConfirmation = () => {
    setSignatorySaveMessage('Saved to browser');
    setTimeout(() => setSignatorySaveMessage(''), 3000);
  };

  const handleUpdateSignatory = (id: string, field: 'name' | 'title', val: string) => {
    const updated = signatoriesPool.map((s) => (s.id === id ? { ...s, [field]: val } : s));
    setSignatoryPool(updated);
    localStorage.setItem('signatories_pool', JSON.stringify(updated));
    showSignatorySaveConfirmation();
  };

  const handleRemoveSignatory = (id: string) => {
    const updated = signatoriesPool.filter((s) => s.id !== id);
    setSignatoryPool(updated);
    localStorage.setItem('signatories_pool', JSON.stringify(updated));
    showSignatorySaveConfirmation();
  };

  const handleDeleteCurriculum = (id: string) => {
    if (!confirm('Remove Curriculum Guide: Are you sure you want to remove this subject guide from your browser storage?')) return;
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
      alert('Pop-up blocked! Please allow pop-ups to print or download the PDF.');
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
          <p style="text-align: center; font-style: italic; font-size: 11px; margin-top: 5px;">Department of Education • Schools Division of Bataan • Limay Senior High School</p>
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
    <div className="w-full flex-1 flex flex-col justify-between">
      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
        {/* Page Header */}
        <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs transition-colors">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <Link href="/dashboard" className="hover:text-[#004A83] dark:hover:text-blue-400">Dashboard</Link>
                <span>/</span>
                <span className="text-[#004A83] dark:text-blue-400">Settings</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Settings & School Setup
              </h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
            Manage your AI assistant key, uploaded curriculum guides, and school signatories in one place.
          </p>
        </header>

        {/* Segmented Navigation Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-800">
          <nav className="flex gap-2 overflow-x-auto pb-px" aria-label="Settings navigation">
            <button
              type="button"
              onClick={() => switchTab('ai')}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold rounded-t-lg border-b-2 transition-colors min-h-[44px] cursor-pointer whitespace-nowrap ${
                activeTab === 'ai'
                  ? 'border-[#004A83] text-[#004A83] dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-slate-900'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <svg className="w-4 h-4 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
              </svg>
              <span>AI Assistant Key</span>
              {apiKey ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Ready
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Setup needed
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchTab('curriculum')}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold rounded-t-lg border-b-2 transition-colors min-h-[44px] cursor-pointer whitespace-nowrap ${
                activeTab === 'curriculum'
                  ? 'border-[#004A83] text-[#004A83] dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-slate-900'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <svg className="w-4 h-4 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
              </svg>
              <span>Curriculum Guides</span>
              {savedCurriculums.length > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-[#004A83] dark:bg-blue-950/60 dark:text-blue-300">
                  {savedCurriculums.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchTab('signatories')}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold rounded-t-lg border-b-2 transition-colors min-h-[44px] cursor-pointer whitespace-nowrap ${
                activeTab === 'signatories'
                  ? 'border-[#004A83] text-[#004A83] dark:border-blue-400 dark:text-blue-400 bg-white dark:bg-slate-900'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <svg className="w-4 h-4 shrink-0" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
              </svg>
              <span>School Signatories</span>
              {signatoriesPool.length > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {signatoriesPool.length}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Tab 1: AI Assistant Key & Model */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            {/* Connected State / Key Input */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5 transition-colors">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Google Gemini API Key
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Your key powers lesson drafting, quiz questions, and slide presentations.
                  </p>
                </div>
              </div>

              {apiKey && !isEditingKey ? (
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700/80 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Saved Device Key
                      </span>
                      <p className="font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 mt-0.5">
                        ••••••••••••••••••••{apiKey.slice(-4)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setIsEditingKey(true)}
                        className="text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 transition-colors min-h-[44px] cursor-pointer"
                      >
                        Change Key
                      </button>
                      <button
                        type="button"
                        onClick={() => detectBestModel(apiKey)}
                        disabled={isDetecting}
                        className="text-xs font-semibold text-[#004A83] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 px-3 py-2 rounded-lg border border-blue-200 dark:border-blue-800 transition-colors min-h-[44px] cursor-pointer"
                      >
                        {isDetecting ? 'Testing...' : 'Check Connection'}
                      </button>
                      <button
                        type="button"
                        onClick={handleClearApiKey}
                        className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 px-3 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors min-h-[44px] cursor-pointer"
                      >
                        Remove Key
                      </button>
                    </div>
                  </div>

                  {detectStatus && (
                    <p className={`text-xs font-medium ${detectStatus.includes('verified') ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                      {detectStatus}
                    </p>
                  )}

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Stored securely in your local browser. It is never uploaded to any external server.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Enter Gemini API Key
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="password"
                        placeholder="Paste your Gemini API key (starts with AIza...)"
                        value={apiKeyInput}
                        onChange={(e) => setApiKeyInput(e.target.value)}
                        className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none min-h-[44px]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleSaveApiKey}
                          className="bg-[#004A83] hover:bg-[#003762] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-lg transition-colors min-h-[44px] cursor-pointer whitespace-nowrap"
                        >
                          Save Key
                        </button>
                        {isEditingKey && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingKey(false);
                              setApiKeyInput(apiKey);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition-colors min-h-[44px] cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50/70 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-100 dark:border-blue-900/40 text-xs text-slate-700 dark:text-slate-300 space-y-2">
                    <p className="font-semibold text-[#004A83] dark:text-blue-300">
                      Need a free API key?
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-300">
                      <li>Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-[#004A83] dark:text-blue-400 underline font-semibold">Google AI Studio (free key)</a>.</li>
                      <li>Sign in with your Google account and select <strong>Create API key</strong>.</li>
                      <li>Copy the generated key and paste it above.</li>
                    </ol>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      The key is stored only on this computer and is completely free under Google standard rate limits.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Model Selection */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 transition-colors">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Active AI Model
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Choose which model generates lesson content and assessments.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Selected Model
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg py-2.5 px-3 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none min-h-[44px]"
                  >
                    {MODEL_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name} {opt.badge ? `(${opt.badge})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3.5 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {MODEL_OPTIONS.find((m) => m.id === selectedModel)?.name || selectedModel}
                  </span>
                  <p className="text-slate-600 dark:text-slate-400 leading-snug">
                    {MODEL_OPTIONS.find((m) => m.id === selectedModel)?.description || 'Reliable text generation.'}
                  </p>
                  <p className="text-[11px] text-[#004A83] dark:text-blue-400 font-medium pt-1">
                    Automatic backup: If your selected model is busy, requests automatically switch to an available model so drafting continues smoothly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Curriculum Guides (BOW) */}
        {activeTab === 'curriculum' && (
          <div className="space-y-6">
            <div className="bg-blue-50/60 dark:bg-blue-950/30 rounded-xl p-4 border border-blue-100 dark:border-blue-900/40 text-xs text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-[#004A83] dark:text-blue-300 mb-1">
                About Curriculum Guides
              </p>
              <p>
                Upload your DepEd Budget of Work (BOW) in PDF or text format. The system extracts weekly learning competencies so you can select them with one click during lesson planning.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Uploader Card */}
              <div>
                <CurriculumUploader 
                  onUploadComplete={fetchCurriculums} 
                  apiKeyProp={apiKey}
                  modelProp={selectedModel}
                />
              </div>

              {/* Saved Curriculums Card */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 transition-colors">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      Saved Guides ({savedCurriculums.length})
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Available in your lesson generator
                    </p>
                  </div>
                </div>
                
                {loadingCurriculums ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic py-4">Loading saved guides...</p>
                ) : savedCurriculums.length === 0 ? (
                  <div className="text-center py-8 px-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                    <svg className="w-10 h-10 text-slate-400 mx-auto mb-2" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                    </svg>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">No Guides Uploaded Yet</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 max-w-sm mx-auto">
                      Use the upload box on the left to add your subject Budget of Work.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedCurriculums.map((c) => (
                      <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-all">
                        <div className="min-w-0 pr-2">
                          <h3 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                            {c.subject_name}
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Saved: {new Date(c.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDownloadCurriculumPDF(c)}
                            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                            title="Print / Save as PDF"
                            aria-label="Print / Save as PDF"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleExportCurriculumJSON(c)}
                            className="text-[#004A83] dark:text-blue-400 hover:text-[#003762] dark:hover:text-blue-300 p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                            title="Export Backup File"
                            aria-label="Export Backup File"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 13.5l3 3m0 0l3-3m-3 3v-6m1.06-4.19l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
                            </svg>
                          </button>

                          <button 
                            type="button"
                            onClick={() => handleDeleteCurriculum(c.id)}
                            className="text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
                            title="Remove Guide"
                            aria-label="Remove Guide"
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
          </div>
        )}

        {/* Tab 3: School Signatories */}
        {activeTab === 'signatories' && (
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                  School Signatories
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  These names and titles appear in the approval boxes of your lesson plans and test mastery reports.
                </p>
              </div>
              {signatorySaveMessage && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/60">
                  {signatorySaveMessage}
                </span>
              )}
            </div>

            {/* List of Signatories with inline editing */}
            <div className="space-y-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                Current Signatories
              </span>
              {signatoriesPool.map((sig, idx) => (
                <div key={sig.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#004A83] dark:text-blue-400">
                      Signatory #{idx + 1}
                    </span>
                    {signatoriesPool.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSignatory(sig.id)}
                        className="text-xs text-rose-600 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        title="Remove signatory"
                        aria-label="Remove signatory"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Full Name & Credentials
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Juan C. Dela Cruz, LPT"
                        value={sig.name}
                        onChange={(e) => handleUpdateSignatory(sig.id, 'name', e.target.value)}
                        className="w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Official Designation / Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Subject Teacher / Master Teacher I"
                        value={sig.title}
                        onChange={(e) => handleUpdateSignatory(sig.id, 'title', e.target.value)}
                        className="w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none min-h-[44px]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Signatory Form */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider block mb-3">
                Add Another Signatory
              </span>
              <form onSubmit={handleSavePersonnelProfile} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Personnel Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Maria Santos, LPT"
                    value={newSignatoryName}
                    onChange={(e) => setNewSignatoryName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Role / Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Department Head"
                    value={newSignatoryTitle}
                    onChange={(e) => setNewSignatoryTitle(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-[#004A83] dark:focus:ring-blue-500 focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="w-full bg-[#004A83] hover:bg-[#003762] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-4 py-2 rounded-lg transition-colors min-h-[44px] cursor-pointer"
                  >
                    Add Signatory
                  </button>
                </div>
              </form>
            </div>
            
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
              All signatory changes are automatically saved to your browser and will be used immediately across all lesson plan templates.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
