import { DepEdLessonPlan } from '@/types';

interface PDFTemplateProps {
  data: DepEdLessonPlan | null;
}

export function PDFTemplate({ data }: PDFTemplateProps) {
  if (!data) return null;

  const sessionMatrix = data.session_matrix || {};
  const activeSessions = Object.keys(sessionMatrix)
    .filter((k) => k.startsWith('session_'))
    .sort();

  return (
    <div className="p-8 font-serif text-[9.5pt] leading-relaxed bg-white w-[210mm] min-h-[297mm] mx-auto text-black print:p-0 print:w-full print:min-h-0">
      {/* Subject Header */}
      <div className="text-center mb-6">
        <h1 className="text-lg font-bold uppercase tracking-wider border-b border-black pb-1 mb-1">
          {data.header?.subject_header || 'LESSON PLAN'}
        </h1>
        <p className="text-[8pt] italic text-gray-500 uppercase tracking-widest">
          Department of Education • Schools Division Office of Bataan • Limay SHS
        </p>
      </div>

      <div className="space-y-6">
        {/* 1. Metadata and Header Structure */}
        <section className="break-inside-avoid">
          <h2 className="font-bold text-[10pt] uppercase tracking-wide mb-2 bg-gray-100 p-1 border-l-4 border-black">
            1. Metadata & Administrative Details
          </h2>
          <table className="w-full border-collapse border border-black text-[9pt]">
            <tbody>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Lesson Title</td>
                <td className="border border-black p-2 w-1/4" colSpan={3}>
                  {data.header?.lesson_title || ''}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Learning Area/s</td>
                <td className="border border-black p-2 w-1/4">{data.header?.learning_area || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Name of Teacher/s</td>
                <td className="border border-black p-2 w-1/4">{data.header?.teachers || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50">Grade Level & Section</td>
                <td className="border border-black p-2">{data.header?.grade_level_section || ''}</td>
                <td className="border border-black p-2 font-bold bg-gray-50">No. of Sessions</td>
                <td className="border border-black p-2">
                  {data.header?.no_of_sessions || activeSessions.length} Session(s)
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50">References</td>
                <td className="border border-black p-2" colSpan={3}>
                  {data.header?.references && data.header.references.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-0.5">
                      {data.header.references.map((ref, i) => (
                        <li key={i}>{ref}</li>
                      ))}
                    </ul>
                  ) : (
                    'N/A'
                  )}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50">Declaration of AI Use</td>
                <td className="border border-black p-2 text-[8pt] italic text-gray-700 leading-normal" colSpan={3}>
                  {data.header?.declaration_of_ai_use || ''}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* 2. Core Intentions and Standards Alignment */}
        <section className="break-inside-avoid">
          <h2 className="font-bold text-[10pt] uppercase tracking-wide mb-2 bg-gray-100 p-1 border-l-4 border-black">
            2. Core Intentions & Standards Alignment
          </h2>
          <div className="space-y-3">
            <div className="border border-black p-3 bg-slate-50/50 rounded-sm">
              <h3 className="font-bold text-[9pt] underline mb-1 uppercase">Intentions Block</h3>
              <p className="text-[9pt] leading-normal">{data.intentions?.intentions_block || ''}</p>
              
              <div className="mt-2 pt-2 border-t border-dotted border-gray-400 text-[8.5pt] text-gray-600 italic">
                <strong>Learner-Centric Context Reminder:</strong> {data.intentions?.learner_centric_context_reminder || ''}
              </div>
            </div>

            <table className="w-full border-collapse border border-black text-[9pt]">
              <tbody>
                <tr>
                  <td className="border border-black p-2 font-bold bg-gray-50 w-1/4">Learning Competency (Codes)</td>
                  <td className="border border-black p-2">{data.intentions?.curriculum_standards?.learning_competency || ''}</td>
                </tr>
                <tr>
                  <td className="border border-black p-2 font-bold bg-gray-50">Content Standard</td>
                  <td className="border border-black p-2">{data.intentions?.curriculum_standards?.content_standard || ''}</td>
                </tr>
                <tr>
                  <td className="border border-black p-2 font-bold bg-gray-50">Performance Standard</td>
                  <td className="border border-black p-2">{data.intentions?.curriculum_standards?.performance_standard || ''}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Session Matrix (Objectives & Learner Context) */}
        <section className="break-inside-avoid">
          <h2 className="font-bold text-[10pt] uppercase tracking-wide mb-2 bg-gray-100 p-1 border-l-4 border-black">
            3. Session Matrix (Objectives & Learner Context)
          </h2>
          <table className="w-full border-collapse border border-black text-[9pt]">
            <thead>
              <tr className="bg-gray-50 text-center uppercase font-bold">
                <th className="border border-black p-2 w-[18%]">Component Row</th>
                {activeSessions.map((session, idx) => (
                  <th key={session} className="border border-black p-2">
                    Session {idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 text-center">Learning Objectives</td>
                {activeSessions.map((session) => (
                  <td key={session} className="border border-black p-2 align-top text-gray-800">
                    {sessionMatrix[session]?.learning_objectives || ''}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 text-center">Learner Context</td>
                {activeSessions.map((session) => (
                  <td key={session} className="border border-black p-2 align-top text-gray-800">
                    {sessionMatrix[session]?.learner_context || ''}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>

        {/* 4. The Learning Experience Journey */}
        <section className="space-y-4">
          <h2 className="font-bold text-[10pt] uppercase tracking-wide bg-gray-100 p-1 border-l-4 border-black">
            4. The Learning Experience Journey
          </h2>
          
          <div className="space-y-6">
            {activeSessions.map((session, idx) => {
              const journey = data.learning_experience_journey?.[session];
              if (!journey) return null;

              return (
                <div key={session} className="border border-black p-4 space-y-4 break-inside-avoid">
                  <h3 className="font-bold uppercase text-[9.5pt] border-b border-black pb-1 bg-gray-50 p-1">
                    Session {idx + 1} Journey
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[9pt]">
                    {/* Left Column: Pre-Lesson and Resources */}
                    <div className="space-y-4">
                      <div className="border-l-2 border-emerald-700 pl-2">
                        <h4 className="font-bold text-emerald-800 text-[9pt] uppercase mb-1">A. Pre-Lesson (Introductory & Anticipatory)</h4>
                        <p className="text-gray-800 leading-relaxed">{journey.pre_lesson || ''}</p>
                      </div>

                      <div className="border-l-2 border-emerald-700 pl-2 bg-slate-50/50 p-2">
                        <h4 className="font-bold text-emerald-800 text-[9pt] uppercase mb-1">C. Learning Resources</h4>
                        <ul className="list-disc pl-4 space-y-0.5 mb-2 text-gray-800">
                          {journey.learning_resources?.assets?.map((asset, i) => (
                            <li key={i}>{asset}</li>
                          )) || <li>N/A</li>}
                        </ul>
                        <p className="text-[8.5pt] text-red-900 italic leading-snug">
                          <strong>Contingency Clause:</strong> {journey.learning_resources?.contingency_clause || ''}
                        </p>
                      </div>
                    </div>

                    {/* Right Column: Flow and Integration */}
                    <div className="space-y-4">
                      <div className="border-l-2 border-emerald-700 pl-2">
                        <h4 className="font-bold text-emerald-800 text-[9pt] uppercase mb-1">B. Flow (Core Activities & Principles)</h4>
                        <p className="text-gray-800 leading-relaxed mb-2"><strong>Activities:</strong> {journey.flow?.activities || ''}</p>
                        <p className="text-[8.5pt] text-gray-600 bg-gray-100 p-1.5 rounded-sm">
                          <strong>Pedagogical Integrations:</strong> {journey.flow?.design_principles_notes || ''}
                        </p>
                      </div>

                      <div className="border-l-2 border-emerald-700 pl-2">
                        <h4 className="font-bold text-emerald-800 text-[9pt] uppercase mb-1">D. Integration Grid</h4>
                        <table className="w-full border-collapse border border-gray-300 text-[8.5pt]">
                          <tbody>
                            <tr>
                              <td className="border border-gray-300 p-1 font-semibold bg-gray-50 w-1/3">Entrepreneurship</td>
                              <td className="border border-gray-300 p-1 text-gray-800">{journey.integration_grid?.entrepreneurship || 'N/A'}</td>
                            </tr>
                            <tr>
                              <td className="border border-gray-300 p-1 font-semibold bg-gray-50">Work Immersion</td>
                              <td className="border border-gray-300 p-1 text-gray-800">{journey.integration_grid?.work_immersion || 'N/A'}</td>
                            </tr>
                            <tr>
                              <td className="border border-gray-300 p-1 font-semibold bg-gray-50">Mathematics</td>
                              <td className="border border-gray-300 p-1 text-gray-800">{journey.integration_grid?.mathematics || 'N/A'}</td>
                            </tr>
                            <tr>
                              <td className="border border-gray-300 p-1 font-semibold bg-gray-50">Science</td>
                              <td className="border border-gray-300 p-1 text-gray-800">{journey.integration_grid?.science || 'N/A'}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Continuous Evaluation (Assessment Block) */}
        <section className="break-inside-avoid">
          <h2 className="font-bold text-[10pt] uppercase tracking-wide mb-2 bg-gray-100 p-1 border-l-4 border-black">
            5. Continuous Evaluation (Assessment Block)
          </h2>
          <table className="w-full border-collapse border border-black text-[9pt]">
            <thead>
              <tr className="bg-gray-50 text-center uppercase font-bold">
                <th className="border border-black p-2 w-[18%]">Evaluation Component</th>
                {activeSessions.map((session, idx) => (
                  <th key={session} className="border border-black p-2">
                    Session {idx + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 text-center">Formative Assessment</td>
                {activeSessions.map((session) => (
                  <td key={session} className="border border-black p-2 align-top text-gray-800">
                    {data.continuous_evaluation?.[session]?.formative_assessment || ''}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-gray-50 text-center">Feedback Channel / System</td>
                {activeSessions.map((session) => (
                  <td key={session} className="border border-black p-2 align-top text-gray-800">
                    {data.continuous_evaluation?.[session]?.feedback_system || ''}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>

        {/* 6. Ways Forward (Post-Lesson Reflection) */}
        <section className="break-inside-avoid border border-black p-4 bg-slate-50/20">
          <h2 className="font-bold text-[10pt] uppercase tracking-wide mb-3 bg-gray-100 p-1 border-l-4 border-black -mx-4 -mt-4">
            6. Ways Forward (Post-Lesson Reflection)
          </h2>
          <div className="space-y-3 text-[9pt]">
            <div>
              <strong className="underline uppercase text-gray-700">Extended Learning Opportunities:</strong>
              <p className="mt-1 text-gray-800 leading-relaxed">{data.ways_forward?.extended_learning_opportunities || ''}</p>
            </div>
            
            <div className="pt-2 border-t border-gray-200">
              <strong className="underline uppercase text-gray-700">Reflections & Self-Evaluation:</strong>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                <div className="bg-white p-2 border border-gray-200">
                  <span className="font-semibold text-emerald-800 text-[8.5pt] uppercase block mb-1">Self-Evaluation Notes</span>
                  <p className="text-[8.5pt] text-gray-800">{data.ways_forward?.reflections?.self_evaluation || ''}</p>
                </div>
                <div className="bg-white p-2 border border-gray-200">
                  <span className="font-semibold text-emerald-800 text-[8.5pt] uppercase block mb-1">Emerging Learner Interests</span>
                  <p className="text-[8.5pt] text-gray-800">{data.ways_forward?.reflections?.emerging_interests || ''}</p>
                </div>
                <div className="bg-white p-2 border border-gray-200">
                  <span className="font-semibold text-emerald-800 text-[8.5pt] uppercase block mb-1">Escalation to Instructional Coach</span>
                  <p className="text-[8.5pt] text-gray-800">{data.ways_forward?.reflections?.coaching_escalation || ''}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Lesson Planning Self-Check & Peer Coaching Rubric */}
        <section className="break-inside-avoid">
          <h2 className="font-bold text-[10pt] uppercase tracking-wide mb-2 bg-gray-100 p-1 border-l-4 border-black">
            7. Self-Check & Peer Coaching Rubric
          </h2>
          <table className="w-full border-collapse border border-black text-[8.5pt] leading-normal">
            <thead>
              <tr className="bg-gray-50 uppercase font-bold text-center">
                <th className="border border-black p-2 w-[55%]">Evaluation Criterion</th>
                <th className="border border-black p-2 w-[15%]">State</th>
                <th className="border border-black p-2 w-[30%]">Justification / Notes for Improvement</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-2">Intentions are clearly stated, with appropriate learning competencies articulated.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.intentions_clearly_stated?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.intentions_clearly_stated?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">Intentions are evident across all sections, there is coherence.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.intentions_coherent?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.intentions_coherent?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">Learning experience is clear - another teacher can implement this lesson without additional explanation.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.learning_experience_clear?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.learning_experience_clear?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">Learning experience is well-designed, with intentionally embedded Learning Design Principles.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.learning_experience_embedded_principles?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.learning_experience_embedded_principles?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">Learning experience maximizes available opportunities for integration.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.learning_experience_integration?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.learning_experience_integration?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">Learning experience is inclusive, provides opportunities to support learners with disabilities, barriers, and unique contexts.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.learning_experience_inclusive?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.learning_experience_inclusive?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">Assessment strategies are integrated throughout the session to see learners' progress or if they need support.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.assessment_strategies_integrated?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.assessment_strategies_integrated?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">Assessment strategies generate evidence if learning is successful.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.assessment_strategies_successful?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.assessment_strategies_successful?.justification || ''}</td>
              </tr>
              <tr>
                <td className="border border-black p-2">The following interventions are actionable, providing ways to extend or adjust learning based on reflections.</td>
                <td className="border border-black p-2 font-bold text-center">{data.self_check_rubric?.interventions_actionable?.state || '[Not Yet]'}</td>
                <td className="border border-black p-2 text-gray-700">{data.self_check_rubric?.interventions_actionable?.justification || ''}</td>
              </tr>
              <tr className="bg-gray-50">
                <td className="border border-black p-2 font-bold">Notes for my instructional coaching session:</td>
                <td className="border border-black p-2 text-center font-bold text-gray-500">-</td>
                <td className="border border-black p-2 text-gray-800 italic leading-snug">{data.self_check_rubric?.coaching_session_notes || ''}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
