'use client';

import React, { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { DepEdLessonPlan } from '@/types';
import { PDFTemplate } from '../document/PDFTemplate';
import { TemplateErrorBoundary } from '@/components/ui/TemplateErrorBoundary';
import { ensureLessonPlanDefaults } from '@/lib/schemas';

interface LessonPreviewProps {
  data: DepEdLessonPlan | null;
  onReset?: () => void;
}

export default function LessonPreview({ data: rawData, onReset }: LessonPreviewProps) {
  let data: DepEdLessonPlan | null = null;
  let normalizationError: Error | null = null;
  if (rawData) {
    try {
      data = ensureLessonPlanDefaults(rawData);
    } catch (err: any) {
      normalizationError = err instanceof Error ? err : new Error(String(err));
    }
  }

  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'document' | 'reflections'>('document');
  const [copiedSession, setCopiedSession] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(0.85);

  if (normalizationError) {
    throw normalizationError;
  }

  if (!data) {
    return (
      <div className="bg-white border-2 border-dashed border-gray-200 rounded-xl p-12 flex flex-col items-center justify-center text-center space-y-4 h-full min-h-[500px]">
        <div className="bg-emerald-50 p-4 rounded-full shadow-sm text-emerald-600">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-700">No Lesson Plan Generated Yet</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto mt-1">
            Provide your Gemini API key, fill in the administrative details and intentions, then click <strong>Draft ILAW Matrix (AI)</strong> to view the copy-paste ready DepEd design.
          </p>
        </div>
      </div>
    );
  }

  // Trigger PDF print in a new window using the PDFTemplate component
  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups for this website to print the PDF.');
      return;
    }

    const htmlContent = renderToString(<PDFTemplate data={data} />);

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
          <title>Print Preview - ILAW Lesson Plan - ${data.header?.learning_area || 'DepEd'}</title>
          ${stylesHtml}
          <style>
            @page {
              size: 13in 8.5in; /* 8.5 x 13 landscape */
              margin: 0;
            }
            @media print {
              body {
                background: white !important;
                color: black !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              .no-print {
                display: none !important;
              }
              .preview-area {
                display: block !important;
                padding: 0 !important;
                margin: 0 !important;
                background-color: transparent !important;
              }
              .pdf-document {
                display: block !important;
                width: 13in !important;
                margin: 0 !important;
                padding: 0 !important;
              }
              .pdf-page {
                border: none !important;
                box-shadow: none !important;
                margin: 0 !important;
                padding: 0.3in 0.4in !important;
                width: 13in !important;
                min-height: 8.5in !important;
                height: auto !important;
                page-break-after: avoid !important;
                page-break-inside: auto !important;
                box-sizing: border-box !important;
              }
            }
            body {
              background-color: #f1f5f9;
              margin: 0;
              padding: 0;
              font-family: sans-serif;
            }
            .toolbar {
              position: sticky;
              top: 0;
              left: 0;
              right: 0;
              background-color: #065f46;
              color: white;
              padding: 12px 24px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
              z-index: 1000;
            }
            .toolbar-title {
              font-size: 14px;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin: 0;
            }
            .toolbar-sub {
              font-size: 10px;
              color: #a7f3d0;
              margin: 2px 0 0 0;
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
              display: flex;
              align-items: center;
              gap: 6px;
              transition: all 0.15s ease-in-out;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
            .print-btn:hover {
              background-color: #f8fafc;
              transform: translateY(-0.5px);
            }
            .print-btn:active {
              transform: translateY(0.5px);
            }
            .preview-area {
              padding: 32px 16px;
              display: flex;
              flex-direction: column;
              align-items: center;
              background-color: #f1f5f9;
            }
            .pdf-page {
              background-color: white;
              box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
              border: 1px solid #e2e8f0;
              border-radius: 2px;
              width: 13in !important;
              min-height: 8.5in !important;
              height: auto !important;
              padding: 0.3in 0.4in !important;
              box-sizing: border-box !important;
              margin-bottom: 32px !important;
            }
          </style>
        </head>
        <body>
          <div class="toolbar no-print">
            <div>
              <p class="toolbar-title">DepEd ILAW Lesson Plan Preview</p>
              <p class="toolbar-sub">Long 8.5" x 13" Landscape Mode • Review before printing</p>
            </div>
            <button onclick="window.print()" class="print-btn">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 16px; height: 16px;">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 1.252a1.125 1.125 0 0 1-1.12 1.328H7.231a1.125 1.125 0 0 1-1.12-1.328L6.34 18m11.32 0a1.15 1.15 0 0 0-.115-.1H6.455c-.039.03-.078.065-.115.1M21 7.5a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 7.5v9a2.25 2.25 0 0 0 2.25 2.25h1.384m12.732 0H18.75a2.25 2.25 0 0 0 2.25-2.25v-9zM6.75 6.75h10.5V3.75c0-.621-.504-1.125-1.125-1.125H7.875c-.621 0-1.125.504-1.125 1.125v3z" />
              </svg>
              Print Lesson Plan
            </button>
          </div>
          <div class="preview-area">
            ${htmlContent}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyText = (text: string, sessionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSession(sessionId);
    setTimeout(() => setCopiedSession(null), 2000);
  };

  const numSessions = data.header?.no_of_sessions || 4;
  const sessions = Array.from({ length: numSessions }, (_, i) => `session_${i + 1}`);

  return (
    <TemplateErrorBoundary fallbackTitle="Lesson Plan Preview Notice" onReset={onReset}>
      <div className="bg-slate-100 flex flex-col h-full text-xs">
      {/* Header bar */}
      <div className="bg-[#004A83] px-6 py-4 flex flex-col sm:flex-row gap-4 justify-between items-center shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <img src="/assets/lshs-logo.png" alt="LSHS Logo" className="h-8 w-8 object-contain bg-white rounded-full p-0.5 border border-[#BCB47C]/50 shadow-sm" />
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span>{data.cot_data ? 'DepEd COT Detailed Lesson Plan' : 'DepEd ILAW Lesson Plan Preview'}</span>
              {data.cot_data && (
                <span className="bg-amber-400 text-amber-900 text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-normal">
                  COT Observation
                </span>
              )}
            </h2>
            <p className="text-xs text-emerald-200">Interactive Preview & Quick Copy Tools</p>
          </div>
        </div>

        {/* Tab selection buttons */}
        <div className="bg-emerald-900/40 p-1 rounded-xl flex items-center border border-emerald-500/20">
          <button
            onClick={() => setActiveTab('document')}
            className={`px-4 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'document' 
                ? 'bg-white text-emerald-900 shadow-sm' 
                : 'text-emerald-100 hover:text-white hover:bg-emerald-950/40'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9z" />
            </svg>
            PDF Matrix
          </button>
          <button
            onClick={() => setActiveTab('reflections')}
            className={`px-4 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'reflections' 
                ? 'bg-white text-emerald-900 shadow-sm' 
                : 'text-emerald-100 hover:text-white hover:bg-emerald-950/40'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
            </svg>
            Copy Reflections
          </button>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleCopyJSON}
            className="bg-emerald-800 text-white px-3 py-1.5 rounded-lg font-semibold text-xs hover:bg-emerald-950 active:scale-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer"
            title="Copy Lesson Plan JSON to Clipboard"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0A2.25 2.25 0 0 1 13.5 5.25h-3a2.25 2.25 0 0 1-2.166-1.362m7.332 0c.055.194.084.4.084.612v1.5a2.25 2.25 0 0 1-2.25 2.25h-3a2.25 2.25 0 0 1-2.25-2.25V4.5c0-.212.03-.418.084-.612m7.332 0c.346.102.637.318.806.622.196.35.312.749.312 1.173v11.25a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25V5.083c0-.424.116-.823.312-1.173.169-.304.46-.52.806-.622" />
            </svg>
            {copied ? 'Copied!' : 'Copy JSON'}
          </button>

          <button 
            onClick={handleExportPDF}
            className="bg-white text-emerald-800 px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-emerald-50 active:scale-95 transition-all shadow-sm flex items-center gap-1 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 1.252a1.125 1.125 0 0 1-1.12 1.328H7.231a1.125 1.125 0 0 1-1.12-1.328L6.34 18m11.32 0a1.15 1.15 0 0 0-.115-.1H6.455c-.039.03-.078.065-.115.1M21 7.5a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 7.5v9a2.25 2.25 0 0 0 2.25 2.25h1.384m12.732 0H18.75a2.25 2.25 0 0 0 2.25-2.25v-9zM6.75 6.75h10.5V3.75c0-.621-.504-1.125-1.125-1.125H7.875c-.621 0-1.125.504-1.125 1.125v3z" />
            </svg>
            Print/Export PDF
          </button>
        </div>
      </div>

      {/* Preview Content Area */}
      <div className="flex-1 overflow-auto bg-slate-200 p-8 flex flex-col items-center justify-start">
        {activeTab === 'document' ? (
          <>
            {/* Zoom Toolbar */}
            <div className="mb-4 bg-white/95 backdrop-blur-sm border border-slate-300/80 rounded-xl px-3 py-1.5 shadow-sm flex items-center gap-2 text-xs font-medium text-slate-700 shrink-0">
              <span className="text-slate-500 text-xs font-semibold flex items-center gap-1 mr-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM10.5 7.5v6m3-3h-6" />
                </svg>
                Zoom:
              </span>
              <button
                type="button"
                onClick={() => setZoom(0.75)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  zoom === 0.75 
                    ? 'bg-emerald-700 text-white shadow-xs' 
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                75%
              </button>
              <button
                type="button"
                onClick={() => setZoom(0.85)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  zoom === 0.85 
                    ? 'bg-emerald-700 text-white shadow-xs' 
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                85%
              </button>
              <button
                type="button"
                onClick={() => setZoom(1.0)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  zoom === 1.0 
                    ? 'bg-emerald-700 text-white shadow-xs' 
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                100%
              </button>
            </div>

            <div
              className="flex justify-center transition-all duration-200"
              style={{
                width: `${13 * zoom}in`,
                maxWidth: '100%',
              }}
            >
              <div
                className="shrink-0 transition-transform duration-200"
                style={{
                  width: '13in',
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                }}
              >
                <PDFTemplate data={data} />
              </div>
            </div>
          </>
        ) : (
          <div className="w-full max-w-4xl bg-white rounded-2xl shadow-md border border-gray-200/85 p-8 space-y-6 animate-fadeIn">
            <div className="border-b border-gray-100 pb-4">
              <h3 className="text-base font-bold text-gray-800 uppercase tracking-wide flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-emerald-700" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
                </svg>
                Teacher's Session-by-Session Reflections
              </h3>
              <p className="text-gray-500 text-xs mt-1 leading-normal">
                These pedagogical reflections are written in the first person based on the topic and objectives of each session. Click "Copy Reflection" to easily paste them into your lesson logbooks or DepEd reporting portals.
              </p>
            </div>

            <div className="space-y-6">
              {sessions.map((session, idx) => {
                let reflectionText = (data.ways_forward?.reflections as any)?.[session] || '';
                if (!reflectionText) {
                  if (session === 'session_1') reflectionText = data.ways_forward?.reflections?.self_evaluation || '';
                  else if (session === 'session_2') reflectionText = data.ways_forward?.reflections?.emerging_interests || '';
                  else if (session === 'session_3') reflectionText = data.ways_forward?.reflections?.coaching_escalation || '';
                  else if (session === 'session_4') reflectionText = data.self_check_rubric?.coaching_session_notes || '';
                }

                const objectives = data.session_matrix?.[session]?.learning_objectives || 'No objectives listed.';

                return (
                  <div key={session} className="group border-l-4 border-emerald-600 bg-slate-50/50 p-5 rounded-r-xl border border-gray-200/60 hover:border-emerald-300 transition-all flex flex-col md:flex-row gap-4 items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-xs text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100 uppercase tracking-wide">
                          Session {idx + 1}
                        </span>
                        <span className="text-xs text-gray-400 font-medium max-w-lg truncate">
                          Objectives: {objectives.replace(/\*\*|#/g, '')}
                        </span>
                      </div>
                      <p className="text-gray-700 text-xs leading-relaxed font-medium bg-white border border-gray-200 p-3 rounded-lg select-all shadow-sm">
                        {reflectionText || 'No reflection generated for this session.'}
                      </p>
                    </div>
                    {reflectionText && (
                      <button
                        onClick={() => handleCopyText(reflectionText, session)}
                        className={`shrink-0 px-4 py-2 rounded-lg font-bold text-xs shadow-sm active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ${
                          copiedSession === session 
                            ? 'bg-emerald-600 text-white border border-emerald-600' 
                            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {copiedSession === session ? (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                            </svg>
                            Copied!
                          </>
                        ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H5.25m11.25 10.5a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9a2.25 2.25 0 0 0-2.25 2.25m11.25-10.5h-.008v.008h.008V7.5Zm.008 3.75h-.008v.008h.008v-.008Z" />
                            </svg>
                            Copy Reflection
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
    </TemplateErrorBoundary>
  );
}
