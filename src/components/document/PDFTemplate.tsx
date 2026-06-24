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
    <div className="bg-white text-black p-4" style={{ fontFamily: 'Arial, sans-serif', fontSize: '9.5pt', lineHeight: 'normal' }}>
      {/* Subject Header */}
      <div style={{ textAlign: 'center', marginBottom: '15px' }}>
        <h1 style={{ fontSize: '13pt', fontWeight: 'bold', margin: '0 0 2px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {data.header?.subject_header || 'LESSON PLAN'}
        </h1>
        <p style={{ fontSize: '7.5pt', margin: 0, textTransform: 'uppercase', color: '#666', letterSpacing: '1px' }}>
          Department of Education • Schools Division Office of Bataan • Limay SHS
        </p>
      </div>

      {/* Table 1: Administrative Details, Intentions & Standards */}
      <table border={1} cellSpacing={0} cellPadding={6} style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#000', marginBottom: '15px' }}>
        <tbody>
          <tr>
            <td style={{ width: '25%', fontWeight: 'bold', border: '1px solid black' }}>Lesson Title</td>
            <td colSpan={activeSessions.length} style={{ border: '1px solid black' }}>
              {data.header?.lesson_title || ''}
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', border: '1px solid black' }}>Learning Area/s</td>
            <td colSpan={activeSessions.length} style={{ border: '1px solid black' }}>
              {data.header?.learning_area || ''}
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', border: '1px solid black' }}>Name of Teacher/s</td>
            <td colSpan={activeSessions.length} style={{ border: '1px solid black' }}>
              {data.header?.teachers || ''}
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', border: '1px solid black' }}>Grade Level and Section</td>
            <td colSpan={activeSessions.length} style={{ border: '1px solid black' }}>
              {data.header?.grade_level_section || ''}
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', border: '1px solid black' }}>No. of Sessions</td>
            <td colSpan={activeSessions.length} style={{ border: '1px solid black' }}>
              {data.header?.no_of_sessions || activeSessions.length} Session(s)
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', border: '1px solid black' }}>References</td>
            <td colSpan={activeSessions.length} style={{ border: '1px solid black' }}>
              {data.header?.references && data.header.references.length > 0 ? (
                Array.isArray(data.header.references)
                  ? data.header.references.join('; ')
                  : data.header.references
              ) : 'N/A'}
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', border: '1px solid black' }}>Declaration of AI use</td>
            <td colSpan={activeSessions.length} style={{ fontSize: '8.5pt', color: '#333', border: '1px solid black' }}>
              {data.header?.declaration_of_ai_use || ''}
            </td>
          </tr>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold' }}>
            <td style={{ border: '1px solid black' }}>Intentions.</td>
            <td colSpan={activeSessions.length} style={{ fontWeight: 'normal', fontSize: '8.5pt', border: '1px solid black' }}>
              <div style={{ marginBottom: '4px' }}><strong>Intentions Block:</strong> {data.intentions?.intentions_block || ''}</div>
              <div style={{ fontStyle: 'italic' }}><strong>Learner-Centric Context Reminder:</strong> {data.intentions?.learner_centric_context_reminder || ''}</div>
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Learning Competency and Curriculum Standards</td>
            <td colSpan={activeSessions.length} style={{ border: '1px solid black' }}>
              <strong>Learning Competency:</strong> {data.intentions?.curriculum_standards?.learning_competency || ''}<br/><br/>
              <strong>Content Standard:</strong> {data.intentions?.curriculum_standards?.content_standard || ''}<br/><br/>
              <strong>Performance Standard:</strong> {data.intentions?.curriculum_standards?.performance_standard || ''}
            </td>
          </tr>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold', textAlign: 'center' }}>
            <td style={{ border: '1px solid black' }}></td>
            {activeSessions.map((session, idx) => (
              <td key={session} style={{ width: `${(75 / activeSessions.length).toFixed(2)}%`, border: '1px solid black' }}>Session {idx + 1}</td>
            ))}
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Learning Objectives</td>
            {activeSessions.map((session) => (
              <td key={session} style={{ verticalAlign: 'top', border: '1px solid black' }}>
                {sessionMatrix[session]?.learning_objectives || ''}
              </td>
            ))}
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Learner Context</td>
            <td colSpan={activeSessions.length} style={{ verticalAlign: 'top', border: '1px solid black' }}>
              {sessionMatrix.learner_context_summary || ''}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Table 2: Learning Experience Journey, Assessment & Ways Forward */}
      <table border={1} cellSpacing={0} cellPadding={6} style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#000', marginBottom: '15px' }}>
        <tbody>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold' }}>
            <td style={{ width: '25%', border: '1px solid black' }}>Learning Experience.</td>
            <td colSpan={activeSessions.length} style={{ fontWeight: 'normal', fontSize: '8.5pt', border: '1px solid black' }}>
              A learning experience is like a thoughtfully designed journey...
            </td>
          </tr>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold', textAlign: 'center' }}>
            <td style={{ border: '1px solid black' }}></td>
            {activeSessions.map((session, idx) => (
              <td key={session} style={{ width: `${(75 / activeSessions.length).toFixed(2)}%`, border: '1px solid black' }}>Session {idx + 1}</td>
            ))}
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Pre-Lesson</td>
            {activeSessions.map((session) => {
              const journey = data.learning_experience_journey?.[session];
              return (
                <td key={session} style={{ verticalAlign: 'top', border: '1px solid black' }}>
                  {journey?.pre_lesson || ''}
                </td>
              );
            })}
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Flow</td>
            {activeSessions.map((session) => {
              const journey = data.learning_experience_journey?.[session];
              return (
                <td key={session} style={{ height: '150px', verticalAlign: 'top', border: '1px solid black' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <strong>Activities:</strong><br/>
                    {journey?.flow?.activities || ''}
                  </div>
                  <div style={{ fontSize: '8pt', color: '#555', backgroundColor: '#f5f5f5', padding: '6px', borderRadius: '2px', fontStyle: 'italic' }}>
                    <strong>Pedagogical Integrations:</strong><br/>
                    {journey?.flow?.design_principles_notes || ''}
                  </div>
                </td>
              );
            })}
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Learning Resources</td>
            {activeSessions.map((session) => {
              const journey = data.learning_experience_journey?.[session];
              return (
                <td key={session} style={{ verticalAlign: 'top', border: '1px solid black' }}>
                  <ul style={{ margin: 0, paddingLeft: '15px', fontSize: '9pt' }}>
                    {journey?.learning_resources?.assets?.map((asset, i) => (
                      <li key={i}>{asset}</li>
                    )) || <li>N/A</li>}
                  </ul>
                  <div style={{ fontSize: '8.5pt', color: '#c2410c', fontStyle: 'italic', marginTop: '6px' }}>
                    <strong>Contingency Option:</strong> {journey?.learning_resources?.contingency_clause || ''}
                  </div>
                </td>
              );
            })}
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Opportunities for integration</td>
            {activeSessions.map((session, idx) => {
              const journey = data.learning_experience_journey?.[session];
              let integrationLabel = '';
              let integrationValue = '';
              if (idx === 0) {
                integrationLabel = 'Entrepreneurship';
                integrationValue = journey?.integration_grid?.entrepreneurship || 'N/A';
              } else if (idx === 1) {
                integrationLabel = 'Mathematics';
                integrationValue = journey?.integration_grid?.mathematics || 'N/A';
              } else if (idx === 2) {
                integrationLabel = 'Science';
                integrationValue = journey?.integration_grid?.science || 'N/A';
              } else if (idx === 3) {
                integrationLabel = 'Work Immersion';
                integrationValue = journey?.integration_grid?.work_immersion || 'N/A';
              } else {
                integrationLabel = 'Integration';
                integrationValue = 'N/A';
              }
              return (
                <td key={session} style={{ verticalAlign: 'top', border: '1px solid black' }}>
                  <strong>{integrationLabel}:</strong><br/>
                  {integrationValue}
                </td>
              );
            })}
            {/* Fill empty cells if total sessions is less than 4 */}
            {Array.from({ length: Math.max(0, 4 - activeSessions.length) }).map((_, i) => {
              const idx = activeSessions.length + i;
              let integrationLabel = '';
              if (idx === 0) integrationLabel = 'Entrepreneurship';
              else if (idx === 1) integrationLabel = 'Mathematics';
              else if (idx === 2) integrationLabel = 'Science';
              else if (idx === 3) integrationLabel = 'Work Immersion';
              return (
                <td key={`empty-int-${i}`} style={{ verticalAlign: 'top', border: '1px solid black' }}>
                  <strong>{integrationLabel}:</strong>
                </td>
              );
            })}
          </tr>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold' }}>
            <td style={{ border: '1px solid black' }}>Assessment.</td>
            <td colSpan={activeSessions.length} style={{ fontWeight: 'normal', fontSize: '8.5pt', border: '1px solid black' }}>
              Assessments reveal what learners have gained...
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Formative Assessment</td>
            {activeSessions.map((session) => {
              const evaluation = data.continuous_evaluation?.[session];
              return (
                <td key={session} style={{ verticalAlign: 'top', border: '1px solid black' }}>
                  <div style={{ marginBottom: '6px' }}>
                    <strong>Assessment Tasks:</strong><br/>
                    {evaluation?.formative_assessment || ''}
                  </div>
                  <div style={{ fontSize: '8.5pt', color: '#444', fontStyle: 'italic' }}>
                    <strong>Feedback Channel:</strong> {evaluation?.feedback_system || ''}
                  </div>
                </td>
              );
            })}
          </tr>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold' }}>
            <td style={{ border: '1px solid black' }}>Ways Forward.</td>
            <td colSpan={activeSessions.length} style={{ fontWeight: 'normal', fontSize: '8.5pt', border: '1px solid black' }}>
              Meaningful learning can also happen beyond the classroom...
            </td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Extended learning opportunities</td>
            {activeSessions.map((session) => {
              const journey = data.learning_experience_journey?.[session];
              return (
                <td key={session} style={{ verticalAlign: 'top', border: '1px solid black' }}>
                  {journey?.extended_learning_opportunities || ''}
                </td>
              );
            })}
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '1px solid black' }}>Reflections</td>
            <td colSpan={activeSessions.length} style={{ height: '100px', verticalAlign: 'top', border: '1px solid black' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
                <div>
                  <span style={{ fontWeight: 'bold', fontSize: '8.5pt', color: '#166534', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>Self-Evaluation Notes</span>
                  <p style={{ margin: 0, fontSize: '8.5pt' }}>{data.ways_forward?.reflections?.self_evaluation || ''}</p>
                </div>
                <div>
                  <span style={{ fontWeight: 'bold', fontSize: '8.5pt', color: '#166534', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>Emerging Learner Interests</span>
                  <p style={{ margin: 0, fontSize: '8.5pt' }}>{data.ways_forward?.reflections?.emerging_interests || ''}</p>
                </div>
                <div>
                  <span style={{ fontWeight: 'bold', fontSize: '8.5pt', color: '#166534', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>Coaching Session Prompts</span>
                  <p style={{ margin: 0, fontSize: '8.5pt' }}>{data.ways_forward?.reflections?.coaching_escalation || ''}</p>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Table 3: Rubric */}
      <table border={1} cellSpacing={0} cellPadding={6} style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#000' }}>
        <thead>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold' }}>
            <th style={{ width: '55%', textAlign: 'left', border: '1px solid black' }}>7. Self-Check & Peer Coaching Rubric</th>
            <th style={{ width: '15%', textAlign: 'center', border: '1px solid black' }}>State</th>
            <th style={{ width: '30%', textAlign: 'left', border: '1px solid black' }}>Justification / Notes for Improvement</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ border: '1px solid black' }}>Intentions are clearly stated, with appropriate learning competencies articulated.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.intentions_clearly_stated?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.intentions_clearly_stated?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>Intentions are evident across all sections, there is coherence.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.intentions_coherent?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.intentions_coherent?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>Learning experience is clear - another teacher can implement this lesson without additional explanation.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_clear?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_clear?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>Learning experience is well-designed, with intentionally embedded Learning Design Principles.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_embedded_principles?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_embedded_principles?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>Learning experience maximizes available opportunities for integration.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_integration?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_integration?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>Learning experience is inclusive, provides opportunities to support learners with disabilities, barriers, and unique contexts.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_inclusive?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.learning_experience_inclusive?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>Assessment strategies are integrated throughout the session to see learners' progress or if they need support.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.assessment_strategies_integrated?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.assessment_strategies_integrated?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>Assessment strategies generate evidence if learning is successful.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.assessment_strategies_successful?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.assessment_strategies_successful?.justification || ''}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid black' }}>The following interventions are actionable, providing ways to extend or adjust learning based on reflections.</td>
            <td style={{ fontWeight: 'bold', textAlign: 'center', border: '1px solid black' }}>{data.self_check_rubric?.interventions_actionable?.state || '[Not Yet]'}</td>
            <td style={{ border: '1px solid black' }}>{data.self_check_rubric?.interventions_actionable?.justification || ''}</td>
          </tr>
          <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold' }}>
            <td style={{ border: '1px solid black' }}>Notes for my instructional coaching session:</td>
            <td style={{ textAlign: 'center', border: '1px solid black' }}>-</td>
            <td style={{ fontStyle: 'italic', fontWeight: 'normal', border: '1px solid black' }}>{data.self_check_rubric?.coaching_session_notes || ''}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
