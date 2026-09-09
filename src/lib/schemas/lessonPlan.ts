import { z } from 'zod';
import { cotDataSchema } from './cot';
import type { DepEdLessonPlan } from '@/types';

export const DEFAULT_RUBRIC_CRITERION = {
  state: 'Yes',
  justification: '',
};

export const rubricCriterionSchema = z.object({
  state: z.string().default(DEFAULT_RUBRIC_CRITERION.state),
  justification: z.string().default(DEFAULT_RUBRIC_CRITERION.justification),
});

export const DEFAULT_SELF_CHECK_RUBRIC = {
  intentions_clearly_stated: DEFAULT_RUBRIC_CRITERION,
  intentions_coherent: DEFAULT_RUBRIC_CRITERION,
  learning_experience_clear: DEFAULT_RUBRIC_CRITERION,
  learning_experience_embedded_principles: DEFAULT_RUBRIC_CRITERION,
  learning_experience_integration: DEFAULT_RUBRIC_CRITERION,
  learning_experience_inclusive: DEFAULT_RUBRIC_CRITERION,
  assessment_strategies_integrated: DEFAULT_RUBRIC_CRITERION,
  assessment_strategies_successful: DEFAULT_RUBRIC_CRITERION,
  interventions_actionable: DEFAULT_RUBRIC_CRITERION,
  coaching_session_notes: '',
};

export const selfCheckRubricSchema = z.object({
  intentions_clearly_stated: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  intentions_coherent: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  learning_experience_clear: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  learning_experience_embedded_principles: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  learning_experience_integration: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  learning_experience_inclusive: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  assessment_strategies_integrated: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  assessment_strategies_successful: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  interventions_actionable: rubricCriterionSchema.default(DEFAULT_RUBRIC_CRITERION),
  coaching_session_notes: z.string().default(''),
});

export const DEFAULT_LESSON_PLAN_HEADER = {
  subject_header: 'LESSON PLAN',
  lesson_title: 'Untitled Lesson',
  learning_area: '',
  teachers: '',
  grade_level_section: '',
  no_of_sessions: 4,
  references: [] as string[],
  declaration_of_ai_use: 'Generated with AI assistance according to DepEd guidelines',
};

export const lessonPlanHeaderSchema = z.object({
  subject_header: z.string().default(DEFAULT_LESSON_PLAN_HEADER.subject_header),
  lesson_title: z.string().default(DEFAULT_LESSON_PLAN_HEADER.lesson_title),
  learning_area: z.string().default(DEFAULT_LESSON_PLAN_HEADER.learning_area),
  teachers: z.string().default(DEFAULT_LESSON_PLAN_HEADER.teachers),
  grade_level_section: z.string().default(DEFAULT_LESSON_PLAN_HEADER.grade_level_section),
  no_of_sessions: z.number().default(DEFAULT_LESSON_PLAN_HEADER.no_of_sessions),
  references: z.array(z.string()).default([]),
  declaration_of_ai_use: z.string().default(DEFAULT_LESSON_PLAN_HEADER.declaration_of_ai_use),
});

export const DEFAULT_CURRICULUM_STANDARDS = {
  learning_competency: '',
  content_standard: '',
  performance_standard: '',
};

export const curriculumStandardsSchema = z.object({
  learning_competency: z.string().default(DEFAULT_CURRICULUM_STANDARDS.learning_competency),
  content_standard: z.string().default(DEFAULT_CURRICULUM_STANDARDS.content_standard),
  performance_standard: z.string().default(DEFAULT_CURRICULUM_STANDARDS.performance_standard),
});

export const DEFAULT_LESSON_PLAN_INTENTIONS = {
  intentions_block: '',
  learner_centric_context_reminder: '',
  curriculum_standards: DEFAULT_CURRICULUM_STANDARDS,
};

export const lessonPlanIntentionsSchema = z.object({
  intentions_block: z.string().default(DEFAULT_LESSON_PLAN_INTENTIONS.intentions_block),
  learner_centric_context_reminder: z.string().default(DEFAULT_LESSON_PLAN_INTENTIONS.learner_centric_context_reminder),
  curriculum_standards: curriculumStandardsSchema.default(DEFAULT_CURRICULUM_STANDARDS),
});

export const DEFAULT_SESSION_JOURNEY_FLOW = {
  activities: '',
  design_principles_notes: '',
};

export const DEFAULT_SESSION_JOURNEY_RESOURCES = {
  assets: [] as string[],
  contingency_clause: '',
};

export const DEFAULT_SESSION_JOURNEY_INTEGRATION = {
  entrepreneurship: '',
  work_immersion: '',
  mathematics: '',
  science: '',
  english: '',
};

