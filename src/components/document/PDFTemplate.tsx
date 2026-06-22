import { SelectedSignatory, DepEdLessonPlan } from '@/types';

interface PDFTemplateProps {
  data: DepEdLessonPlan | null;
  signatories?: SelectedSignatory[];
}

export function PDFTemplate({ data, signatories }: PDFTemplateProps) {
  if (!data) return null;

  // Merge signatories from prop if they exist to override data.footer.signatories
  const baseSignatories = data?.footer?.signatories || {
    prepared_by: { name: '', title: '' },
    checked_by: { name: '', title: '' },
    reviewed_by: { name: '', title: '' },
    noted_by: { name: '', title: '' }
  };

  const finalSignatories = { ...baseSignatories };
  if (signatories && Array.isArray(signatories)) {
    signatories.forEach(sig => {
      const role = sig.role.toLowerCase();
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

  return (
    <div className="p-8 font-sans text-[10pt] leading-tight bg-white w-[210mm] min-h-[297mm] mx-auto text-black print:m-0 print:w-full print:min-h-0">
      {/* Header Section */}
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold uppercase tracking-widest border-b-2 border-black pb-2 mb-1">
          DepEd Lesson Plan (DO 3 s.2026)
        </h1>
        <p className="text-[8pt] italic text-gray-500">Formulated via Limay SHS Planner • AI Assisted</p>
      </div>

      <div className="space-y-6">
        {/* I. Header Information */}
        <section>
          <table className="w-full border-collapse border border-black">
            <tbody>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-100 w-1/4">Teacher(s)</td>
                <td className="border border-black p-2 w-1/4">{data.header?.teachers || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-100 w-1/4">Learning Area</td>
                <td className="border border-black p-2 w-1/4">{data.header?.learning_area || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-100">Grade Level</td>
                <td className="border border-black p-2">{data.header?.grade_level || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-100">Section & Time</td>
                <td className="border border-black p-2">{data.header?.section_and_time || ''}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* II. Curriculum Alignment */}
        <section>
          <h2 className="font-bold text-[11pt] uppercase mb-2 border-l-4 border-black pl-2">II. Curriculum Alignment</h2>
          <div className="border border-black p-2 mb-4">
            <p className="font-bold underline mb-1 text-[9pt]">Learning Competencies:</p>
            <ul className="list-disc list-inside pl-2 space-y-1">
              {data.curriculum_alignment?.learning_competencies?.map((c, i) => (
                <li key={i}>{c}</li>
              )) || <li>No competencies defined</li>}
            </ul>
          </div>

          <table className="w-full border-collapse border border-black text-[9pt]">
            <thead>
              <tr className="bg-gray-100 text-center uppercase font-bold">
                <th className="border border-black p-2 w-[20%]">Instructional Matrix</th>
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
                  <td key={session} className="border border-black p-2">
                    {(matrix as any)[session]?.smaller_knowledge_tasks || ''}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50">Evidence of Learning</td>
                {activeSessions.map((session) => (
                  <td key={session} className="border border-black p-2">
                    {(matrix as any)[session]?.evidence_of_learning || ''}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50">Applicable Standards</td>
                {activeSessions.map((session) => (
                  <td key={session} className="border border-black p-2">
                    {(matrix as any)[session]?.applicable_standards || ''}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>

        {/* III. Learning Resources */}
        <section>
          <h2 className="font-bold text-[11pt] uppercase mb-2 border-l-4 border-black pl-2">III. Learning Resources</h2>
          <table className="w-full border-collapse border border-black text-[9pt]">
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
                  <td key={session} className="border border-black p-2 align-top min-h-[1in]">
                    <ul className="list-disc list-inside space-y-0.5">
                      {(data.learning_resources as any)?.[session]?.map((r: string, i: number) => <li key={i}>{r}</li>)}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td colSpan={activeSessions.length} className="border border-black p-2 bg-gray-50">
                  <strong>Emergency Alternatives:</strong> {data.learning_resources?.emergency_alternatives || ''}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* IV. Instructional Flow */}
        <section>
          <h2 className="font-bold text-[11pt] uppercase mb-4 border-l-4 border-black pl-2">IV. Instructional Flow</h2>
          <div className="space-y-6">
            {activeSessions.map((sessionKey, idx) => {
              const flow = data[`instructional_flow_${sessionKey}` as keyof DepEdLessonPlan] as any;
              if (!flow) return null;
              
              return (
                <div key={sessionKey} className="break-inside-avoid">
                  <h3 className="font-bold uppercase text-[10pt] border-b border-black mb-2 pb-1">
                    Session {idx + 1} Flow
                  </h3>
                  <table className="w-full border-collapse border border-black text-[9pt]">
                    <tbody>
                      <tr className="bg-gray-50 font-bold">
                        <td className="border border-black p-2 w-1/3">Stage</td>
                        <td className="border border-black p-2 w-2/3">Details</td>
                      </tr>
                      <tr>
                        <td className="border border-black p-2 font-bold italic">Pre-Lesson</td>
                        <td className="border border-black p-2">
                          <p><strong>Teacher Action:</strong> {flow?.pre_lesson?.teacher_action || ''}</p>
                          <p className="mt-1"><strong>Learner Readiness:</strong> {flow?.pre_lesson?.learner_readiness || ''}</p>
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-black p-2 font-bold italic">Learning Experience</td>
                        <td className="border border-black p-2 space-y-2">
                          <p><strong>Activity:</strong> {flow?.learning_experience?.activity || ''}</p>
                          <p><strong>Objectives Clarity:</strong> {flow?.learning_experience?.objectives_clarity || ''}</p>
                          <p><strong>Guided Practice:</strong> {flow?.learning_experience?.guided_practice || ''}</p>
                          <p><strong>Mastery Check:</strong> {flow?.learning_experience?.mastery_check || ''}</p>
                          <p><strong>Collaboration & Inclusion:</strong> {flow?.learning_experience?.collaboration_inclusion || ''}</p>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>
        </section>

        {/* V. Integration & Assessment */}
        <section className="break-inside-avoid">
          <h2 className="font-bold text-[11pt] uppercase mb-2 border-l-4 border-black pl-2">V. Integration & Assessment</h2>
          <div className="border border-black p-4 space-y-2 text-[9pt]">
            <p><strong>Integration Opportunities:</strong> {data.integration_and_assessment?.opportunities_for_integration || ''}</p>
            <p><strong>Formative Assessment:</strong> {data.integration_and_assessment?.formative_assessment_tasks || ''}</p>
            <p><strong>Extended Learning:</strong> {data.integration_and_assessment?.extended_learning_opportunities || ''}</p>
            <p><strong>Parent Guide Questions:</strong> {data.integration_and_assessment?.parent_guide_questions || ''}</p>
          </div>
        </section>

        {/* VI. Compliance Check */}
        <section className="break-inside-avoid">
          <h2 className="font-bold text-[11pt] uppercase mb-2 border-l-4 border-black pl-2">VI. Compliance Self-Check</h2>
          <div className="grid grid-cols-4 gap-0 border-t border-l border-black text-[8pt]">
            <div className="border-r border-b border-black p-2 flex items-center justify-between">
              <span>Objectives Aligned</span>
              <span className="font-bold">{data.self_check_compliance?.objectives_aligned ? '[✓]' : '[ ]'}</span>
            </div>
            <div className="border-r border-b border-black p-2 flex items-center justify-between">
              <span>Learning Design Embedded</span>
              <span className="font-bold">{data.self_check_compliance?.learning_design_embedded ? '[✓]' : '[ ]'}</span>
            </div>
            <div className="border-r border-b border-black p-2 flex items-center justify-between">
              <span>Assessment Strategies Met</span>
              <span className="font-bold">{data.self_check_compliance?.assessment_strategies_met ? '[✓]' : '[ ]'}</span>
            </div>
            <div className="border-r border-b border-black p-2 flex items-center justify-between">
              <span>Inclusion Present</span>
              <span className="font-bold">{data.self_check_compliance?.inclusion_present ? '[✓]' : '[ ]'}</span>
            </div>
          </div>
        </section>

        {/* Signatories Section */}
        <footer className="mt-12 pt-6 border-t border-black break-inside-avoid">
          <p className="italic text-[8pt] text-gray-500 mb-8">{data.footer?.declaration_of_ai_use || ''}</p>
          
          <div className="grid grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <p className="font-bold border-b border-black pb-1 uppercase">{finalSignatories.prepared_by?.name || ' '}</p>
              <p className="text-[8pt] font-semibold uppercase text-gray-600">Prepared By: {finalSignatories.prepared_by?.title || ''}</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold border-b border-black pb-1 uppercase">{finalSignatories.checked_by?.name || ' '}</p>
              <p className="text-[8pt] font-semibold uppercase text-gray-600">Checked By: {finalSignatories.checked_by?.title || ''}</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold border-b border-black pb-1 uppercase">{finalSignatories.reviewed_by?.name || ' '}</p>
              <p className="text-[8pt] font-semibold uppercase text-gray-600">Reviewed By: {finalSignatories.reviewed_by?.title || ''}</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold border-b border-black pb-1 uppercase">{finalSignatories.noted_by?.name || ' '}</p>
              <p className="text-[8pt] font-semibold uppercase text-gray-600">Noted By: {finalSignatories.noted_by?.title || ''}</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
