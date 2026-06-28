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
}

export interface AppSettings {
  id?: string;
  key: string;
  value: any;
}