export const sessionJourneySchema = z.object({
  pre_lesson: z.string().default(''),
  flow: z.object({
    activities: z.string().default(DEFAULT_SESSION_JOURNEY_FLOW.activities),
    design_principles_notes: z.string().default(DEFAULT_SESSION_JOURNEY_FLOW.design_principles_notes),
  }).default(DEFAULT_SESSION_JOURNEY_FLOW),
  learning_resources: z.object({
    assets: z.array(z.string()).default([]),
    contingency_clause: z.string().default(DEFAULT_SESSION_JOURNEY_RESOURCES.contingency_clause),
  }).default(DEFAULT_SESSION_JOURNEY_RESOURCES),
  integration_grid: z.object({
    entrepreneurship: z.string().default(DEFAULT_SESSION_JOURNEY_INTEGRATION.entrepreneurship),
    work_immersion: z.string().default(DEFAULT_SESSION_JOURNEY_INTEGRATION.work_immersion),
    mathematics: z.string().default(DEFAULT_SESSION_JOURNEY_INTEGRATION.mathematics),
    science: z.string().default(DEFAULT_SESSION_JOURNEY_INTEGRATION.science),
    english: z.string().optional(),
  }).default(DEFAULT_SESSION_JOURNEY_INTEGRATION),
  extended_learning_opportunities: z.string().default(''),
});

export const sessionEvaluationSchema = z.object({
  formative_assessment: z.string().default(''),
  feedback_system: z.string().default(''),
});

export const waysForwardReflectionsSchema = z.object({
  session_1: z.string().optional(),
  session_2: z.string().optional(),
  session_3: z.string().optional(),
  session_4: z.string().optional(),
  self_evaluation: z.string().optional(),
  emerging_interests: z.string().optional(),
  coaching_escalation: z.string().optional(),
}).catchall(z.string().optional());

export const DEFAULT_SESSION_MATRIX = {
  learner_context_summary: '',
};

export const DEFAULT_WAYS_FORWARD = {
  reflections: {},
};

export const depEdLessonPlanSchema = z.object({
  header: lessonPlanHeaderSchema.default(DEFAULT_LESSON_PLAN_HEADER),
  intentions: lessonPlanIntentionsSchema.default(DEFAULT_LESSON_PLAN_INTENTIONS),
  session_matrix: z.object({
    learner_context_summary: z.string().default(DEFAULT_SESSION_MATRIX.learner_context_summary),
  }).catchall(z.any()).default(DEFAULT_SESSION_MATRIX),
  learning_experience_journey: z.record(z.string(), sessionJourneySchema).default({}),
  continuous_evaluation: z.record(z.string(), sessionEvaluationSchema).default({}),
  ways_forward: z.object({
    reflections: waysForwardReflectionsSchema.default({}),
  }).default(DEFAULT_WAYS_FORWARD),
  self_check_rubric: selfCheckRubricSchema.default(DEFAULT_SELF_CHECK_RUBRIC),
  cot_data: cotDataSchema.optional(),
});

export type DepEdLessonPlanSchemaType = z.infer<typeof depEdLessonPlanSchema>;

/**
 * Normalizes any partial or unvalidated lesson plan into a fully guaranteed
 * DepEdLessonPlan structure with valid fallbacks for every session and rubric item.
 */
