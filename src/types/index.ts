export interface Signatory {
  id: string;
  name: string;
  title: string;
  created_at?: string;
}

export interface SelectedSignatory {
  role: string;
  name: string;
  title: string;
}

export interface LessonPlan {
  id: string;
  created_at?: string;
  subject: string;
  term: string;
  week: number;
  content: DepEdLessonPlan;
  status: 'draft' | 'finalized';
  signatories?: SelectedSignatory[];
}

export interface COTData {
  is_cot: boolean;
  administrative_metadata: {
    lesson_title: string;
    learning_area: string;
    teacher: string;
    grade_level_section: string;
    duration: string;
    references: string;
    declaration_of_ai_use: string;
    school_year_cycle?: string;
    career_stage_rank?: string;
    rating_score_range?: string;
  };
  part1_standards_and_context: {
    competencies_and_standards: {
      learning_competency: string;
      content_standard: string;
      performance_standard: string;
      baseline_mapping: string;
    };
    learning_objectives: {
      knowledge: string;
      skills: string;
      attitudes: string;
      target_context: string;
    };
    learner_context: {
      profile_description: string;
      learner_diversity_strategy: string;
    };
  };
  part2_instructional_delivery: {
    pre_lesson: {
      review: string;
      motivation_hook: string;
      ppst_annotations: string[];
    };
    main_flow: {
      engage: string;
      explore: string;
      explain: string;
      ppst_annotations: string[];
    };
    differentiation_flow: {
      elaborate_stem?: string;
      elaborate_abm?: string;
      elaborate_humss?: string;
      elaborate_tvl?: string;
      elaborate_general: string;
      ppst_annotations: string[];
    };
  };
  part3_evaluation_and_signoff: {
    formative_assessment: {
      item_1_recall: string;
      item_2_procedural: string;
      item_3_latex_or_complex: string;
      item_4_hots_analysis: string;
      ppst_annotations: string[];
    };
    ways_forward: {
      extended_learning_assignment: string;
      extend_phase_annotation: string;
    };
    reflections: {
      preplanned_prompt: string;
      instructional_improvement_annotation: string;
    };
  };
}

export interface DepEdLessonPlan {
  header: {
    subject_header: string; // LESSON PLAN IN [SUBJECT NAME]
    lesson_title: string;
    learning_area: string;
    teachers: string;
    grade_level_section: string;
    no_of_sessions: number;
    references: string[];
    declaration_of_ai_use: string;
  };
  intentions: {
    intentions_block: string;
    learner_centric_context_reminder: string;
    curriculum_standards: {
      learning_competency: string;
      content_standard: string;
      performance_standard: string;
    };
  };
  session_matrix: {
    learner_context_summary: string;
    [sessionKey: string]: any; // session_1, session_2, etc. containing { learning_objectives: string }
  };
  learning_experience_journey: {
    [sessionKey: string]: {
      pre_lesson: string;
      flow: {
        activities: string;
        design_principles_notes: string;
      };
      learning_resources: {
        assets: string[];
        contingency_clause: string;
      };
      integration_grid: {
        entrepreneurship: string;
        work_immersion: string;
        mathematics: string;
        science: string;
        english?: string;
      };
      extended_learning_opportunities: string;
    };
  };
  continuous_evaluation: {
    [sessionKey: string]: {
      formative_assessment: string;
      feedback_system: string;
    };
  };
  ways_forward: {
    reflections: {
      session_1?: string;
      session_2?: string;
      session_3?: string;
      session_4?: string;
      self_evaluation?: string;
      emerging_interests?: string;
      coaching_escalation?: string;
    };
  };
  self_check_rubric: {
    intentions_clearly_stated: { state: string; justification: string };
    intentions_coherent: { state: string; justification: string };
    learning_experience_clear: { state: string; justification: string };
    learning_experience_embedded_principles: { state: string; justification: string };
    learning_experience_integration: { state: string; justification: string };
    learning_experience_inclusive: { state: string; justification: string };
    assessment_strategies_integrated: { state: string; justification: string };
    assessment_strategies_successful: { state: string; justification: string };
    interventions_actionable: { state: string; justification: string };
    coaching_session_notes: string;
  };
  cot_data?: COTData;
}

export interface AppSettings {
  id?: string;
  key: string;
  value: any;
}

export interface CompetencyMasteryItem {
  id: string;
  code?: string;
  description: string;
  totalStudentsTested: number;
  totalItems: number; // Number of test items for this competency (e.g., 5 items)
  correctAnswers: number; // Total correct answers scored across all students
  studentsPassed: number; // Students achieving passing mark (>=75%)
  itemNumbers?: string; // Placement e.g., "Items 1-5"
  cognitiveDomain?: 'Remembering' | 'Understanding' | 'Applying' | 'Analyzing' | 'Evaluating' | 'Creating';
  mps: number; // Mean Percentage Score: (correctAnswers / (totalStudentsTested * totalItems)) * 100
  category: 'most_mastered' | 'least_mastered' | 'average';
  rank?: number;
  rootCause?: string; // Identified Learning Gap / Barrier
  interventionPlan: string; // DepEd Remediation Strategy or Enrichment Plan
  timeframe?: string; // e.g. "Week 5-6 Remediation Block"
  targetOutput?: string; // e.g. "90% score improvement on re-test"
}

export interface TOSGridRow {
  id: string;
  itemNumber: number;
  competencyCode?: string;
  competencyDescription: string;
  hoursTaught?: number;
  weightPercent?: number;
  rem?: number; // Remembering
  und?: number; // Understanding
  app?: number; // Applying
  ana?: number; // Analyzing
  eva?: number; // Evaluating
  cre?: number; // Creating
  numberOfItems?: number; // Read-only sum of Rem + Und + App + Ana + Eva + Cre
  itemPlacement?: string; // e.g. "1 - 3" or "1, 2, 3"
  cognitiveLevel?: 'Remembering' | 'Understanding' | 'Applying' | 'Analyzing' | 'Evaluating' | 'Creating';
}

export type TOSItem = TOSGridRow;

export interface ItemAnalysisEntry {
  id: string;
  itemNumber: number;
  competencyCode?: string;
  competencyDescription?: string;
  cognitiveDomain?: 'Remembering' | 'Understanding' | 'Applying' | 'Analyzing' | 'Evaluating' | 'Creating';
  correctCount: number; // Number of students who answered correctly
  totalStudents: number; // Total number of test takers
  difficultyIndex: number; // P = correctCount / totalStudents
  difficultyLevel: 'Very Easy' | 'Easy' | 'Average' | 'Difficult' | 'Very Difficult';
  upperGroupCorrect?: number; // Correct answers in top 27%
  lowerGroupCorrect?: number; // Correct answers in bottom 27%
  discriminationIndex?: number; // D = (Upper - Lower) / n
  actionDecision: 'Retain' | 'Revise' | 'Reject';
}

export interface CompetencyMasteryReport {
  id: string;
  createdAt: string;
  subject: string;
  gradeLevelSection: string;
  trackPathway: string;
  term: string; // e.g. "Term 1" or "1st Quarter"
  examName: string; // e.g. "Summative Assessment 1"
  schoolYear: string;
  teacherName: string;
  totalStudents: number;
  totalTestItems?: number;
  overallMPS: number;
  items: CompetencyMasteryItem[];
  itemAnalysisData?: ItemAnalysisEntry[];
  tosGridData?: TOSGridRow[];
  tosFileName?: string;
  signatories?: SelectedSignatory[];
}
