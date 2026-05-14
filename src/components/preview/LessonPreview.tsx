import { LessonPlan, SelectedSignatory } from '@/types';

interface LessonPlan2026 {
  header: {
    teacher: string;
    learning_area: string;
    grade_level: string;
    section_time: string;
  };
  curriculum_integration: {
    learning_competencies: string[];
    objectives_per_session: string[];
  };
  learning_resources: {
    session_1: string[];
    session_2: string[];
    session_3: string[];
  };
  instructional_flow: {
    session_1: {
      pre_lesson: string;
      learning_experience: string[];
    };
  };
  assessment_extension: {
    integration: string;
    formative_assessment: string;
    extended_learning: string;
  };
  reflection_disclosure: {
    reflection: string;
    ai_disclosure: string;
  };
}

export default function LessonPreview({ 
  data, 
  signatories 
}: { 
  data: LessonPlan2026 | null;
  signatories?: SelectedSignatory[];
}) {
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

  // Use signatories from prop or from data if available
  const displaySignatories = signatories || (data as any)?.signatories || [];

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full text-sm">
      <div className="bg-emerald-700 px-6 py-4 flex justify-between items-center shrink-0">
        <h2 className="text-xl font-bold text-white uppercase tracking-wider">2026 Lesson Plan Preview</h2>
        <button className="bg-white text-emerald-700 px-4 py-1.5 rounded-lg font-semibold text-sm hover:bg-emerald-50 transition-colors">
          Export PDF
        </button>
      </div>
      
      <div className="p-8 overflow-y-auto space-y-10 prose prose-emerald max-w-none">
        {/* I. Header Information */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 border-b-2 border-emerald-700 pb-2 mb-4">I. Header Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <p><strong>Teacher(s):</strong> {data.header.teacher}</p>
            <p><strong>Learning Area:</strong> {data.header.learning_area}</p>
            <p><strong>Grade Level:</strong> {data.header.grade_level}</p>
            <p><strong>Section and Time:</strong> {data.header.section_time}</p>
          </div>
        </section>

        {/* II. Curriculum Integration */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 border-b-2 border-emerald-700 pb-2 mb-4">II. Curriculum Integration</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-gray-800">Learning Competencies:</h4>
              <ul className="list-disc list-inside text-gray-700">
                {data.curriculum_integration.learning_competencies.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-800">Learning Objectives per Session:</h4>
              <ul className="list-disc list-inside text-gray-700">
                {data.curriculum_integration.objectives_per_session.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* III. Learning Resources */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 border-b-2 border-emerald-700 pb-2 mb-4">III. Learning Resources</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-bold text-emerald-700">Session 1</h4>
              <p className="text-gray-600">{data.learning_resources.session_1.join(', ')}</p>
            </div>
            <div>
              <h4 className="font-bold text-emerald-700">Session 2</h4>
              <p className="text-gray-600">{data.learning_resources.session_2.join(', ')}</p>
            </div>
            <div>
              <h4 className="font-bold text-emerald-700">Session 3</h4>
              <p className="text-gray-600">{data.learning_resources.session_3.join(', ')}</p>
            </div>
          </div>
        </section>

        {/* IV. Session 1 Instructional Flow */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 border-b-2 border-emerald-700 pb-2 mb-4">IV. Session 1 Instructional Flow</h3>
          <div className="space-y-6">
            <div className="bg-emerald-50 p-4 rounded-lg border-l-4 border-emerald-600">
              <h4 className="font-bold text-emerald-800 mb-2 underline">Pre-Lesson</h4>
              <p className="text-gray-700">{data.instructional_flow.session_1.pre_lesson}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-gray-400">
              <h4 className="font-bold text-gray-800 mb-2 underline">Learning Experience</h4>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                {data.instructional_flow.session_1.learning_experience.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* V. Assessment and Extension */}
        <section>
          <h3 className="text-lg font-bold text-gray-900 border-b-2 border-emerald-700 pb-2 mb-4">V. Assessment and Extension</h3>
          <div className="space-y-4">
            <p><strong>Opportunities for Integration:</strong> {data.assessment_extension.integration}</p>
            <p><strong>Formative Assessment:</strong> {data.assessment_extension.formative_assessment}</p>
            <p><strong>Extended Learning:</strong> {data.assessment_extension.extended_learning}</p>
          </div>
        </section>

        {/* VI. Professional Reflection and AI Disclosure */}
        <section className="bg-gray-100 p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">VI. Professional Reflection and AI Disclosure</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-gray-800">Reflecting on Practice:</h4>
              <p className="text-gray-600 italic">{data.reflection_disclosure.reflection}</p>
            </div>
            <div className="pt-4 border-t border-gray-300">
              <h4 className="font-bold text-gray-800">Declaration of AI Use:</h4>
              <p className="text-gray-700 font-medium italic">{data.reflection_disclosure.ai_disclosure}</p>
            </div>
          </div>
        </section>

        {/* Signatories Section */}
        {displaySignatories.length > 0 && (
          <div className="grid grid-cols-4 gap-4 mt-8 pt-8 border-t border-gray-300 not-prose">
            {displaySignatories.map((sig: SelectedSignatory, i: number) => (
              <div key={i} className="text-center">
                <p className="font-bold text-xs mb-4">{sig.role}:</p>
                <p className="underline font-bold uppercase text-sm">{sig.name}</p>
                <p className="text-[10px] text-gray-600 leading-tight">{sig.title}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
