'use client';

import React from 'react';
import { renderToString } from 'react-dom/server';
import { SelectedSignatory, DepEdLessonPlan } from '@/types';
import { PDFTemplate } from '../document/PDFTemplate';

interface LessonPreviewProps {
  data: DepEdLessonPlan | (DepEdLessonPlan & { signatories?: SelectedSignatory[] }) | null;
  signatories?: SelectedSignatory[];
}

export default function LessonPreview({ 
  data, 
  signatories 
}: LessonPreviewProps) {
  if (!data) {
    return (
      <div className="bg-white border-2 border-dashed border-gray-200 rounded-xl p-12 flex flex-col items-center justify-center text-center space-y-4 h-full min-h-[500px]">
        <div className="bg-emerald-50 p-4 rounded-full shadow-sm text-emerald-600">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-700">No Lesson Plan Generated Yet</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto mt-1">
            Provide your Gemini API key, fill in the administrative details and intentions, then click <strong>Draft ILAW Matrix (AI)</strong> to view the structured DepEd design.
          </p>
        </div>
      </div>
    );
  }

  // Safely initialize signatories
  const baseSignatories = data?.footer?.signatories || {
    prepared_by: { name: '', title: '' },
    checked_by: { name: '', title: '' },
    reviewed_by: { name: '', title: '' },
    noted_by: { name: '', title: '' }
  };

  const finalSignatories = { ...baseSignatories };
  
  // Use signatories from prop or from the data object itself if merged
  const combinedSignatories = signatories || (data as any).signatories;

  if (combinedSignatories && Array.isArray(combinedSignatories)) {
    combinedSignatories.forEach(sig => {
      const role = sig.role?.toLowerCase() || '';
      if (role.includes('prepared')) finalSignatories.prepared_by = { name: sig.name, title: sig.title };
      if (role.includes('checked')) finalSignatories.checked_by = { name: sig.name, title: sig.title };
      if (role.includes('reviewed')) finalSignatories.reviewed_by = { name: sig.name, title: sig.title };
      if (role.includes('noted')) finalSignatories.noted_by = { name: sig.name, title: sig.title };
    });
  }

  // Dynamically determine the session keys present in the generated instructional matrix
  const matrix = data.curriculum_alignment?.instructional_matrix || {};
  const activeSessions: string[] = [];
  if (matrix.session_1) activeSessions.push('session_1');
  if (matrix.session_2) activeSessions.push('session_2');
  if (matrix.session_3) activeSessions.push('session_3');
  if (matrix.session_4) activeSessions.push('session_4');
  if ((matrix as any).session_5) activeSessions.push('session_5');

  // Trigger PDF print in a new window using the PDFTemplate component
  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked! Please allow pop-ups for this website to print the PDF.');
      return;
    }

    const htmlContent = renderToString(<PDFTemplate data={data} signatories={combinedSignatories} />);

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
          <title>ILAW Lesson Plan - ${data.header?.learning_area || 'DepEd'}</title>
          ${stylesHtml}
          <style>
            @media print {
              body {
                margin: 1.5cm;
                background: white;
                color: black;
              }
              .no-print {
                display: none !important;
              }
            }
          </style>
        </head>
        <body class="bg-white p-4">
          <div>
            ${htmlContent}
          </div>
          <script>
            window.addEventListener('load', () => {
              setTimeout(() => {
                window.print();
                window.close();
              }, 600);
            });
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full text-xs">
      <div className="bg-[#1E7E34] px-6 py-4 flex justify-between items-center shrink-0 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-emerald-700 rounded-lg text-emerald-100">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9z" />
            </svg>
          </span>
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">DepEd Lesson Plan (DO 3 s.2026)</h2>
        </div>
        <button 
          onClick={handleExportPDF}
          className="bg-white text-emerald-800 px-4 py-1.5 rounded-lg font-bold text-xs hover:bg-emerald-50 active:scale-95 transition-all shadow-sm flex items-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 1.252a1.125 1.125 0 0 1-1.12 1.328H7.231a1.125 1.125 0 0 1-1.12-1.328L6.34 18m11.32 0a1.15 1.15 0 0 0-.115-.1H6.455c-.039.03-.078.065-.115.1M21 7.5a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 7.5v9a2.25 2.25 0 0 0 2.25 2.25h1.384m12.732 0H18.75a2.25 2.25 0 0 0 2.25-2.25v-9zM6.75 6.75h10.5V3.75c0-.621-.504-1.125-1.125-1.125H7.875c-.621 0-1.125.504-1.125 1.125v3z" />
          </svg>
          Export PDF
        </button>
      </div>
      
      <div className="p-8 overflow-y-auto space-y-8 max-w-none bg-white">
        {/* I. Header Information */}
        <section>
          <table className="w-full border-collapse border border-black">
            <tbody>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Teacher(s)</td>
                <td className="border border-black p-2 w-1/4 text-gray-800">{data.header?.teachers || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Learning Area</td>
                <td className="border border-black p-2 w-1/4 text-gray-800">{data.header?.learning_area || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50">Grade Level</td>
                <td className="border border-black p-2 text-gray-800">{data.header?.grade_level || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-50">Section and Time</td>
                <td className="border border-black p-2 text-gray-800">{data.header?.section_and_time || ''}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* II. Curriculum Alignment */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase border-b-2 border-[#1E7E34] pb-1 text-[#1E7E34]">II. Curriculum Alignment</h3>
          <div className="p-3 border border-black mb-4 bg-slate-50/50 rounded">
            <h4 className="font-bold underline mb-1">Learning Competencies:</h4>
            <ul className="list-disc list-inside space-y-1 text-gray-800 font-medium">
              {data.curriculum_alignment?.learning_competencies?.map((c, i) => (
                <li key={i}>{c}</li>
              )) || <li>No competencies defined</li>}
            </ul>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr className="bg-gray-100 uppercase text-[10px] font-bold">
                  <th className="border border-black p-2 w-1/5">Instructional Matrix</th>
                  {activeSessions.map((session, idx) => (
                    <th key={session} className="border border-black p-2">
                      Session {idx + 1} {session === 'session_4' && activeSessions.length === 4 ? '(Enrichment)' : session === 'session_5' ? '(Enrichment)' : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black p-2 font-bold bg-gray-50">Smaller Knowledge Tasks</td>
                  {activeSessions.map((session) => (
                    <td key={session} className="border border-black p-2 text-gray-800">
                      {(matrix as any)[session]?.smaller_knowledge_tasks || ''}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="border border-black p-2 font-bold bg-gray-50">Evidence of Learning</td>
                  {activeSessions.map((session) => (
                    <td key={session} className="border border-black p-2 text-gray-800">
                      {(matrix as any)[session]?.evidence_of_learning || ''}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="border border-black p-2 font-bold bg-gray-50">Applicable Standards</td>
                  {activeSessions.map((session) => (
                    <td key={session} className="border border-black p-2 text-gray-800">
                      {(matrix as any)[session]?.applicable_standards || ''}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* III. Learning Resources */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase border-b-2 border-[#1E7E34] pb-1 text-[#1E7E34]">III. Learning Resources</h3>
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr className="bg-gray-100 text-center font-bold">
                {activeSessions.map((session, idx) => (
                  <th key={session} className="border border-black p-2">Session {idx + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {activeSessions.map((session) => (
                  <td key={session} className="border border-black p-2 align-top text-gray-800">
                    <ul className="list-disc list-inside space-y-0.5">
                      {(data.learning_resources as any)?.[session]?.map((r: string, i: number) => <li key={i}>{r}</li>)}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td colSpan={activeSessions.length} className="border border-black p-2 bg-gray-50 text-gray-800">
                  <strong>Emergency Alternatives:</strong> {data.learning_resources?.emergency_alternatives || ''}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* IV. Instructional Flow */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase border-b-2 border-[#1E7E34] pb-1 text-[#1E7E34]">IV. Instructional Flow</h3>
          {activeSessions.map((sessionKey, idx) => {
            const flow = data[`instructional_flow_${sessionKey}` as keyof DepEdLessonPlan] as any;
            if (!flow) return null;
            
            return (
              <div key={sessionKey} className="border border-black p-4 space-y-4 bg-slate-50/20 rounded">
                <h4 className="font-bold uppercase text-emerald-800 border-b border-emerald-100 pb-1 text-xs">
                  Session {idx + 1} Flow
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="font-bold underline text-gray-700">Pre-Lesson:</p>
                    <p className="text-gray-800"><strong>Teacher Action:</strong> {flow?.pre_lesson?.teacher_action || ''}</p>
                    <p className="text-gray-800"><strong>Learner Readiness:</strong> {flow?.pre_lesson?.learner_readiness || ''}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="font-bold underline text-gray-700">Learning Experience:</p>
                    <p className="text-gray-800"><strong>Activity:</strong> {flow?.learning_experience?.activity || ''}</p>
                    <p className="text-gray-800"><strong>Objectives Clarity:</strong> {flow?.learning_experience?.objectives_clarity || ''}</p>
                    <p className="text-gray-800"><strong>Guided Practice:</strong> {flow?.learning_experience?.guided_practice || ''}</p>
                    <p className="text-gray-800"><strong>Mastery Check:</strong> {flow?.learning_experience?.mastery_check || ''}</p>
                    <p className="text-gray-800"><strong>Collaboration & Inclusion:</strong> {flow?.learning_experience?.collaboration_inclusion || ''}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* V. Integration and Assessment */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase border-b-2 border-[#1E7E34] pb-1 text-[#1E7E34]">V. Integration and Assessment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-black p-4 text-gray-800 bg-slate-50/10">
            <p><strong>Integration Opportunities:</strong> {data.integration_and_assessment?.opportunities_for_integration || ''}</p>
            <p><strong>Formative Assessment:</strong> {data.integration_and_assessment?.formative_assessment_tasks || ''}</p>
            <p><strong>Extended Learning:</strong> {data.integration_and_assessment?.extended_learning_opportunities || ''}</p>
            <p><strong>Parent Guide Questions:</strong> {data.integration_and_assessment?.parent_guide_questions || ''}</p>
          </div>
        </section>

        {/* VI. Compliance Self-Check */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold uppercase border-b-2 border-[#1E7E34] pb-1 text-[#1E7E34]">VI. Compliance Self-Check</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px]">
            <div className="flex items-center space-x-2 border border-black p-2 bg-gray-50/50">
              <span className={data.self_check_compliance?.objectives_aligned ? 'text-green-600 font-bold text-sm' : 'text-red-600'}>
                {data.self_check_compliance?.objectives_aligned ? '✓' : '✗'}
              </span>
              <span className="font-medium text-gray-700">Objectives Aligned</span>
            </div>
            <div className="flex items-center space-x-2 border border-black p-2 bg-gray-50/50">
              <span className={data.self_check_compliance?.learning_design_embedded ? 'text-green-600 font-bold text-sm' : 'text-red-600'}>
                {data.self_check_compliance?.learning_design_embedded ? '✓' : '✗'}
              </span>
              <span className="font-medium text-gray-700">Learning Design Embedded</span>
            </div>
            <div className="flex items-center space-x-2 border border-black p-2 bg-gray-50/50">
              <span className={data.self_check_compliance?.assessment_strategies_met ? 'text-green-600 font-bold text-sm' : 'text-red-600'}>
                {data.self_check_compliance?.assessment_strategies_met ? '✓' : '✗'}
              </span>
              <span className="font-medium text-gray-700">Assessment Strategies Met</span>
            </div>
            <div className="flex items-center space-x-2 border border-black p-2 bg-gray-50/50">
              <span className={data.self_check_compliance?.inclusion_present ? 'text-green-600 font-bold text-sm' : 'text-red-600'}>
                {data.self_check_compliance?.inclusion_present ? '✓' : '✗'}
              </span>
              <span className="font-medium text-gray-700">Inclusion Present</span>
            </div>
          </div>
        </section>

        {/* Footer & Disclosure */}
        <footer className="mt-8 pt-4 border-t border-black space-y-4">
          <p className="italic text-gray-600 text-[10px]">{data.footer?.declaration_of_ai_use || ''}</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mt-8">
            <div>
              <p className="font-bold underline uppercase text-gray-800 text-[10px]">{finalSignatories.prepared_by?.name || '____________________'}</p>
              <p className="text-[9px] uppercase font-semibold text-gray-500">Prepared By: {finalSignatories.prepared_by?.title || ''}</p>
            </div>
            <div>
              <p className="font-bold underline uppercase text-gray-800 text-[10px]">{finalSignatories.checked_by?.name || '____________________'}</p>
              <p className="text-[9px] uppercase font-semibold text-gray-500">Checked By: {finalSignatories.checked_by?.title || ''}</p>
            </div>
            <div>
              <p className="font-bold underline uppercase text-gray-800 text-[10px]">{finalSignatories.reviewed_by?.name || '____________________'}</p>
              <p className="text-[9px] uppercase font-semibold text-gray-500">Reviewed By: {finalSignatories.reviewed_by?.title || ''}</p>
            </div>
            <div>
              <p className="font-bold underline uppercase text-gray-800 text-[10px]">{finalSignatories.noted_by?.name || '____________________'}</p>
              <p className="text-[9px] uppercase font-semibold text-gray-500">Noted By: {finalSignatories.noted_by?.title || ''}</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
