import { DepEdLessonPlan } from '@/types';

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

  const sessionMatrix = data.session_matrix || {};
  const sessionsToRender = ['session_1', 'session_2', 'session_3', 'session_4'];

  const pageStyle: React.CSSProperties = {
    backgroundColor: 'white',
    color: 'black',
    boxSizing: 'border-box',
    width: '13in',
    minHeight: '8.5in',
    height: 'auto',
    padding: '0.3in 0.4in',
    position: 'relative',
    pageBreakAfter: 'always',
    fontFamily: 'Arial, sans-serif',
    fontSize: '9pt',
    lineHeight: 1.3
  };

  return (
    <div className="pdf-document" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <style>{`
        .pdf-page table {
          width: 100% !important;
          border-collapse: collapse !important;
          margin-bottom: 0 !important;
          table-layout: fixed !important;
        }
        .pdf-page td {
          padding: 4px 6px !important;
          border: 0.5pt solid #222222 !important;
          vertical-align: top !important;
          word-wrap: break-word !important;
          overflow-wrap: break-word !important;
          line-height: 1.25 !important;
        }
      `}</style>
      
      {/* ==================== PAGE 1 ==================== */}
      <div className="pdf-page shadow-md border border-gray-300 mb-8 print:shadow-none print:border-none" style={pageStyle}>
        <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '12pt', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {data.header?.subject_header || 'LESSON PLAN'}
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0' }}>
          <tbody>
            <tr>
              <td style={{ width: '23%', fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px' }}>Lesson Title</td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>
                {formatMarkdown(data.header?.lesson_title)}
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px' }}>Learning Area/s</td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>
                {formatMarkdown(data.header?.learning_area)}
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px' }}>Name of Teacher/s</td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>
                {formatMarkdown(data.header?.teachers)}
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px' }}>Grade Level and Section</td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>
                {formatMarkdown(data.header?.grade_level_section)}
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px' }}>No. of Sessions</td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>
                {data.header?.no_of_sessions || 4} Session(s)
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                References<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>(books, websites, toolkits, etc.)</span>
              </td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>
                {data.header?.references && data.header.references.length > 0 ? (
                  Array.isArray(data.header.references)
                    ? formatMarkdown(data.header.references.join('; '))
                    : formatMarkdown(data.header.references)
                ) : 'N/A'}
              </td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Declaration of AI use<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Cite how AI was used in the formulation of the lesson plan. See DO 3 s.2026 Annex A.</span>
              </td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px', fontSize: '8pt', color: '#333', lineHeight: 1.3 }}>
                {formatMarkdown(data.header?.declaration_of_ai_use)}
              </td>
            </tr>
            
            <tr>
              <td style={{ fontWeight: 'bold', border: '0.5pt solid #222222', padding: '6px 8px', backgroundColor: '#dbdbdb' }}>Intentions.</td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px', backgroundColor: '#dbdbdb', fontSize: '8pt', color: '#333', fontWeight: 'normal', lineHeight: 1.3 }}>
                Meaningful learning experiences are anchored in how we frame them. Start by deciding what you want learners to master by the end of the lesson - keep it clear and simple.<br/>
                <strong>Remember:</strong> {formatMarkdown(data.intentions?.learner_centric_context_reminder || 'Understanding your learners\' evolving context and designing around it ensure that your lessons connect with and are relevant to them.')}
                <div style={{ marginTop: '4px', borderTop: '0.5pt dotted #999', paddingTop: '2px', fontSize: '8pt' }}>
                  <strong>Intentions Block:</strong> {formatMarkdown(data.intentions?.intentions_block)}
                </div>
              </td>
            </tr>
            
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Learning Competency and Curriculum Standards:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Write the competency/ies from the curriculum that we are targeting, and the content or performance standards applicable to the sessions.</span>
              </td>
              <td colSpan={4} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>
                <p style={{ margin: '0 0 4px 0' }}><strong>Learning Competency:</strong> {formatMarkdown(data.intentions?.curriculum_standards?.learning_competency)}</p>
                <p style={{ margin: '0 0 4px 0' }}><strong>Content Standard:</strong> {formatMarkdown(data.intentions?.curriculum_standards?.content_standard)}</p>
                <p style={{ margin: 0 }}><strong>Performance Standard:</strong> {formatMarkdown(data.intentions?.curriculum_standards?.performance_standard)}</p>
              </td>
            </tr>

            <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold', textAlign: 'center' }}>
              <td style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}></td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 1</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 2</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 3</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 4</td>
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Learning Objectives:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Write the smaller knowledge, skills, or tasks from the competency that the learners will work on and be able to show by the end of the sessions.</span>
              </td>
              {sessionsToRender.map((session) => (
                <td key={session} style={{ height: '45px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top' }}>
                  {formatMarkdown(sessionMatrix[session]?.learning_objectives)}
                </td>
              ))}
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Learner Context:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Write your observations of your learners, and how they have been performing or responding to learning experiences recently. Include strengths, interests, and possible barriers to learning.</span>
              </td>
              <td colSpan={4} style={{ height: '40px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top' }}>
                {formatMarkdown(sessionMatrix.learner_context_summary)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ==================== PAGE 2 ==================== */}
      <div className="pdf-page shadow-md border border-gray-300 mb-8 print:shadow-none print:border-none" style={pageStyle}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0' }}>
          <tbody>
            <tr>
              <td style={{ width: '23%', fontWeight: 'bold', backgroundColor: '#dbdbdb', border: '0.5pt solid #222222', padding: '6px 8px' }}>Learning Experience.</td>
              <td colSpan={4} style={{ backgroundColor: '#dbdbdb', fontSize: '8pt', color: '#333', fontWeight: 'normal', lineHeight: 1.3, border: '0.5pt solid #222222', padding: '6px 8px' }}>
                A learning experience is like a thoughtfully designed journey. Each activity and interaction builds toward safe, practical, and meaningful understanding of ICT support, computer systems servicing, networking, server management, troubleshooting, documentation, and responsible digital service in Philippine school and community contexts.
              </td>
            </tr>
            <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold', textAlign: 'center' }}>
              <td style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}></td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 1</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 2</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 3</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 4</td>
            </tr>
            
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Pre-Lesson:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Describe how you will help the learners get ready for the lesson.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session} style={{ height: '40px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top' }}>
                    {formatMarkdown(journey?.pre_lesson)}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Flow:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Describe the activities that you can implement in 1 or more sessions to meet the learning objectives.<br/><br/>Apply the Learning Design Principles by thinking about how to make objectives clear, guide learners before independent work, check well-being and mastery, connect to past competencies, encourage collaboration, invite reflection, and ensure inclusion.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session} style={{ height: '140px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top' }}>
                    {journey ? (
                      <>
                        <div style={{ marginBottom: '6px' }}>
                          <strong>Activities:</strong><br/>
                          {formatMarkdown(journey.flow?.activities)}
                        </div>
                        <div style={{ fontSize: '7.5pt', color: '#555', backgroundColor: '#f5f5f5', padding: '4px', borderRadius: '2px', fontStyle: 'italic', lineHeight: 1.2 }}>
                          <strong>Pedagogical Integrations:</strong><br/>
                          {formatMarkdown(journey.flow?.design_principles_notes)}
                        </div>
                      </>
                    ) : ''}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Learning Resources:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>List down the learning resources that will help you reach your objectives. Ensure that they are available and inclusive. Include options and alternatives in case of emergencies.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session} style={{ height: '40px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top' }}>
                    {journey ? (
                      <>
                        <ul style={{ margin: '0 0 4px 0', paddingLeft: '16px', fontSize: '8.5pt', listStyleType: 'disc' }}>
                          {journey.learning_resources?.assets?.map((asset, i) => (
                            <li key={i} style={{ listStyleType: 'disc', marginBottom: '2px' }}>{formatMarkdown(asset)}</li>
                          )) || <li style={{ listStyleType: 'none' }}>N/A</li>}
                        </ul>
                        <div style={{ fontSize: '7.5pt', color: '#c2410c', fontStyle: 'italic', marginTop: '4px', lineHeight: 1.2 }}>
                          <strong>Contingency:</strong> {formatMarkdown(journey.learning_resources?.contingency_clause)}
                        </div>
                      </>
                    ) : ''}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Opportunities for integration:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Write down any possibilities to meaningfully integrate another learning area, special topic, or technology. Write N/A if none.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                if (!journey) return <td key={session} style={{ border: '0.5pt solid #222222', padding: '6px 8px' }}>N/A</td>;

                const integrations = [];
                if (journey.integration_grid?.entrepreneurship && journey.integration_grid.entrepreneurship !== 'N/A') {
                  integrations.push(
                    <div key="ent" style={{ marginBottom: '4px' }}>
                      <strong>Entrepreneurship:</strong> {formatMarkdown(journey.integration_grid.entrepreneurship)}
                    </div>
                  );
                }
                if (journey.integration_grid?.mathematics && journey.integration_grid.mathematics !== 'N/A') {
                  integrations.push(
                    <div key="math" style={{ marginBottom: '4px' }}>
                      <strong>Mathematics (for numeracy):</strong> {formatMarkdown(journey.integration_grid.mathematics)}
                    </div>
                  );
                }
                if (journey.integration_grid?.english && journey.integration_grid.english !== 'N/A') {
                  integrations.push(
                    <div key="eng" style={{ marginBottom: '4px' }}>
                      <strong>English (for literacy):</strong> {formatMarkdown(journey.integration_grid.english)}
                    </div>
                  );
                }
                if (journey.integration_grid?.science && journey.integration_grid.science !== 'N/A') {
                  integrations.push(
                    <div key="sci" style={{ marginBottom: '4px' }}>
                      <strong>Science:</strong> {formatMarkdown(journey.integration_grid.science)}
                    </div>
                  );
                }
                if (journey.integration_grid?.work_immersion && journey.integration_grid.work_immersion !== 'N/A') {
                  integrations.push(
                    <div key="work" style={{ marginBottom: '4px' }}>
                      <strong>Work Immersion:</strong> {formatMarkdown(journey.integration_grid.work_immersion)}
                    </div>
                  );
                }

                return (
                  <td key={session} style={{ border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top', fontSize: '8pt' }}>
                    {integrations.length > 0 ? integrations : 'N/A'}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', backgroundColor: '#dbdbdb', border: '0.5pt solid #222222', padding: '6px 8px' }}>Assessment.</td>
              <td colSpan={4} style={{ backgroundColor: '#dbdbdb', fontSize: '8pt', color: '#333', fontWeight: 'normal', lineHeight: 1.3, border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Assessments reveal what learners have gained and what they still need help with. These are useful in guiding future instruction throughout the sessions.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ==================== PAGE 3 ==================== */}
      <div className="pdf-page shadow-md border border-gray-300 mb-0 print:shadow-none print:border-none" style={{ ...pageStyle, pageBreakAfter: 'avoid' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0' }}>
          <tbody>
            <tr style={{ backgroundColor: '#dbdbdb', fontWeight: 'bold', textAlign: 'center' }}>
              <td style={{ width: '23%', border: '0.5pt solid #222222', padding: '6px 8px' }}></td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 1</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 2</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 3</td>
              <td style={{ width: '19.25%', border: '0.5pt solid #222222', padding: '6px 8px' }}>Session 4</td>
            </tr>
            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Formative Assessment:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Create a task, activity or questions to evaluate learning and provide feedback. Include ways for learners to ask for guidance or support throughout each session.</span>
              </td>
              {sessionsToRender.map((session) => {
                const evaluation = data.continuous_evaluation?.[session];
                return (
                  <td key={session} style={{ height: '100px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top' }}>
                    {evaluation ? (
                      <>
                        <div style={{ marginBottom: '4px' }}>
                          <strong>Assessment Tasks:</strong><br/>
                          {formatMarkdown(evaluation.formative_assessment)}
                        </div>
                        <div style={{ fontSize: '8pt', color: '#444', fontStyle: 'italic', lineHeight: 1.2 }}>
                          <strong>Feedback Channel:</strong> {formatMarkdown(evaluation.feedback_system)}
                        </div>
                      </>
                    ) : ''}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', backgroundColor: '#dbdbdb', border: '0.5pt solid #222222', padding: '6px 8px' }}>Ways Forward.</td>
              <td colSpan={4} style={{ backgroundColor: '#dbdbdb', fontSize: '8pt', color: '#333', fontWeight: 'normal', lineHeight: 1.3, border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Meaningful learning can also happen beyond the classroom - for both the learners and the teacher. Pause and reflect on what happened today.
              </td>
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Extended learning opportunities:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Suggest other learning experiences outside the classroom or class hours that learners may access to reinforce what they learned or support areas of difficulty.</span>
              </td>
              {sessionsToRender.map((session) => {
                const journey = data.learning_experience_journey?.[session];
                return (
                  <td key={session} style={{ height: '100px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top' }}>
                    {formatMarkdown(journey?.extended_learning_opportunities)}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td style={{ fontWeight: 'bold', fontStyle: 'italic', border: '0.5pt solid #222222', padding: '6px 8px' }}>
                Reflections:<br/>
                <span style={{ fontSize: '8pt', color: '#444', fontWeight: 'normal', lineHeight: 1.2 }}>Think about what you need to change for the next session based on what happened today. Is there something the learners are interested in exploring? What would you like your instructional coach to help you with?</span>
              </td>
              {sessionsToRender.map((session, idx) => {
                let reflectionVal = '';
                if (idx === 0) {
                  reflectionVal = data.ways_forward?.reflections?.self_evaluation || '';
                } else if (idx === 1) {
                  reflectionVal = data.ways_forward?.reflections?.emerging_interests || '';
                } else if (idx === 2) {
                  reflectionVal = data.ways_forward?.reflections?.coaching_escalation || '';
                } else if (idx === 3) {
                  reflectionVal = data.self_check_rubric?.coaching_session_notes || '';
                }

                return (
                  <td key={session} style={{ height: '100px', border: '0.5pt solid #222222', padding: '6px 8px', verticalAlign: 'top', fontSize: '8pt' }}>
                    <p style={{ margin: 0, lineHeight: 1.3 }}>{formatMarkdown(reflectionVal)}</p>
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
