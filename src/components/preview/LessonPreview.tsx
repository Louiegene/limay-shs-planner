'use client';

import React, { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { DepEdLessonPlan } from '@/types';
import { PDFTemplate } from '../document/PDFTemplate';

interface LessonPreviewProps {
  data: DepEdLessonPlan | null;
}

function formatMarkdown(text: string | undefined | null) {
  if (!text) return '';
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return <strong key={index}>{part}</strong>;
    }
    const italicParts = part.split(/\*([^*]+)\*/g);
    return italicParts.map((subPart, subIndex) => {
      if (subIndex % 2 === 1) {
        return <em key={subIndex}>{subPart}</em>;
      }
      return subPart;
    });
  });
}

export default function LessonPreview({ data }: LessonPreviewProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'admin' | 'matrix' | 'flow' | 'evaluation' | 'rubric'>('admin');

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

  const sessionMatrix = data.session_matrix || {};
  const activeSessions = Object.keys(sessionMatrix)
    .filter((k) => k.startsWith('session_'))
    .sort();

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
              size: A4 portrait;
              margin: 15mm 12mm 15mm 12mm;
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
              .print-container {
                padding: 0 !important;
                box-shadow: none !important;
                border: none !important;
                margin: 0 !important;
                width: 100% !important;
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
              justify-content: center;
            }
            .print-container {
              background-color: white;
              padding: 15mm 12mm;
              box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
              border: 1px solid #e2e8f0;
              border-radius: 2px;
              width: 210mm;
              min-height: 297mm;
              box-sizing: border-box;
            }
          </style>
        </head>
        <body>
          <div class="toolbar no-print">
            <div>
              <p class="toolbar-title">DepEd ILAW Lesson Plan Preview</p>
              <p class="toolbar-sub">A4 Portrait • Review before printing</p>
            </div>
            <button onclick="window.print()" class="print-btn">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 16px; height: 16px;">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 1.252a1.125 1.125 0 0 1-1.12 1.328H7.231a1.125 1.125 0 0 1-1.12-1.328L6.34 18m11.32 0a1.15 1.15 0 0 0-.115-.1H6.455c-.039.03-.078.065-.115.1M21 7.5a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 7.5v9a2.25 2.25 0 0 0 2.25 2.25h1.384m12.732 0H18.75a2.25 2.25 0 0 0 2.25-2.25v-9zM6.75 6.75h10.5V3.75c0-.621-.504-1.125-1.125-1.125H7.875c-.621 0-1.125.504-1.125 1.125v3z" />
              </svg>
              Print Lesson Plan
            </button>
          </div>
          <div class="preview-area">
            <div class="print-container">
              ${htmlContent}
            </div>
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

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full text-xs">
      {/* Header bar */}
      <div className="bg-[#1E7E34] px-6 py-4 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-emerald-700 rounded-lg text-emerald-100">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9z" />
            </svg>
          </span>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">DepEd Lesson Plan (DO 3 s.2026)</h2>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleCopyJSON}
            className="bg-emerald-800 text-white px-3 py-1.5 rounded-lg font-semibold text-xs hover:bg-emerald-950 active:scale-95 transition-all shadow-sm flex items-center gap-1"
            title="Copy Lesson Plan JSON to Clipboard"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0A2.25 2.25 0 0 1 13.5 5.25h-3a2.25 2.25 0 0 1-2.166-1.362m7.332 0c.055.194.084.4.084.612v1.5a2.25 2.25 0 0 1-2.25 2.25h-3a2.25 2.25 0 0 1-2.25-2.25V4.5c0-.212.03-.418.084-.612m7.332 0c.346.102.637.318.806.622.196.35.312.749.312 1.173v11.25a2.25 2.25 0 0 1-2.25 2.25h-9a2.25 2.25 0 0 1-2.25-2.25V5.083c0-.424.116-.823.312-1.173.169-.304.46-.52.806-.622" />
            </svg>
            {copied ? 'Copied!' : 'Copy JSON'}
          </button>

          <button 
            onClick={handleExportPDF}
            className="bg-white text-emerald-800 px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-emerald-50 active:scale-95 transition-all shadow-sm flex items-center gap-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 1.252a1.125 1.125 0 0 1-1.12 1.328H7.231a1.125 1.125 0 0 1-1.12-1.328L6.34 18m11.32 0a1.15 1.15 0 0 0-.115-.1H6.455c-.039.03-.078.065-.115.1M21 7.5a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 7.5v9a2.25 2.25 0 0 0 2.25 2.25h1.384m12.732 0H18.75a2.25 2.25 0 0 0 2.25-2.25v-9zM6.75 6.75h10.5V3.75c0-.621-.504-1.125-1.125-1.125H7.875c-.621 0-1.125.504-1.125 1.125v3z" />
            </svg>
            Export PDF
          </button>
        </div>
      </div>

      {/* Tabs list */}
      <div className="bg-slate-100 border-b border-gray-200 flex text-[10px] font-bold uppercase shrink-0">
        <button
          onClick={() => setActiveTab('admin')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'admin' ? 'border-[#1E7E34] text-[#1E7E34] bg-white' : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          1 & 2. Metadata & Intentions
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'matrix' ? 'border-[#1E7E34] text-[#1E7E34] bg-white' : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          3. Session Matrix
        </button>
        <button
          onClick={() => setActiveTab('flow')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'flow' ? 'border-[#1E7E34] text-[#1E7E34] bg-white' : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          4. Experience Journey
        </button>
        <button
          onClick={() => setActiveTab('evaluation')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'evaluation' ? 'border-[#1E7E34] text-[#1E7E34] bg-white' : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          5 & 6. Evaluation & Reflection
        </button>
        <button
          onClick={() => setActiveTab('rubric')}
          className={`flex-1 py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'rubric' ? 'border-[#1E7E34] text-[#1E7E34] bg-white' : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          7. Self-Check Rubric
        </button>
      </div>
      
      {/* Tab Panels */}
      <div className="p-6 flex-1 overflow-y-auto bg-white space-y-6">
        
        {/* Tab 1: Administrative & Intentions */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-center font-extrabold text-sm uppercase text-gray-800 border-b-2 border-emerald-600 pb-1.5 mb-3">
                {data.header?.subject_header || 'LESSON PLAN'}
              </h3>
              <table className="w-full border-collapse border border-gray-300">
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50 w-1/3">Lesson Title</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.header?.lesson_title)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">Learning Area/s</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.header?.learning_area)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">Name of Teacher/s</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.header?.teachers)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">Grade Level and Section</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.header?.grade_level_section)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">No. of Sessions</td>
                    <td className="border border-gray-300 p-2 text-gray-700">
                      {data.header?.no_of_sessions || activeSessions.length} Session(s)
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">References</td>
                    <td className="border border-gray-300 p-2 text-gray-700">
                      {data.header?.references && data.header.references.length > 0 ? (
                        Array.isArray(data.header.references)
                          ? formatMarkdown(data.header.references.join('; '))
                          : formatMarkdown(data.header.references)
                      ) : 'N/A'}
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">Declaration of AI Use</td>
                    <td className="border border-gray-300 p-2 text-gray-650 italic leading-relaxed">{formatMarkdown(data.header?.declaration_of_ai_use)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase border-b border-emerald-100 pb-1 text-emerald-800">
                2. Core Intentions & Standards Alignment
              </h4>
              <div className="p-3 border border-emerald-200 bg-emerald-50/20 rounded space-y-3">
                <div>
                  <h5 className="font-bold underline text-emerald-900 mb-0.5">Intentions Block:</h5>
                  <p className="text-gray-800 text-[11px] leading-relaxed">{formatMarkdown(data.intentions?.intentions_block)}</p>
                </div>
                <div className="pt-2 border-t border-emerald-100/50 text-gray-650 italic text-[10px]">
                  <strong>Learner-Centric Context Reminder:</strong> {formatMarkdown(data.intentions?.learner_centric_context_reminder)}
                </div>
              </div>

              <table className="w-full border-collapse border border-gray-300">
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50 w-1/3">Learning Competencies</td>
                    <td className="border border-gray-300 p-2 text-gray-800 font-medium">{formatMarkdown(data.intentions?.curriculum_standards?.learning_competency)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">Content Standard</td>
                    <td className="border border-gray-300 p-2 text-gray-850">{formatMarkdown(data.intentions?.curriculum_standards?.content_standard)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50">Performance Standard</td>
                    <td className="border border-gray-300 p-2 text-gray-855">{formatMarkdown(data.intentions?.curriculum_standards?.performance_standard)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Session Matrix */}
        {activeTab === 'matrix' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase border-b border-emerald-100 pb-1 text-emerald-800">
              3. Session Matrix (Objectives & Learner Context)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300 mb-4">
                <thead>
                  <tr className="bg-slate-50 uppercase text-[10px] font-bold">
                    <th className="border border-gray-300 p-2 w-[18%]">Component Row</th>
                    {activeSessions.map((session, idx) => (
                      <th key={session} className="border border-gray-300 p-2">
                        Session {idx + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50 text-center">Learning Objectives</td>
                    {activeSessions.map((session) => (
                      <td key={session} className="border border-gray-300 p-2 align-top text-gray-805 leading-relaxed">
                        {formatMarkdown(sessionMatrix[session]?.learning_objectives)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 border border-emerald-100 bg-emerald-50/10 rounded-lg">
              <h4 className="font-bold text-emerald-800 text-xs uppercase mb-1">Learner Context Summary</h4>
              <div className="text-gray-700 leading-relaxed text-[11px]">{formatMarkdown(sessionMatrix.learner_context_summary)}</div>
            </div>
          </div>
        )}

        {/* Tab 3: Learning Experience Journey */}
        {activeTab === 'flow' && (
          <div className="space-y-6">
            <h3 className="text-xs font-bold uppercase border-b border-emerald-100 pb-1 text-emerald-800">
              4. The Learning Experience Journey
            </h3>
            
            <div className="space-y-6">
              {activeSessions.map((session, idx) => {
                const journey = data.learning_experience_journey?.[session];
                if (!journey) return null;

                return (
                  <div key={session} className="border border-emerald-100 bg-emerald-50/5 p-4 rounded-lg space-y-4">
                    <h4 className="font-extrabold uppercase text-[#1E7E34] border-b border-emerald-100 pb-1 text-xs">
                      Session {idx + 1} Journey
                    </h4>

                    <div className="space-y-4">
                      {/* A. Pre-Lesson */}
                      <div className="border-l-2 border-[#1E7E34] pl-3">
                        <span className="font-bold text-gray-700 uppercase block mb-1 text-[10px]">A. Pre-Lesson (Introductory Set)</span>
                        <div className="text-gray-800 leading-relaxed bg-white p-2 border border-gray-100 rounded">{formatMarkdown(journey.pre_lesson)}</div>
                      </div>

                      {/* B. Flow */}
                      <div className="border-l-2 border-[#1E7E34] pl-3">
                        <span className="font-bold text-gray-700 uppercase block mb-1 text-[10px]">B. Flow (Core Activities & Principles)</span>
                        <div className="bg-white p-2 border border-gray-100 rounded space-y-2">
                          <div className="text-gray-800 leading-relaxed">
                            <strong>Activities:</strong><br/>
                            {formatMarkdown(journey.flow?.activities)}
                          </div>
                          <div className="text-[10px] text-slate-600 bg-slate-50 p-2 rounded italic border border-slate-100 leading-relaxed">
                            <strong>Design Principles Embedded:</strong><br/>
                            {formatMarkdown(journey.flow?.design_principles_notes)}
                          </div>
                        </div>
                      </div>

                      {/* C. Learning Resources */}
                      <div className="border-l-2 border-[#1E7E34] pl-3">
                        <span className="font-bold text-gray-700 uppercase block mb-1 text-[10px]">C. Learning Resources</span>
                        <div className="bg-white p-3 border border-gray-100 rounded space-y-2">
                          <ul className="list-disc pl-4 space-y-1 text-gray-800 font-medium">
                            {journey.learning_resources?.assets?.map((asset, i) => (
                              <li key={i}>{formatMarkdown(asset)}</li>
                            )) || <li>N/A</li>}
                          </ul>
                          <div className="text-[10px] text-red-800 bg-red-50 p-1.5 rounded italic leading-relaxed">
                            <strong>Contingency Option:</strong> {formatMarkdown(journey.learning_resources?.contingency_clause)}
                          </div>
                        </div>
                      </div>

                      {/* D. Integration Grid */}
                      <div className="border-l-2 border-[#1E7E34] pl-3">
                        <span className="font-bold text-gray-700 uppercase block mb-1 text-[10px]">D. Opportunities for Integration</span>
                        <div className="bg-white border border-gray-100 rounded p-3 space-y-2 text-gray-800">
                          {(() => {
                            const integrations = [];
                            if (journey.integration_grid?.entrepreneurship && journey.integration_grid.entrepreneurship !== 'N/A') {
                              integrations.push(
                                <div key="ent" className="text-xs">
                                  <strong>Entrepreneurship:</strong> {formatMarkdown(journey.integration_grid.entrepreneurship)}
                                </div>
                              );
                            }
                            if (journey.integration_grid?.mathematics && journey.integration_grid.mathematics !== 'N/A') {
                              integrations.push(
                                <div key="math" className="text-xs">
                                  <strong>Mathematics (for numeracy):</strong> {formatMarkdown(journey.integration_grid.mathematics)}
                                </div>
                              );
                            }
                            if (journey.integration_grid?.english && journey.integration_grid.english !== 'N/A') {
                              integrations.push(
                                <div key="eng" className="text-xs">
                                  <strong>English (for literacy):</strong> {formatMarkdown(journey.integration_grid.english)}
                                </div>
                              );
                            }
                            if (journey.integration_grid?.science && journey.integration_grid.science !== 'N/A') {
                              integrations.push(
                                <div key="sci" className="text-xs">
                                  <strong>Science:</strong> {formatMarkdown(journey.integration_grid.science)}
                                </div>
                              );
                            }
                            if (journey.integration_grid?.work_immersion && journey.integration_grid.work_immersion !== 'N/A') {
                              integrations.push(
                                <div key="work" className="text-xs">
                                  <strong>Work Immersion:</strong> {formatMarkdown(journey.integration_grid.work_immersion)}
                                </div>
                              );
                            }
                            return integrations.length > 0 ? (
                              <div className="space-y-2">{integrations}</div>
                            ) : (
                              <span className="text-gray-400 italic text-[11px]">N/A</span>
                            );
                          })()}
                        </div>
                      </div>

                      {/* E. Extended Learning Opportunities */}
                      <div className="border-l-2 border-[#1E7E34] pl-3">
                        <span className="font-bold text-gray-700 uppercase block mb-1 text-[10px]">E. Extended Learning Opportunities</span>
                        <div className="text-gray-800 leading-relaxed bg-white p-2 border border-gray-100 rounded">{formatMarkdown(journey.extended_learning_opportunities)}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 4: Continuous Evaluation & Reflections */}
        {activeTab === 'evaluation' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase border-b border-emerald-100 pb-1 text-emerald-800">
                5. Continuous Evaluation (Assessment Block)
              </h3>
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-slate-50 uppercase text-[10px] font-bold">
                    <th className="border border-gray-300 p-2 w-[18%]">Evaluation Component</th>
                    {activeSessions.map((session, idx) => (
                      <th key={session} className="border border-gray-300 p-2">
                        Session {idx + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50 text-center">Formative Assessment</td>
                    {activeSessions.map((session) => (
                      <td key={session} className="border border-gray-300 p-2 align-top text-gray-800 leading-relaxed">
                        {formatMarkdown(data.continuous_evaluation?.[session]?.formative_assessment)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2 font-bold bg-slate-50 text-center">Feedback Channel / System</td>
                    {activeSessions.map((session) => (
                      <td key={session} className="border border-gray-300 p-2 align-top text-gray-800 leading-relaxed">
                        {formatMarkdown(data.continuous_evaluation?.[session]?.feedback_system)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-200">
              <h3 className="text-xs font-bold uppercase border-b border-emerald-100 pb-1 text-emerald-800">
                6. Ways Forward (Post-Lesson Reflection)
              </h3>
              <p className="italic text-gray-600 text-[11px] mb-2 font-medium">
                "Meaningful learning can also happen beyond the classroom - for both the learners and the teacher."
              </p>
              <div className="bg-slate-50 p-4 rounded-lg">
                <span className="font-bold text-gray-700 uppercase block mb-1">Reflections & Self-Evaluation</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  <div className="bg-white p-3 border border-gray-200 rounded">
                    <span className="font-bold text-emerald-700 text-[10px] uppercase block mb-1">Self-Evaluation Notes</span>
                    <div className="text-gray-700 leading-relaxed">{formatMarkdown(data.ways_forward?.reflections?.self_evaluation)}</div>
                  </div>
                  <div className="bg-white p-3 border border-gray-200 rounded">
                    <span className="font-bold text-emerald-700 text-[10px] uppercase block mb-1">Emerging Learner Interests</span>
                    <div className="text-gray-700 leading-relaxed">{formatMarkdown(data.ways_forward?.reflections?.emerging_interests)}</div>
                  </div>
                  <div className="bg-white p-3 border border-gray-200 rounded">
                    <span className="font-bold text-emerald-700 text-[10px] uppercase block mb-1">Coaching Session Prompts</span>
                    <div className="text-gray-700 leading-relaxed">{formatMarkdown(data.ways_forward?.reflections?.coaching_escalation)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Self-Check Rubric */}
        {activeTab === 'rubric' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase border-b border-emerald-100 pb-1 text-emerald-800">
              7. Lesson Planning Self-Check & Peer Coaching Rubric
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300 text-[11px] leading-normal">
                <thead>
                  <tr className="bg-slate-50 uppercase text-[10px] font-bold text-center">
                    <th className="border border-gray-300 p-2 w-[55%]">Evaluation Criterion</th>
                    <th className="border border-gray-300 p-2 w-[15%]">State</th>
                    <th className="border border-gray-300 p-2 w-[30%]">Justification / Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-gray-300 p-2">Intentions are clearly stated, with appropriate learning competencies articulated.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.intentions_clearly_stated?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.intentions_clearly_stated?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">Intentions are evident across all sections, there is coherence.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.intentions_coherent?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.intentions_coherent?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">Learning experience is clear - another teacher can implement this lesson without additional explanation.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.learning_experience_clear?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.learning_experience_clear?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">Learning experience is well-designed, with intentionally embedded Learning Design Principles.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.learning_experience_embedded_principles?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.learning_experience_embedded_principles?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">Learning experience maximizes available opportunities for integration.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.learning_experience_integration?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.learning_experience_integration?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">Learning experience is inclusive, provides opportunities to support learners with disabilities, barriers, and unique contexts.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.learning_experience_inclusive?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.learning_experience_inclusive?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">Assessment strategies are integrated throughout the session to see learners' progress or if they need support.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.assessment_strategies_integrated?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.assessment_strategies_integrated?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">Assessment strategies generate evidence if learning is successful.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.assessment_strategies_successful?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.assessment_strategies_successful?.justification)}</td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 p-2">The following interventions are actionable, providing ways to extend or adjust learning based on reflections.</td>
                    <td className="border border-gray-300 p-2 font-bold text-center text-emerald-700">{data.self_check_rubric?.interventions_actionable?.state || '[Not Yet]'}</td>
                    <td className="border border-gray-300 p-2 text-gray-700">{formatMarkdown(data.self_check_rubric?.interventions_actionable?.justification)}</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="border border-gray-300 p-2 font-bold">Notes for my instructional coaching session:</td>
                    <td className="border border-gray-300 p-2 text-center font-bold text-gray-400">-</td>
                    <td className="border border-gray-300 p-2 text-gray-800 italic leading-snug">{formatMarkdown(data.self_check_rubric?.coaching_session_notes)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
