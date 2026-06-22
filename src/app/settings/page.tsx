'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import CurriculumUploader from '@/components/forms/CurriculumUpload';

export default function SettingsPage() {
  const [savedCurriculums, setSavedCurriculums] = useState<any[]>([]);
  const [loadingCurriculums, setLoadingCurriculums] = useState(true);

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
                <th style="width: 15%">Week</th>
                <th>Learning Competencies</th>
              </tr>
            </thead>
            <tbody>
              ${term.weeks?.map((w: any) => `
                <tr>
                  <td style="font-weight: bold; text-align: center;">Week ${w.week}</td>
                  <td>
                    <ul>
                      ${w.competencies?.map((comp: string) => `<li>${comp}</li>`).join('')}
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
          <title>Curriculum Guide - ${curriculum.subject_name}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              color: #333;
            }
            h1 {
              color: #1E7E34;
              text-align: center;
              border-bottom: 2px solid #1E7E34;
              padding-bottom: 10px;
            }
            h2 {
              color: #22543D;
              border-bottom: 1px solid #ddd;
              padding-bottom: 5px;
              margin-top: 30px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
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
            }
            ul {
              margin: 0;
              padding-left: 20px;
            }
            .term-block {
              page-break-inside: avoid;
            }
          </style>
        </head>
        <body>
          <h1>Curriculum Guide: ${curriculum.subject_name}</h1>
          <p style="text-align: center; font-style: italic; font-size: 11px;">Extracted via AI ILAW Lesson Planner</p>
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

  return (
    <main className="min-h-screen bg-slate-50 p-8 text-gray-900">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Curriculum Guide Configuration</h1>
            <p className="text-gray-500">Manage and export your curriculum maps without database storage requirements.</p>
          </div>
          <Link 
            href="/generator"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
          >
            ← Back to ILAW Planner
          </Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Uploader Column */}
          <div>
            <CurriculumUploader onUploadComplete={fetchCurriculums} />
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
      </div>
    </main>
  );
}
