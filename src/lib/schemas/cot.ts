import { z } from 'zod';

export const DEFAULT_COT_ADMINISTRATIVE_METADATA = {
  lesson_title: '',
  learning_area: '',
  teacher: '',
  grade_level_section: '',
  duration: '60 minutes',
  references: '',
  declaration_of_ai_use: 'Generated with AI assistance according to DepEd guidelines',
};

export const cotAdministrativeMetadataSchema = z.object({
  lesson_title: z.string().default(DEFAULT_COT_ADMINISTRATIVE_METADATA.lesson_title),
  learning_area: z.string().default(DEFAULT_COT_ADMINISTRATIVE_METADATA.learning_area),
  teacher: z.string().default(DEFAULT_COT_ADMINISTRATIVE_METADATA.teacher),
  grade_level_section: z.string().default(DEFAULT_COT_ADMINISTRATIVE_METADATA.grade_level_section),
  duration: z.string().default(DEFAULT_COT_ADMINISTRATIVE_METADATA.duration),
  references: z.string().default(DEFAULT_COT_ADMINISTRATIVE_METADATA.references),
  declaration_of_ai_use: z.string().default(DEFAULT_COT_ADMINISTRATIVE_METADATA.declaration_of_ai_use),
  school_year_cycle: z.string().optional(),
  career_stage_rank: z.string().optional(),
  rating_score_range: z.string().optional(),
});

export const DEFAULT_COT_COMPETENCIES = {
  learning_competency: '',
  content_standard: '',
  performance_standard: '',
  baseline_mapping: '',
};

export const cotCompetenciesAndStandardsSchema = z.object({
  learning_competency: z.string().default(DEFAULT_COT_COMPETENCIES.learning_competency),
  content_standard: z.string().default(DEFAULT_COT_COMPETENCIES.content_standard),
  performance_standard: z.string().default(DEFAULT_COT_COMPETENCIES.performance_standard),
  baseline_mapping: z.string().default(DEFAULT_COT_COMPETENCIES.baseline_mapping),
});

export const DEFAULT_COT_OBJECTIVES = {
  knowledge: '',
  skills: '',
  attitudes: '',
  target_context: '',
};

export const cotLearningObjectivesSchema = z.object({
  knowledge: z.string().default(DEFAULT_COT_OBJECTIVES.knowledge),
  skills: z.string().default(DEFAULT_COT_OBJECTIVES.skills),
  attitudes: z.string().default(DEFAULT_COT_OBJECTIVES.attitudes),
  target_context: z.string().default(DEFAULT_COT_OBJECTIVES.target_context),
});

export const DEFAULT_COT_LEARNER_CONTEXT = {
  profile_description: '',
  learner_diversity_strategy: '',
};

export const cotLearnerContextSchema = z.object({
  profile_description: z.string().default(DEFAULT_COT_LEARNER_CONTEXT.profile_description),
  learner_diversity_strategy: z.string().default(DEFAULT_COT_LEARNER_CONTEXT.learner_diversity_strategy),
});

export const DEFAULT_COT_PRE_LESSON = {
  review: '',
  motivation_hook: '',
  ppst_annotations: [] as string[],
};

export const cotPreLessonSchema = z.object({
  review: z.string().default(DEFAULT_COT_PRE_LESSON.review),
  motivation_hook: z.string().default(DEFAULT_COT_PRE_LESSON.motivation_hook),
  ppst_annotations: z.array(z.string()).default([]),
});

export const DEFAULT_COT_MAIN_FLOW = {
  engage: '',
  explore: '',
  explain: '',
  ppst_annotations: [] as string[],
};

export const cotMainFlowSchema = z.object({
  engage: z.string().default(DEFAULT_COT_MAIN_FLOW.engage),
  explore: z.string().default(DEFAULT_COT_MAIN_FLOW.explore),
  explain: z.string().default(DEFAULT_COT_MAIN_FLOW.explain),
  ppst_annotations: z.array(z.string()).default([]),
});

export const DEFAULT_COT_DIFFERENTIATION = {
  elaborate_general: '',
  ppst_annotations: [] as string[],
};

