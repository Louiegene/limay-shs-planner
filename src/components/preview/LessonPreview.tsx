'use client';

import React from 'react';
import { SelectedSignatory, DepEdLessonPlan } from '@/types';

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
      <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-12 flex flex-col items-center justify-center text-center space-y-4 h-full">
        <div className="bg-white p-4 rounded-full shadow-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-gray-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-700">No Lesson Plan Generated</h3>
          <p className="text-gray-500 max-w-sm">
            Fill out the parameters and click generate to see the <strong>2026 (DO 3 s.2026)</strong> format.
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

  const sessions = ['session_1', 'session_2', 'session_3', 'session_4'] as const;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full text-xs">
      <div className="bg-blue-800 px-6 py-4 flex justify-between items-center shrink-0">
        <h2 className="text-xl font-bold text-white uppercase tracking-wider">DepEd Lesson Plan (DO 3 s.2026)</h2>
        <button className="bg-white text-blue-800 px-4 py-1.5 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors">
          Export PDF
        </button>
      </div>
      
      <div className="p-8 overflow-y-auto space-y-8 max-w-none">
        {/* I. Header Information */}
        <section>
          <table className="w-full border-collapse border border-black">
            <tbody>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Teacher(s)</td>
                <td className="border border-black p-2 w-1/4">{data.header?.teachers || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Learning Area</td>
                <td className="border border-black p-2 w-1/4">{data.header?.learning_area || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50">Grade Level</td>
                <td className="border border-black p-2">{data.header?.grade_level || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-50">Section and Time</td>
                <td className="border border-black p-2">{data.header?.section_and_time || ''}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* II. Curriculum Alignment */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase border-b-2 border-blue-800 pb-1">II. Curriculum Alignment</h3>
          <div className="p-2 border border-black mb-4">
            <h4 className="font-bold underline mb-1">Learning Competencies:</h4>
            <ul className="list-disc list-inside">
              {data.curriculum_alignment?.learning_competencies?.map((c, i) => (
                <li key={i}>{c}</li>
              )) || <li>No competencies defined</li>}
            </ul>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-black">
              <thead>
                <tr className="bg-gray-100 uppercase text-[10px]">
                  <th className="border border-black p-2">Instructional Matrix</th>
                  <th className="border border-black p-2">Session 1</th>
                  <th className="border border-black p-2">Session 2</th>
                  <th className="border border-black p-2">Session 3</th>
                  {data.curriculum_alignment?.instructional_matrix?.session_4 && (
                    <th className="border border-black p-2">Session 4 (Enrichment)</th>
                  )}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black p-2 font-bold">Smaller Knowledge Tasks</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_1?.smaller_knowledge_tasks || ''}</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_2?.smaller_knowledge_tasks || ''}</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_3?.smaller_knowledge_tasks || ''}</td>
                  {data.curriculum_alignment?.instructional_matrix?.session_4 && (
                    <td className="border border-black p-2">{data.curriculum_alignment.instructional_matrix.session_4.smaller_knowledge_tasks}</td>
                  )}
                </tr>
                <tr>
                  <td className="border border-black p-2 font-bold">Evidence of Learning</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_1?.evidence_of_learning || ''}</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_2?.evidence_of_learning || ''}</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_3?.evidence_of_learning || ''}</td>
                  {data.curriculum_alignment?.instructional_matrix?.session_4 && (
                    <td className="border border-black p-2">{data.curriculum_alignment.instructional_matrix.session_4.evidence_of_learning}</td>
                  )}
                </tr>
                <tr>
                  <td className="border border-black p-2 font-bold">Applicable Standards</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_1?.applicable_standards || ''}</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_2?.applicable_standards || ''}</td>
                  <td className="border border-black p-2">{data.curriculum_alignment?.instructional_matrix?.session_3?.applicable_standards || ''}</td>
                  {data.curriculum_alignment?.instructional_matrix?.session_4 && (
                    <td className="border border-black p-2">{data.curriculum_alignment.instructional_matrix.session_4.applicable_standards}</td>
                  )}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* III. Learning Resources */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase border-b-2 border-blue-800 pb-1">III. Learning Resources</h3>
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr className="bg-gray-100 text-center">
                <th className="border border-black p-2">Session 1</th>
                <th className="border border-black p-2">Session 2</th>
                <th className="border border-black p-2">Session 3</th>
                {data.learning_resources?.session_4 && (
                  <th className="border border-black p-2">Session 4</th>
                )}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-2 align-top">
                  <ul className="list-disc list-inside">
                    {data.learning_resources?.session_1?.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </td>
                <td className="border border-black p-2 align-top">
                  <ul className="list-disc list-inside">
                    {data.learning_resources?.session_2?.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </td>
                <td className="border border-black p-2 align-top">
                  <ul className="list-disc list-inside">
                    {data.learning_resources?.session_3?.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </td>
                {data.learning_resources?.session_4 && (
                  <td className="border border-black p-2 align-top">
                    <ul className="list-disc list-inside">
                      {data.learning_resources.session_4.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </td>
                )}
              </tr>
              <tr>
                <td colSpan={data.learning_resources?.session_4 ? 4 : 3} className="border border-black p-2 bg-gray-50">
                  <strong>Emergency Alternatives:</strong> {data.learning_resources?.emergency_alternatives || ''}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* IV. Instructional Flow */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase border-b-2 border-blue-800 pb-1">IV. Instructional Flow</h3>
          {sessions.map((sessionKey) => {
            const flow = data[`instructional_flow_${sessionKey}` as keyof DepEdLessonPlan] as any;
            if (!flow) return null;
            
            return (
              <div key={sessionKey} className="border border-black p-4 space-y-4">
                <h4 className="font-bold uppercase text-blue-800 border-b border-blue-200 pb-1">
                  {sessionKey.replace('_', ' ')}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="font-bold underline">Pre-Lesson:</p>
                    <p><strong>Teacher Action:</strong> {flow?.pre_lesson?.teacher_action || ''}</p>
                    <p><strong>Learner Readiness:</strong> {flow?.pre_lesson?.learner_readiness || ''}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="font-bold underline">Learning Experience:</p>
                    <p><strong>Activity:</strong> {flow?.learning_experience?.activity || ''}</p>
                    <p><strong>Objectives Clarity:</strong> {flow?.learning_experience?.objectives_clarity || ''}</p>
                    <p><strong>Guided Practice:</strong> {flow?.learning_experience?.guided_practice || ''}</p>
                    <p><strong>Mastery Check:</strong> {flow?.learning_experience?.mastery_check || ''}</p>
                    <p><strong>Collaboration & Inclusion:</strong> {flow?.learning_experience?.collaboration_inclusion || ''}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* V. Integration and Assessment */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase border-b-2 border-blue-800 pb-1">V. Integration and Assessment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-black p-4">
            <p><strong>Integration Opportunities:</strong> {data.integration_and_assessment?.opportunities_for_integration || ''}</p>
            <p><strong>Formative Assessment:</strong> {data.integration_and_assessment?.formative_assessment_tasks || ''}</p>
            <p><strong>Extended Learning:</strong> {data.integration_and_assessment?.extended_learning_opportunities || ''}</p>
            <p><strong>Parent Guide Questions:</strong> {data.integration_and_assessment?.parent_guide_questions || ''}</p>
          </div>
        </section>

        {/* VI. Compliance Self-Check */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase border-b-2 border-blue-800 pb-1">VI. Compliance Self-Check</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px]">
            <div className="flex items-center space-x-2 border border-black p-2">
              <span className={data.self_check_compliance?.objectives_aligned ? 'text-green-600 font-bold' : 'text-red-600'}>
                {data.self_check_compliance?.objectives_aligned ? '✓' : '✗'}
              </span>
              <span>Objectives Aligned</span>
            </div>
            <div className="flex items-center space-x-2 border border-black p-2">
              <span className={data.self_check_compliance?.learning_design_embedded ? 'text-green-600 font-bold' : 'text-red-600'}>
                {data.self_check_compliance?.learning_design_embedded ? '✓' : '✗'}
              </span>
              <span>Learning Design Embedded</span>
            </div>
            <div className="flex items-center space-x-2 border border-black p-2">
              <span className={data.self_check_compliance?.assessment_strategies_met ? 'text-green-600 font-bold' : 'text-red-600'}>
                {data.self_check_compliance?.assessment_strategies_met ? '✓' : '✗'}
              </span>
              <span>Assessment Strategies Met</span>
            </div>
            <div className="flex items-center space-x-2 border border-black p-2">
              <span className={data.self_check_compliance?.inclusion_present ? 'text-green-600 font-bold' : 'text-red-600'}>
                {data.self_check_compliance?.inclusion_present ? '✓' : '✗'}
              </span>
              <span>Inclusion Present</span>
            </div>
          </div>
        </section>

        {/* Footer & Disclosure */}
        <footer className="mt-8 pt-4 border-t border-black space-y-4">
          <p className="italic text-gray-600 text-[10px]">{data.footer?.declaration_of_ai_use || ''}</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mt-8">
            <div>
              <p className="font-bold underline uppercase">{finalSignatories.prepared_by?.name || '____________________'}</p>
              <p className="text-[10px] uppercase font-semibold">Prepared By: {finalSignatories.prepared_by?.title || ''}</p>
            </div>
            <div>
              <p className="font-bold underline uppercase">{finalSignatories.checked_by?.name || '____________________'}</p>
              <p className="text-[10px] uppercase font-semibold">Checked By: {finalSignatories.checked_by?.title || ''}</p>
            </div>
            <div>
              <p className="font-bold underline uppercase">{finalSignatories.reviewed_by?.name || '____________________'}</p>
              <p className="text-[10px] uppercase font-semibold">Reviewed By: {finalSignatories.reviewed_by?.title || ''}</p>
            </div>
            <div>
              <p className="font-bold underline uppercase">{finalSignatories.noted_by?.name || '____________________'}</p>
              <p className="text-[10px] uppercase font-semibold">Noted By: {finalSignatories.noted_by?.title || ''}</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
