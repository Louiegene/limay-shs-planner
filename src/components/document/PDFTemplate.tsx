import { DepEdLessonPlan } from '@/types';
import { COTTemplate } from './COTTemplate';

interface PDFTemplateProps {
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

export function PDFTemplate({ data }: PDFTemplateProps) {
  if (!data) return null;

  if (data.cot_data) {
    return <COTTemplate lessonPlan={data} cotData={data.cot_data} />;
  }

  const sessionMatrix = data.session_matrix || {};
  const numSessions = data.header?.no_of_sessions || 4;
  const sessionsToRender = Array.from({ length: numSessions }, (_, i) => `session_${i + 1}`);
  const colSpanCount = sessionsToRender.length;

  const pageStyle: React.CSSProperties = {
    backgroundColor: 'white',
    color: 'black',
    boxSizing: 'border-box',
    width: '13in',
    minHeight: '8.5in',
    height: 'auto',
    padding: '0.3in 0.4in',
    position: 'relative',
    fontFamily: 'Arial, sans-serif',
    fontSize: '9pt',
    lineHeight: 1.25
  };

  return (
    <div className="pdf-document" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <style>{`
        .pdf-table {
          width: 100% !important;
          border-collapse: collapse !important;
          margin-bottom: 12px !important;
          table-layout: fixed !important;
        }
        .pdf-table td, .pdf-table th {
          padding: 4px 6px !important;
          border: 0.5pt solid #222222 !important;
          vertical-align: top !important;
          word-wrap: break-word !important;
          overflow-wrap: break-word !important;
          line-height: 1.25 !important;
          font-size: 8.5pt !important;
        }
        .section-header-row {
          background-color: #dbdbdb !important;
          font-weight: bold !important;
        }
        @media print {
          .pdf-document {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          tr {
            page-break-inside: avoid !important;
          }
          thead {
            display: table-header-group !important;
          }
        }
      `}</style>

      <div className="pdf-page shadow-md border border-gray-300 mb-0 print:shadow-none print:border-none" style={pageStyle}>
        {/* Header Title */}
        <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '11pt', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {data.header?.subject_header || 'LESSON PLAN'}
        </div>

        {/* Top Table: Administrative & Intentions */}
        <table className="pdf-table">
          <tbody>
            <tr>
              <td style={{ width: '23%', fontWeight: 'bold' }}>Lesson Title</td>
              <td colSpan={colSpanCount}>{formatMarkdown(data.header?.lesson_title)}</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold' }}>Learning Area/s</td>
              <td colSpan={colSpanCount}>{formatMarkdown(data.header?.learning_area)}</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold' }}>Name of Teacher/s</td>
              <td colSpan={colSpanCount}>{formatMarkdown(data.header?.teachers)}</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold' }}>Grade Level and Section</td>
              <td colSpan={colSpanCount}>{formatMarkdown(data.header?.grade_level_section)}</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold' }}>No. of Sessions</td>
              <td colSpan={colSpanCount}>{data.header?.no_of_sessions || 4} Session(s)</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold' }}>
                References<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>(books, websites, toolkits, etc.)</span>
              </td>
              <td colSpan={colSpanCount}>
                {data.header?.references && data.header.references.length > 0 ? (
                  Array.isArray(data.header.references)
                    ? formatMarkdown(data.header.references.join('; '))
                    : formatMarkdown(data.header.references)
                ) : 'N/A'}
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold' }}>
                Declaration of AI use<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Cite how AI was used.</span>
              </td>
              <td colSpan={colSpanCount} style={{ fontSize: '7.5pt', color: '#333', lineHeight: 1.2 }}>
                {formatMarkdown(data.header?.declaration_of_ai_use)}
              </td>
            </tr>
            <tr className="section-header-row">
              <td style={{ fontWeight: 'bold' }}>Intentions.</td>
              <td colSpan={colSpanCount} style={{ fontSize: '7.5pt', color: '#333', fontWeight: 'normal', lineHeight: 1.2 }}>
                Meaningful learning experiences are anchored in how we frame them. Start by deciding what you want learners to master by the end of the lesson - keep it clear and simple.<br/>
                <strong>Remember:</strong> {formatMarkdown(data.intentions?.learner_centric_context_reminder || 'Understanding your learners\' context ensures lessons connect with them.')}
                <div style={{ marginTop: '3px', borderTop: '0.5pt dotted #999', paddingTop: '2px', fontSize: '7.5pt' }}>
                  <strong>Intentions Block:</strong> {formatMarkdown(data.intentions?.intentions_block)}
                </div>
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Learning Competency and Standards:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Write competencies, content standards, performance standards.</span>
              </td>
              <td colSpan={colSpanCount}>
                <p style={{ margin: '0 0 3px 0' }}><strong>Learning Competency:</strong> {formatMarkdown(data.intentions?.curriculum_standards?.learning_competency)}</p>
                <p style={{ margin: '0 0 3px 0' }}><strong>Content Standard:</strong> {formatMarkdown(data.intentions?.curriculum_standards?.content_standard)}</p>
                <p style={{ margin: 0 }}><strong>Performance Standard:</strong> {formatMarkdown(data.intentions?.curriculum_standards?.performance_standard)}</p>
              </td>
            </tr>
          </tbody>
        </table>

        {/* Main Table: ILAW Matrix (Columns loop) */}
        <table className="pdf-table">
          <thead>
            <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold', textAlign: 'center' }}>
              <th style={{ width: '23%' }}>ILAW Matrix</th>
              {sessionsToRender.map((session, idx) => (
                <th key={session} style={{ width: `${77 / sessionsToRender.length}%` }}>Session {idx + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Row 1: Objectives */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Learning Objectives:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Knowledge, skills, or tasks derived from competency.</span>
              </td>
              {sessionsToRender.map((session) => (
                <td key={session}>
                  {formatMarkdown(sessionMatrix[session]?.learning_objectives)}
                </td>
              ))}
            </tr>

            {/* Row 2: Learner Context (Span 4) */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Learner Context:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Observations, performance, strengths, barriers.</span>
              </td>
              <td colSpan={colSpanCount}>
                {formatMarkdown(sessionMatrix.learner_context_summary)}
              </td>
            </tr>

            {/* Row 3: Section Header: Learning Experience */}
            <tr className="section-header-row">
              <td>Learning Experience.</td>
              <td colSpan={colSpanCount} style={{ fontSize: '7.5pt', fontWeight: 'normal', lineHeight: 1.2 }}>
                A learning experience is like a designed journey. Each activity and interaction builds toward safe, practical, and meaningful understanding of computer servicing, troubleshooting, and network service.
              </td>
            </tr>

            {/* Row 4: Pre-Lesson */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Pre-Lesson:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Help the learners get ready for the lesson.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session}>
                    {formatMarkdown(journey?.pre_lesson)}
                  </td>
                );
              })}
            </tr>

            {/* Row 5: Flow (Activities) */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Flow:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Activities implemented to meet learning objectives.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session}>
                    {journey ? (
                      <div>
                        {formatMarkdown(journey.flow?.activities)}
                      </div>
                    ) : ''}
                  </td>
                );
              })}
            </tr>

            {/* Row 6: Learning Resources */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Learning Resources:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Inclusive, available tools and contingency plans.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session}>
                    {journey ? (
                      <>
                        <ul style={{ margin: '0 0 4px 0', paddingLeft: '16px', fontSize: '8pt', listStyleType: 'disc' }}>
                          {journey.learning_resources?.assets?.map((asset: string, i: number) => (
                            <li key={i} style={{ listStyleType: 'disc', marginBottom: '2px' }}>{formatMarkdown(asset)}</li>
                          )) || <li style={{ listStyleType: 'none' }}>N/A</li>}
                        </ul>
                        <div style={{ fontSize: '7.5pt', color: '#c2410c', fontStyle: 'italic', marginTop: '3px', lineHeight: 1.1 }}>
                          <strong>Contingency:</strong> {formatMarkdown(journey.learning_resources?.contingency_clause)}
                        </div>
                      </>
                    ) : ''}
                  </td>
                );
              })}
            </tr>

            {/* Row 7: Opportunities for integration */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Opportunities for integration:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Interdisciplinary linkages.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                if (!journey) return <td key={session}>N/A</td>;

                const integrations = [];
                if (journey.integration_grid?.entrepreneurship && journey.integration_grid.entrepreneurship !== 'N/A') {
                  integrations.push(
                    <div key="ent" style={{ marginBottom: '3px' }}>
                      <strong>Entrepreneurship:</strong> {formatMarkdown(journey.integration_grid.entrepreneurship)}
                    </div>
                  );
                }
                if (journey.integration_grid?.mathematics && journey.integration_grid.mathematics !== 'N/A') {
                  integrations.push(
                    <div key="math" style={{ marginBottom: '3px' }}>
                      <strong>Mathematics:</strong> {formatMarkdown(journey.integration_grid.mathematics)}
                    </div>
                  );
                }
                if (journey.integration_grid?.english && journey.integration_grid.english !== 'N/A') {
                  integrations.push(
                    <div key="eng" style={{ marginBottom: '3px' }}>
                      <strong>English:</strong> {formatMarkdown(journey.integration_grid.english)}
                    </div>
                  );
                }
                if (journey.integration_grid?.science && journey.integration_grid.science !== 'N/A') {
                  integrations.push(
                    <div key="sci" style={{ marginBottom: '3px' }}>
                      <strong>Science:</strong> {formatMarkdown(journey.integration_grid.science)}
                    </div>
                  );
                }
                if (journey.integration_grid?.work_immersion && journey.integration_grid.work_immersion !== 'N/A') {
                  integrations.push(
                    <div key="work" style={{ marginBottom: '3px' }}>
                      <strong>Work Immersion:</strong> {formatMarkdown(journey.integration_grid.work_immersion)}
                    </div>
                  );
                }

                return (
                  <td key={session} style={{ fontSize: '7.5pt' }}>
                    {integrations.length > 0 ? integrations : 'N/A'}
                  </td>
                );
              })}
            </tr>

            {/* Row 8: Section Header: Assessment */}
            <tr className="section-header-row">
              <td>Assessment.</td>
              <td colSpan={colSpanCount} style={{ fontSize: '7.5pt', fontWeight: 'normal', lineHeight: 1.2 }}>
                Assessments reveal what learners have gained and where they need support.
              </td>
            </tr>

            {/* Row 9: Formative Assessment */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Formative Assessment:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Tasks and active feedback systems.</span>
              </td>
              {sessionsToRender.map((session) => {
                const evaluation = data.continuous_evaluation?.[session];
                return (
                  <td key={session}>
                    {evaluation ? (
                      <>
                        <div style={{ marginBottom: '3px' }}>
                          <strong>Assessment Tasks:</strong><br/>
                          {formatMarkdown(evaluation.formative_assessment)}
                        </div>
                        <div style={{ fontSize: '7.5pt', color: '#444', fontStyle: 'italic', lineHeight: 1.1 }}>
                          <strong>Feedback:</strong> {formatMarkdown(evaluation.feedback_system)}
                        </div>
                      </>
                    ) : ''}
                  </td>
                );
              })}
            </tr>

            {/* Row 10: Section Header: Ways Forward */}
            <tr className="section-header-row">
              <td>Ways Forward.</td>
              <td colSpan={colSpanCount} style={{ fontSize: '7.5pt', fontWeight: 'normal', lineHeight: 1.2 }}>
                Meaningful learning can also happen beyond the classroom - for both the learners and the teacher.
              </td>
            </tr>

            {/* Row 11: Extended Learning Opportunities */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Extended learning opportunities:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Extend learning of the topic outside the school.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session}>
                    {formatMarkdown(journey?.extended_learning_opportunities)}
                  </td>
                );
              })}
            </tr>

            {/* Row 12: Reflections */}
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                Reflections:<br/>
                <span style={{ fontSize: '7pt', color: '#444', fontWeight: 'normal', lineHeight: 1.1 }}>Self-evaluation, interests, escalations.</span>
              </td>
              {sessionsToRender.map((session) => {
                let reflectionVal = (data.ways_forward?.reflections as any)?.[session] || '';
                
                // Fallback for older generated formats
                if (!reflectionVal) {
                  if (session === 'session_1') {
                    reflectionVal = data.ways_forward?.reflections?.self_evaluation || '';
                  } else if (session === 'session_2') {
                    reflectionVal = data.ways_forward?.reflections?.emerging_interests || '';
                  } else if (session === 'session_3') {
                    reflectionVal = data.ways_forward?.reflections?.coaching_escalation || '';
                  } else if (session === 'session_4') {
                    reflectionVal = data.self_check_rubric?.coaching_session_notes || '';
                  }
                }

                return (
                  <td key={session}>
                    <p style={{ margin: 0, lineHeight: 1.25 }}>{formatMarkdown(reflectionVal)}</p>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