export function ensureLessonPlanDefaults(plan?: Partial<DepEdLessonPlan> | null): DepEdLessonPlan {
  const safe = plan || {};
  const numSessions = Math.max(1, safe.header?.no_of_sessions ?? 4);

  // Default session matrix
  const sessionMatrix: DepEdLessonPlan['session_matrix'] = {
    learner_context_summary: safe.session_matrix?.learner_context_summary ?? '',
    ...(safe.session_matrix || {}),
  };

  // Default learning experience journey
  const journey: DepEdLessonPlan['learning_experience_journey'] = {
    ...(safe.learning_experience_journey || {}),
  };

  // Default continuous evaluation
  const continuousEval: DepEdLessonPlan['continuous_evaluation'] = {
    ...(safe.continuous_evaluation || {}),
  };

  // Ensure sessions 1..numSessions exist
  for (let i = 1; i <= numSessions; i++) {
    const key = `session_${i}`;
    if (!sessionMatrix[key]) {
      sessionMatrix[key] = { learning_objectives: '' };
    }
    if (!journey[key]) {
      journey[key] = {
        pre_lesson: '',
        flow: { activities: '', design_principles_notes: '' },
        learning_resources: { assets: [], contingency_clause: '' },
        integration_grid: {
          entrepreneurship: '',
          work_immersion: '',
          mathematics: '',
          science: '',
          english: '',
        },
        extended_learning_opportunities: '',
      };
    } else {
      journey[key] = {
        pre_lesson: journey[key].pre_lesson ?? '',
        flow: {
          activities: journey[key].flow?.activities ?? '',
          design_principles_notes: journey[key].flow?.design_principles_notes ?? '',
        },
        learning_resources: {
          assets: Array.isArray(journey[key].learning_resources?.assets) ? journey[key].learning_resources.assets : [],
          contingency_clause: journey[key].learning_resources?.contingency_clause ?? '',
        },
        integration_grid: {
          entrepreneurship: journey[key].integration_grid?.entrepreneurship ?? '',
          work_immersion: journey[key].integration_grid?.work_immersion ?? '',
          mathematics: journey[key].integration_grid?.mathematics ?? '',
          science: journey[key].integration_grid?.science ?? '',
          english: journey[key].integration_grid?.english ?? '',
        },
        extended_learning_opportunities: journey[key].extended_learning_opportunities ?? '',
      };
    }

    if (!continuousEval[key]) {
      continuousEval[key] = {
        formative_assessment: '',
        feedback_system: '',
      };
    } else {
      continuousEval[key] = {
        formative_assessment: continuousEval[key].formative_assessment ?? '',
        feedback_system: continuousEval[key].feedback_system ?? '',
      };
    }
  }

  const defaultCriterion = { state: 'Yes', justification: '' };
  const rawRubric = safe.self_check_rubric as Partial<DepEdLessonPlan['self_check_rubric']> | undefined;

  return {
    header: {
      subject_header: safe.header?.subject_header ?? 'LESSON PLAN',
      lesson_title: safe.header?.lesson_title ?? 'Untitled Lesson',
      learning_area: safe.header?.learning_area ?? '',
      teachers: safe.header?.teachers ?? '',
      grade_level_section: safe.header?.grade_level_section ?? '',
      no_of_sessions: numSessions,
      references: Array.isArray(safe.header?.references) ? safe.header.references : [],
      declaration_of_ai_use: safe.header?.declaration_of_ai_use ?? 'Generated with AI assistance according to DepEd guidelines',
    },
    intentions: {
      intentions_block: safe.intentions?.intentions_block ?? '',
      learner_centric_context_reminder: safe.intentions?.learner_centric_context_reminder ?? '',
      curriculum_standards: {
        learning_competency: safe.intentions?.curriculum_standards?.learning_competency ?? '',
        content_standard: safe.intentions?.curriculum_standards?.content_standard ?? '',
        performance_standard: safe.intentions?.curriculum_standards?.performance_standard ?? '',
      },
    },
    session_matrix: sessionMatrix,
    learning_experience_journey: journey,
    continuous_evaluation: continuousEval,
    ways_forward: {
      reflections: {
        session_1: safe.ways_forward?.reflections?.session_1 ?? '',
        session_2: safe.ways_forward?.reflections?.session_2 ?? '',
        session_3: safe.ways_forward?.reflections?.session_3 ?? '',
        session_4: safe.ways_forward?.reflections?.session_4 ?? '',
        self_evaluation: safe.ways_forward?.reflections?.self_evaluation ?? '',
        emerging_interests: safe.ways_forward?.reflections?.emerging_interests ?? '',
        coaching_escalation: safe.ways_forward?.reflections?.coaching_escalation ?? '',
        ...(safe.ways_forward?.reflections || {}),
      },
    },
    self_check_rubric: {
      intentions_clearly_stated: rawRubric?.intentions_clearly_stated ?? defaultCriterion,
      intentions_coherent: rawRubric?.intentions_coherent ?? defaultCriterion,
      learning_experience_clear: rawRubric?.learning_experience_clear ?? defaultCriterion,
      learning_experience_embedded_principles: rawRubric?.learning_experience_embedded_principles ?? defaultCriterion,
      learning_experience_integration: rawRubric?.learning_experience_integration ?? defaultCriterion,
      learning_experience_inclusive: rawRubric?.learning_experience_inclusive ?? defaultCriterion,
      assessment_strategies_integrated: rawRubric?.assessment_strategies_integrated ?? defaultCriterion,
      assessment_strategies_successful: rawRubric?.assessment_strategies_successful ?? defaultCriterion,
      interventions_actionable: rawRubric?.interventions_actionable ?? defaultCriterion,
      coaching_session_notes: rawRubric?.coaching_session_notes ?? '',
    },
    cot_data: safe.cot_data,
  };
}