export const cotDifferentiationFlowSchema = z.object({
  elaborate_stem: z.string().optional(),
  elaborate_abm: z.string().optional(),
  elaborate_humss: z.string().optional(),
  elaborate_tvl: z.string().optional(),
  elaborate_general: z.string().default(DEFAULT_COT_DIFFERENTIATION.elaborate_general),
  ppst_annotations: z.array(z.string()).default([]),
});

export const DEFAULT_COT_FORMATIVE = {
  item_1_recall: '',
  item_2_procedural: '',
  item_3_latex_or_complex: '',
  item_4_hots_analysis: '',
  ppst_annotations: [] as string[],
};

export const cotFormativeAssessmentSchema = z.object({
  item_1_recall: z.string().default(DEFAULT_COT_FORMATIVE.item_1_recall),
  item_2_procedural: z.string().default(DEFAULT_COT_FORMATIVE.item_2_procedural),
  item_3_latex_or_complex: z.string().default(DEFAULT_COT_FORMATIVE.item_3_latex_or_complex),
  item_4_hots_analysis: z.string().default(DEFAULT_COT_FORMATIVE.item_4_hots_analysis),
  ppst_annotations: z.array(z.string()).default([]),
});

export const DEFAULT_COT_WAYS_FORWARD = {
  extended_learning_assignment: '',
  extend_phase_annotation: '',
};

export const cotWaysForwardSchema = z.object({
  extended_learning_assignment: z.string().default(DEFAULT_COT_WAYS_FORWARD.extended_learning_assignment),
  extend_phase_annotation: z.string().default(DEFAULT_COT_WAYS_FORWARD.extend_phase_annotation),
});

export const DEFAULT_COT_REFLECTIONS = {
  preplanned_prompt: '',
  instructional_improvement_annotation: '',
};

export const cotReflectionsSchema = z.object({
  preplanned_prompt: z.string().default(DEFAULT_COT_REFLECTIONS.preplanned_prompt),
  instructional_improvement_annotation: z.string().default(DEFAULT_COT_REFLECTIONS.instructional_improvement_annotation),
});

export const DEFAULT_COT_PART1 = {
  competencies_and_standards: DEFAULT_COT_COMPETENCIES,
  learning_objectives: DEFAULT_COT_OBJECTIVES,
  learner_context: DEFAULT_COT_LEARNER_CONTEXT,
};

export const DEFAULT_COT_PART2 = {
  pre_lesson: DEFAULT_COT_PRE_LESSON,
  main_flow: DEFAULT_COT_MAIN_FLOW,
  differentiation_flow: DEFAULT_COT_DIFFERENTIATION,
};

export const DEFAULT_COT_PART3 = {
  formative_assessment: DEFAULT_COT_FORMATIVE,
  ways_forward: DEFAULT_COT_WAYS_FORWARD,
  reflections: DEFAULT_COT_REFLECTIONS,
};

export const cotDataSchema = z.object({
  is_cot: z.boolean().default(true),
  administrative_metadata: cotAdministrativeMetadataSchema.default(DEFAULT_COT_ADMINISTRATIVE_METADATA),
  part1_standards_and_context: z.object({
    competencies_and_standards: cotCompetenciesAndStandardsSchema.default(DEFAULT_COT_COMPETENCIES),
    learning_objectives: cotLearningObjectivesSchema.default(DEFAULT_COT_OBJECTIVES),
    learner_context: cotLearnerContextSchema.default(DEFAULT_COT_LEARNER_CONTEXT),
  }).default(DEFAULT_COT_PART1),
  part2_instructional_delivery: z.object({
    pre_lesson: cotPreLessonSchema.default(DEFAULT_COT_PRE_LESSON),
    main_flow: cotMainFlowSchema.default(DEFAULT_COT_MAIN_FLOW),
    differentiation_flow: cotDifferentiationFlowSchema.default(DEFAULT_COT_DIFFERENTIATION),
  }).default(DEFAULT_COT_PART2),
  part3_evaluation_and_signoff: z.object({
    formative_assessment: cotFormativeAssessmentSchema.default(DEFAULT_COT_FORMATIVE),
    ways_forward: cotWaysForwardSchema.default(DEFAULT_COT_WAYS_FORWARD),
    reflections: cotReflectionsSchema.default(DEFAULT_COT_REFLECTIONS),
  }).default(DEFAULT_COT_PART3),
});

export type COTDataSchemaType = z.infer<typeof cotDataSchema>;
