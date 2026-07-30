import React from 'react';
import { COTData, DepEdLessonPlan } from '@/types';

interface COTTemplateProps {
  cotData?: COTData;
  lessonPlan?: DepEdLessonPlan;
}

export function COTTemplate({ cotData, lessonPlan }: COTTemplateProps) {
  // Extract COT fields from cotData or fallback from lessonPlan
  const cot = cotData || lessonPlan?.cot_data;

  const admin = cot?.administrative_metadata || {
    lesson_title: lessonPlan?.header?.lesson_title || 'Classroom Observation Lesson',
    learning_area: lessonPlan?.header?.learning_area || 'General Mathematics',
    teacher: lessonPlan?.header?.teachers || 'Subject Teacher',
    grade_level_section: lessonPlan?.header?.grade_level_section || 'Grade 11 - STEM A',
    duration: `${lessonPlan?.header?.no_of_sessions || 1} Session - 60 Minutes`,
    references: Array.isArray(lessonPlan?.header?.references) ? lessonPlan?.header?.references.join(', ') : 'DepEd Curriculum Guide',
    declaration_of_ai_use: 'AI was used to structurally organize this layout, optimize differentiated instruction stems, and map out the target PPST indicator gutters.'
  };

  const part1 = cot?.part1_standards_and_context || {
    competencies_and_standards: {
      learning_competency: lessonPlan?.intentions?.curriculum_standards?.learning_competency || 'Solves problems involving rational functions, equations, and inequalities.',
      content_standard: lessonPlan?.intentions?.curriculum_standards?.content_standard || 'Demonstrates understanding of key concepts of rational functions.',
      performance_standard: lessonPlan?.intentions?.curriculum_standards?.performance_standard || 'Is able to apply concepts of rational functions to solve real-world problems.',
      baseline_mapping: 'Aligns the core competencies directly with the requirements of the chosen Senior High School track and specialization.'
    },
    learning_objectives: {
      knowledge: 'Analyze and identify key variables in real-world rational function scenarios.',
      skills: 'Formulate and solve rational equations accurately in collaborative groups.',
      attitudes: 'Demonstrate persistence and analytical precision in technical problem solving.',
      target_context: 'Balances cognitive, psychomotor, and affective domains per DepEd Order No. 42, s. 2016 guidelines.'
    },
    learner_context: {
      profile_description: lessonPlan?.session_matrix?.learner_context_summary || 'Mixed academic performance with strong preference for hands-on problem solving and technical applications.',
      learner_diversity_strategy: 'Addresses varied learning speeds, track variations, and socio-contextual realities of the local Bataan learner profile.'
    }
  };

  const part2 = cot?.part2_instructional_delivery || {
    pre_lesson: {
      review: 'The teacher leads a 5-minute interactive recall of prerequisite concepts on functions and algebraic simplification using visual flashcards.',
      motivation_hook: 'The teacher presents a real-world scenario on speed vs. time calculations for transport along the Roman Superhighway in Limay to hook learner interest.',
      ppst_annotations: [
        'PPST 1.1.2: Applies knowledge of content within and across curriculum areas.',
        'PPST 1.6.2: Employs effective verbal and non-verbal classroom communication.'
      ]
    },
    main_flow: {
      engage: '1. Engage: The teacher poses the central inquiry problem: "How do concentration rates change over time during chemical reactions?"',
      explore: '2. Explore: Learners collaborate in track-specific groups to compute data tables and graph equations using guided activity sheets.',
      explain: '3. Explain: Group representatives present their solution models while the teacher clears up misconceptions and highlights key properties.',
      ppst_annotations: [
        'PPST 2.1.2: Establishes safe, secure learning environments through orderly task transitions.',
        'PPST 2.2.2: Maintains a fair, supportive space by defining clear individual/group roles.',
        'PPST 1.5.2: Develops critical, analytical, and creative thinking skills.'
      ]
    },
    differentiation_flow: {
      elaborate_stem: 'STEM Track: Solve complex rate problems involving rational equations $f(x) = \\frac{x^2 + 2x}{x - 1}$ and graph asymptotes.',
      elaborate_abm: 'ABM Track: Analyze cost-per-unit production curves using rational cost functions.',
      elaborate_humss: 'HUMSS Track: Evaluate statistical survey ratios and demographic distribution functions.',
      elaborate_tvl: 'TVL Track: Compute electrical resistance or gear ratio proportions for workshop assembly.',
      elaborate_general: '4. Elaborate: Students apply the new concepts to track-differentiated advanced problem sets matching their SHS specialization.',
      ppst_annotations: [
        'Inclusive Design: Provides varied entry points (visual, numeric, text) ensuring track relevance across Limay SHS pathways.',
        'PPST 1.4.2: Enhances literacy and numeracy skills through data calculation or analytical writing.'
      ]
    }
  };

  const part3 = cot?.part3_evaluation_and_signoff || {
    formative_assessment: {
      item_1_recall: '1. Which of the following equations represents a rational function?',
      item_2_procedural: '2. Solve for $x$ in the equation $\\frac{2}{x + 1} = \\frac{4}{x - 3}$.',
      item_3_latex_or_complex: '3. Evaluate the vertical asymptote of $f(x) = \\frac{x + 2}{x^2 - 4}$.',
      item_4_hots_analysis: '4. Scenario Analysis: A manufacturing plant in Limay SHS TVL workshop computes production efficiency using $E(t) = \\frac{100t}{t + 5}$. Evaluate the maximum efficiency threshold as $t \\to \\infty$.',
      ppst_annotations: [
        'PPST 1.4.2: Formative check tracking computational numeracy or conceptual literacy.',
        'Mastery Check: Mapped directly to evaluate the performance standard of the lesson.'
      ]
    },
    ways_forward: {
      extended_learning_assignment: 'Solve additional challenge items in the textbook (pp. 45-48) or construct a real-world rational function model for household budgeting.',
      extend_phase_annotation: 'Extend Phase Challenge: Encourages autonomous study and track-related skill cultivation outside the regular class hour.'
    },
    reflections: {
      preplanned_prompt: 'Which instructional strategy worked best? What student challenges require immediate remediation or a modified approach in the upcoming session?',
      instructional_improvement_annotation: 'Instructional Improvement: Formative tracking space designed to adjust pedagogical delivery and refine lesson planning for the next cycle.'
    }
  };

  const containerStyle: React.CSSProperties = {
    backgroundColor: 'white',
    color: '#0f172a',
    padding: '0.4in',
    fontFamily: 'Arial, sans-serif',
    fontSize: '9.5pt',
    lineHeight: 1.35,
    maxWidth: '8.5in',
    margin: '0 auto',
    boxSizing: 'border-box'
  };

  return (
    <div className="cot-document bg-white shadow-xl border border-slate-300 rounded-xl p-8 max-w-[8.5in] mx-auto text-slate-900 font-sans text-xs leading-normal">
      {/* Official Header */}
      <div className="text-center border-b-2 border-slate-900 pb-3 mb-4 space-y-0.5">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#004A83]">
          🌐 DETAILED LESSON PLAN (DLP) FOR CLASSROOM OBSERVATION (COT)
        </h2>
        <p className="text-[11px] font-bold text-slate-800 uppercase">Department of Education</p>
        <p className="text-[10px] font-semibold text-slate-600">Region III – Division of Bataan</p>
        <p className="text-[11px] font-black text-slate-900 uppercase">LIMAY SENIOR HIGH SCHOOL</p>
        <p className="text-[9px] italic text-slate-500">Limay, Bataan</p>
      </div>

      {/* Administrative Metadata Table */}
      <table className="w-full border-collapse border border-slate-400 text-xs mb-4">
        <thead>
          <tr className="bg-slate-800 text-white font-bold text-[10px] uppercase">
            <th className="p-2 border border-slate-600 text-left w-1/2">Administrative Metadata</th>
            <th className="p-2 border border-slate-600 text-left w-1/2">Institutional & Curricular Specifications</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-300">
          <tr>
            <td className="p-2 border border-slate-300 font-bold bg-slate-50 w-1/3">Lesson Title</td>
            <td className="p-2 border border-slate-300 font-semibold text-slate-900">{admin.lesson_title}</td>
          </tr>
          <tr>
            <td className="p-2 border border-slate-300 font-bold bg-slate-50">Learning Area / Core Subject</td>
            <td className="p-2 border border-slate-300">{admin.learning_area}</td>
          </tr>
          <tr>
            <td className="p-2 border border-slate-300 font-bold bg-slate-50">Teacher</td>
            <td className="p-2 border border-slate-300 font-medium">{admin.teacher}</td>
          </tr>
          <tr>
            <td className="p-2 border border-slate-300 font-bold bg-slate-50">Grade Level & Section</td>
            <td className="p-2 border border-slate-300">{admin.grade_level_section}</td>
          </tr>
          <tr>
            <td className="p-2 border border-slate-300 font-bold bg-slate-50">No. of Sessions / Duration</td>
            <td className="p-2 border border-slate-300">{admin.duration}</td>
          </tr>
          <tr>
            <td className="p-2 border border-slate-300 font-bold bg-slate-50">References</td>
            <td className="p-2 border border-slate-300 italic">{admin.references}</td>
          </tr>
          {admin.school_year_cycle && (
            <tr>
              <td className="p-2 border border-slate-300 font-bold bg-slate-50 text-[10px]">COT Rotation Cycle & SY</td>
              <td className="p-2 border border-slate-300 text-[11px] font-bold text-amber-900">{admin.school_year_cycle}</td>
            </tr>
          )}
          {admin.career_stage_rank && (
            <tr>
              <td className="p-2 border border-slate-300 font-bold bg-slate-50 text-[10px]">Career Stage Track & Rank</td>
              <td className="p-2 border border-slate-300 text-[11px] font-semibold text-slate-800">{admin.career_stage_rank}</td>
            </tr>
          )}
          {admin.rating_score_range && (
            <tr>
              <td className="p-2 border border-slate-300 font-bold bg-slate-50 text-[10px]">Rating Sheet Score Range</td>
              <td className="p-2 border border-slate-300 text-[10px] font-mono text-emerald-900 font-bold">{admin.rating_score_range}</td>
            </tr>
          )}
          <tr>
            <td className="p-2 border border-slate-300 font-bold bg-slate-50 text-[10px]">Declaration of AI Use</td>
            <td className="p-2 border border-slate-300 text-[10px] text-slate-600 italic leading-relaxed">{admin.declaration_of_ai_use}</td>
          </tr>
        </tbody>
      </table>

      {/* Intentions Callout Banner */}
      <div className="bg-amber-50 border-l-4 border-amber-500 p-3 rounded-r-lg mb-5 text-xs text-amber-950 flex items-start gap-2">
        <span className="text-base shrink-0">💡</span>
        <div>
          <span className="font-extrabold uppercase text-[10px] text-amber-900 tracking-wide block">Intentions:</span>
          <p className="italic text-[11px] leading-relaxed">
            Meaningful senior high school learning experiences are anchored in how we frame them. Start by deciding what you want learners to master, evaluate, or create by the end of this instructional block.
          </p>
        </div>
      </div>

      {/* Part I: Standards, Competencies & Institutional Context */}
      <div className="mb-6 space-y-2">
        <h3 className="text-xs font-black uppercase text-slate-900 border-b-2 border-slate-900 pb-1 flex items-center gap-1.5">
          <span>📊 PART I: STANDARDS, COMPETENCIES & INSTITUTIONAL CONTEXT</span>
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-900 font-bold text-[10px] uppercase border-b border-slate-400">
              <th className="p-2 border border-slate-400 w-1/4">Component Block</th>
              <th className="p-2 border border-slate-400 w-1/2">Core Content Registry</th>
              <th className="p-2 border border-slate-400 w-1/4">Context & Learner Diversity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300">
            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">Standards & Competencies</td>
              <td className="p-2.5 border border-slate-300 space-y-1.5">
                <div>
                  <span className="font-bold text-slate-800">Learning Competency:</span>
                  <p className="mt-0.5 text-slate-900 font-medium">{part1.competencies_and_standards.learning_competency}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-800">Content Standards:</span>
                  <p className="mt-0.5 text-slate-700">{part1.competencies_and_standards.content_standard}</p>
                </div>
                <div>
                  <span className="font-bold text-slate-800">Performance Standards:</span>
                  <p className="mt-0.5 text-slate-700">{part1.competencies_and_standards.performance_standard}</p>
                </div>
              </td>
              <td className="p-2.5 border border-slate-300 bg-slate-50/30">
                <span className="font-bold text-slate-800 text-[10px] uppercase block mb-1">Baseline Mapping Layer:</span>
                <p className="text-slate-700 text-[11px] leading-relaxed">{part1.competencies_and_standards.baseline_mapping}</p>
              </td>
            </tr>

            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">Learning Objectives</td>
              <td className="p-2.5 border border-slate-300 space-y-1">
                <p>🎯 <strong>Knowledge:</strong> {part1.learning_objectives.knowledge}</p>
                <p>🛠️ <strong>Skills:</strong> {part1.learning_objectives.skills}</p>
                <p>🌱 <strong>Attitudes:</strong> {part1.learning_objectives.attitudes}</p>
              </td>
              <td className="p-2.5 border border-slate-300 bg-slate-50/30">
                <span className="font-bold text-slate-800 text-[10px] uppercase block mb-1">Target Context:</span>
                <p className="text-slate-700 text-[11px] leading-relaxed">{part1.learning_objectives.target_context}</p>
              </td>
            </tr>

            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">Learner Context</td>
              <td className="p-2.5 border border-slate-300 text-slate-800 font-medium">
                {part1.learner_context.profile_description}
              </td>
              <td className="p-2.5 border border-slate-300 bg-slate-50/30">
                <span className="font-bold text-slate-800 text-[10px] uppercase block mb-1">Learner Diversity:</span>
                <p className="text-slate-700 text-[11px] leading-relaxed">{part1.learner_context.learner_diversity_strategy}</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Part II: The Three-Column COT Instructional Delivery Flow */}
      <div className="mb-6 space-y-2">
        <h3 className="text-xs font-black uppercase text-slate-900 border-b-2 border-slate-900 pb-1 flex items-center gap-1.5">
          <span>🚀 PART II: THE THREE-COLUMN COT INSTRUCTIONAL DELIVERY FLOW</span>
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-900 font-bold text-[10px] uppercase border-b border-slate-400">
              <th className="p-2 border border-slate-400 w-1/5">Block Target</th>
              <th className="p-2 border border-slate-400 w-7/12">Dynamic Instructional Flow / Scripting Stems</th>
              <th className="p-2 border border-slate-400 w-1/4">ANNOTATIONS / PPST FOCUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300">
            {/* Pre-Lesson */}
            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">
                <div>Pre-Lesson:</div>
                <div className="text-[10px] font-normal italic text-slate-500">(Preparation & Review)</div>
              </td>
              <td className="p-2.5 border border-slate-300 space-y-2 leading-relaxed">
                <div>
                  <strong className="text-slate-900">• Review:</strong> {part2.pre_lesson.review}
                </div>
                <div>
                  <strong className="text-slate-900">• Motivation/Hook:</strong> {part2.pre_lesson.motivation_hook}
                </div>
              </td>
              <td className="p-2.5 border border-slate-300 bg-emerald-50/40 text-[10.5px] space-y-1.5">
                {part2.pre_lesson.ppst_annotations.map((ann, idx) => (
                  <p key={idx} className="font-bold text-emerald-950 leading-tight">
                    📌 {ann}
                  </p>
                ))}
              </td>
            </tr>

            {/* Main Flow */}
            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">
                <div>Flow:</div>
                <div className="text-[10px] font-normal italic text-slate-500">(Main Procedures)</div>
              </td>
              <td className="p-2.5 border border-slate-300 space-y-2 leading-relaxed">
                <p>• {part2.main_flow.engage}</p>
                <p>• {part2.main_flow.explore}</p>
                <p>• {part2.main_flow.explain}</p>
              </td>
              <td className="p-2.5 border border-slate-300 bg-emerald-50/40 text-[10.5px] space-y-1.5">
                {part2.main_flow.ppst_annotations.map((ann, idx) => (
                  <p key={idx} className="font-bold text-emerald-950 leading-tight">
                    📌 {ann}
                  </p>
                ))}
              </td>
            </tr>

            {/* Differentiation Flow */}
            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">
                <div>Flow (Cont.):</div>
                <div className="text-[10px] font-normal italic text-slate-500">(Differentiation)</div>
              </td>
              <td className="p-2.5 border border-slate-300 space-y-2 leading-relaxed">
                <p>• <strong>4. Elaborate:</strong> {part2.differentiation_flow.elaborate_general}</p>
                {part2.differentiation_flow.elaborate_stem && (
                  <p className="text-[11px] bg-slate-50 p-1.5 rounded border border-slate-200">
                    🔬 <strong>STEM:</strong> {part2.differentiation_flow.elaborate_stem}
                  </p>
                )}
                {part2.differentiation_flow.elaborate_abm && (
                  <p className="text-[11px] bg-slate-50 p-1.5 rounded border border-slate-200">
                    📊 <strong>ABM:</strong> {part2.differentiation_flow.elaborate_abm}
                  </p>
                )}
                {part2.differentiation_flow.elaborate_humss && (
                  <p className="text-[11px] bg-slate-50 p-1.5 rounded border border-slate-200">
                    ⚖️ <strong>HUMSS:</strong> {part2.differentiation_flow.elaborate_humss}
                  </p>
                )}
                {part2.differentiation_flow.elaborate_tvl && (
                  <p className="text-[11px] bg-slate-50 p-1.5 rounded border border-slate-200">
                    🛠️ <strong>TVL:</strong> {part2.differentiation_flow.elaborate_tvl}
                  </p>
                )}
              </td>
              <td className="p-2.5 border border-slate-300 bg-emerald-50/40 text-[10.5px] space-y-1.5">
                {part2.differentiation_flow.ppst_annotations.map((ann, idx) => (
                  <p key={idx} className="font-bold text-emerald-950 leading-tight">
                    📌 {ann}
                  </p>
                ))}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Part III: Evaluation, Ways Forward, & Sign-off Layout */}
      <div className="mb-6 space-y-2">
        <h3 className="text-xs font-black uppercase text-slate-900 border-b-2 border-slate-900 pb-1 flex items-center gap-1.5">
          <span>📝 PART III: EVALUATION, WAYS FORWARD, & SIGN-OFF LAYOUT</span>
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-900 font-bold text-[10px] uppercase border-b border-slate-400">
              <th className="p-2 border border-slate-400 w-1/5">Structural Check</th>
              <th className="p-2 border border-slate-400 w-7/12">Evaluation Targets & Field Prompt Registers</th>
              <th className="p-2 border border-slate-400 w-1/4">ANNOTATIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300">
            {/* Formative Assessment */}
            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">Formative Assessment</td>
              <td className="p-2.5 border border-slate-300 space-y-1.5 leading-relaxed font-medium">
                <span className="font-bold text-slate-900 block text-[11px]">Mastery Check Items:</span>
                <p>{part3.formative_assessment.item_1_recall}</p>
                <p>{part3.formative_assessment.item_2_procedural}</p>
                <p>{part3.formative_assessment.item_3_latex_or_complex}</p>
                <p>{part3.formative_assessment.item_4_hots_analysis}</p>
              </td>
              <td className="p-2.5 border border-slate-300 bg-blue-50/40 text-[10.5px] space-y-1.5">
                {part3.formative_assessment.ppst_annotations.map((ann, idx) => (
                  <p key={idx} className="font-bold text-blue-950 leading-tight">
                    📌 {ann}
                  </p>
                ))}
              </td>
            </tr>

            {/* Ways Forward */}
            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">Ways Forward</td>
              <td className="p-2.5 border border-slate-300 space-y-1">
                <p className="text-[10.5px] italic text-slate-500">Meaningful senior high school learning continues beyond the institutional walls.</p>
                <p className="pt-1">
                  <strong>Extended Learning / Assignment:</strong> {part3.ways_forward.extended_learning_assignment}
                </p>
              </td>
              <td className="p-2.5 border border-slate-300 bg-blue-50/40 text-[10.5px]">
                <p className="font-bold text-blue-950 leading-tight">
                  📌 {part3.ways_forward.extend_phase_annotation}
                </p>
              </td>
            </tr>

            {/* Reflections */}
            <tr>
              <td className="p-2.5 border border-slate-300 font-bold bg-slate-50/70">Reflections</td>
              <td className="p-2.5 border border-slate-300 space-y-1">
                <p className="text-[10.5px] italic text-slate-500">To be filled out by the teacher immediately after the observation cycle.</p>
                <p className="pt-1">
                  <strong>Pre-planned Reflection Prompt:</strong> {part3.reflections.preplanned_prompt}
                </p>
              </td>
              <td className="p-2.5 border border-slate-300 bg-blue-50/40 text-[10.5px]">
                <p className="font-bold text-blue-950 leading-tight">
                  📌 {part3.reflections.instructional_improvement_annotation}
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Sign-off Block */}
      <div className="pt-6 border-t border-slate-400 grid grid-cols-3 gap-6 text-[10px] page-break-inside-avoid">
        <div>
          <p className="text-slate-600 font-medium mb-8">Prepared by:</p>
          <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block min-w-[160px]">
            {admin.teacher || 'Subject Teacher'}
          </p>
          <p className="text-slate-500 italic">Subject Teacher</p>
        </div>

        <div>
          <p className="text-slate-600 font-medium mb-8">Checked & Observed by:</p>
          <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block min-w-[160px]">
            Master Teacher / Dept Head
          </p>
          <p className="text-slate-500 italic">COT Observer / Master Teacher</p>
        </div>

        <div>
          <p className="text-slate-600 font-medium mb-8">Approved by:</p>
          <p className="font-bold uppercase text-slate-900 border-b border-slate-900 pb-0.5 inline-block min-w-[160px]">
            School Principal
          </p>
          <p className="text-slate-500 italic">Secondary School Principal IV</p>
        </div>
      </div>
    </div>
  );
}
