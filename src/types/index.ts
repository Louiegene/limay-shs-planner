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
    teachers: string;
    learning_area: string;
    grade_level: string;
    section_and_time: string;
  };
  curriculum_alignment: {
    learning_competencies: string[];
    instructional_matrix: {
      session_1: InstructionalMatrixSession;
      session_2: InstructionalMatrixSession;
      session_3: InstructionalMatrixSession;
      session_4?: InstructionalMatrixSession;
    };
  };
  learning_resources: {
    session_1: string[];
    session_2: string[];
    session_3: string[];
    session_4?: string[];
    emergency_alternatives: string;
  };
  instructional_flow_session_1: InstructionalFlowSession;
  instructional_flow_session_2?: InstructionalFlowSession;
  instructional_flow_session_3?: InstructionalFlowSession;
  instructional_flow_session_4?: InstructionalFlowSession;
  integration_and_assessment: {
    opportunities_for_integration: string;
    formative_assessment_tasks: string;
    extended_learning_opportunities: string;
    parent_guide_questions: string;
  };
  self_check_compliance: {
    objectives_aligned: boolean;
    learning_design_embedded: boolean;
    assessment_strategies_met: boolean;
    inclusion_present: boolean;
  };
  footer: {
    declaration_of_ai_use: string;
    signatories: {
      prepared_by: { name: string; title: string };
      checked_by: { name: string; title: string };
      reviewed_by: { name: string; title: string };
      noted_by: { name: string; title: string };
    };
  };
}

export interface InstructionalMatrixSession {
  smaller_knowledge_tasks: string;
  evidence_of_learning: string;
  applicable_standards: string;
}

export interface InstructionalFlowSession {
  pre_lesson: {
    teacher_action: string;
    learner_readiness: string;
  };
  learning_experience: {
    activity: string;
    objectives_clarity: string;
    guided_practice: string;
    mastery_check: string;
    collaboration_inclusion: string;
  };
}

export interface AppSettings {
  id?: string;
  key: string;
  value: any;
}
