import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import {
  safeParseJson,
  sanitizeControlCharacters,
  removeTrailingCommas,
  balanceDelimiters,
} from '../src/lib/utils';
import {
  depEdLessonPlanSchema,
  cotDataSchema,
  curriculumExtractionSchema,
  quizGenerationSchema,
  ensureLessonPlanDefaults,
} from '../src/lib/schemas';
import { TemplateErrorBoundary } from '../src/components/ui/TemplateErrorBoundary';

describe('JSON Auto-Healing Helpers', () => {
  it('escapes raw control characters within string literals while leaving outside whitespace intact', () => {
    const raw = '{\n  "message": "Hello\nWorld\t!"\n}';
    const sanitized = sanitizeControlCharacters(raw);
    expect(sanitized).toBe('{\n  "message": "Hello\\nWorld\\t!"\n}');
    expect(JSON.parse(sanitized)).toEqual({ message: 'Hello\nWorld\t!' });
  });

  it('removes trailing commas before closing braces and brackets', () => {
    const raw = '{"a": 1, "b": [2, 3,], "c": {"d": 4,}, }';
    const cleaned = removeTrailingCommas(raw);
    expect(cleaned).toBe('{"a": 1, "b": [2, 3], "c": {"d": 4} }');
    expect(JSON.parse(cleaned)).toEqual({ a: 1, b: [2, 3], c: { d: 4 } });
  });

  it('balances unclosed nested brackets and braces', () => {
    const truncated = '{"header": {"title": "Math"';
    const balanced = balanceDelimiters(truncated);
    expect(JSON.parse(balanced)).toEqual({ header: { title: 'Math' } });
  });

  it('balances unclosed string literal and enclosing structures', () => {
    const truncated = '{"header": {"title": "Math';
    const balanced = balanceDelimiters(truncated);
    expect(JSON.parse(balanced)).toEqual({ header: { title: 'Math' } });
  });

  it('balances unclosed array of objects', () => {
    const truncated = '[{"id": 1}, {"id": 2';
    const balanced = balanceDelimiters(truncated);
    expect(JSON.parse(balanced)).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it('handles dangling trailing commas before delimiter balancing', () => {
    const truncated = '{"items": ["apple", "banana",';
    const balanced = balanceDelimiters(truncated);
    expect(JSON.parse(balanced)).toEqual({ items: ['apple', 'banana'] });
  });
});

describe('safeParseJson Multi-Pass Resilience', () => {
  it('parses JSON with trailing commas', () => {
    const input = '{"title": "Lesson 1", "tags": ["shs", "stem",],}';
    const result = safeParseJson(input);
    expect(result).toEqual({ title: 'Lesson 1', tags: ['shs', 'stem'] });
  });

  it('parses truncated JSON cut off at key value', () => {
    const input = '{"title": "General Mathematics", "active": true, "details": {"term": 1';
    const result = safeParseJson(input);
    expect(result).toEqual({
      title: 'General Mathematics',
      active: true,
      details: { term: 1 },
    });
  });

  it('parses truncated JSON cut off mid-string', () => {
    const input = '{"overview": "This lesson covers polynomial';
    const result = safeParseJson(input);
    expect(result).toEqual({ overview: 'This lesson covers polynomial' });
  });

  it('parses JSON with unescaped newline characters in text', () => {
    const input = '{"summary": "Paragraph 1\nParagraph 2"}';
    const result = safeParseJson(input);
    expect(result.summary).toBe('Paragraph 1\nParagraph 2');
  });

  it('parses and validates against a Zod schema, filling defaults', () => {
    const simpleSchema = z.object({
      name: z.string(),
      count: z.number().default(10),
      tags: z.array(z.string()).default([]),
    });

    const input = '{"name": "SHS Test"}';
    const parsed = safeParseJson(input, simpleSchema);
    expect(parsed).toEqual({
      name: 'SHS Test',
      count: 10,
      tags: [],
    });
  });

  it('throws a ZodError when schema validation fails on required fields', () => {
    const strictSchema = z.object({
      id: z.string(),
      requiredNumber: z.number(),
    });

    const input = '{"id": "test-123"}';
    expect(() => safeParseJson(input, strictSchema)).toThrow();
  });

  it('throws descriptive error on completely malformed unrecoverable text', () => {
    expect(() => safeParseJson('??? NOT JSON AT ALL ???')).toThrow(/Failed to parse JSON/);
  });
});

describe('DepEd Lesson Plan Zod Schema', () => {
  it('validates a complete valid DepEdLessonPlan object', () => {
    const validPlan = {
      header: {
        subject_header: 'LESSON PLAN IN GENERAL MATHEMATICS',
        lesson_title: 'Rational Functions',
        learning_area: 'Mathematics',
        teachers: 'Juan Dela Cruz',
        grade_level_section: 'Grade 11 - STEM A',
        no_of_sessions: 4,
        references: ['DepEd Math CG'],
        declaration_of_ai_use: 'AI assisted',
      },
      intentions: {
        intentions_block: 'Core concepts of rational functions',
        learner_centric_context_reminder: 'Focus on contextualized word problems',
        curriculum_standards: {
          learning_competency: 'Solves rational equations and inequalities',
          content_standard: 'Key concepts of rational functions',
          performance_standard: 'Accurately formulate and solve real-life problems',
        },
      },
      session_matrix: {
        learner_context_summary: 'STEM oriented learners',
        session_1: { learning_objectives: 'Identify rational equations' },
      },
      learning_experience_journey: {
        session_1: {
          pre_lesson: 'Diagnostic drill',
          flow: { activities: 'Think-pair-share', design_principles_notes: 'Active recall' },
          learning_resources: { assets: ['Worksheet 1'], contingency_clause: 'Board work fallback' },
          integration_grid: {
            entrepreneurship: 'Cost-revenue modeling',
            work_immersion: 'Laboratory metric analysis',
            mathematics: 'Algebraic functions',
            science: 'Concentration rates',
            english: 'Mathematical argumentation',
          },
          extended_learning_opportunities: 'Online simulation link',
        },
      },
      continuous_evaluation: {
        session_1: {
          formative_assessment: '5-item quick check',
          feedback_system: 'Peer verification rubric',
        },
      },
      ways_forward: {
        reflections: {
          session_1: 'Learners showed high mastery of algebraic manipulation',
        },
      },
      self_check_rubric: {
        intentions_clearly_stated: { state: 'Yes', justification: 'Clearly mapped' },
        intentions_coherent: { state: 'Yes', justification: 'Aligned' },
        learning_experience_clear: { state: 'Yes', justification: 'Structured' },
        learning_experience_embedded_principles: { state: 'Yes', justification: 'DepEd aligned' },
        learning_experience_integration: { state: 'Yes', justification: 'Cross-discipline' },
        learning_experience_inclusive: { state: 'Yes', justification: 'Differentiated' },
        assessment_strategies_integrated: { state: 'Yes', justification: 'Continuous' },
        assessment_strategies_successful: { state: 'Yes', justification: 'Measured' },
        interventions_actionable: { state: 'Yes', justification: 'Actionable steps' },
        coaching_session_notes: 'None needed',
      },
    };

    const parsed = depEdLessonPlanSchema.parse(validPlan);
    expect(parsed.header.lesson_title).toBe('Rational Functions');
    expect(parsed.header.no_of_sessions).toBe(4);
    expect(parsed.session_matrix.learner_context_summary).toBe('STEM oriented learners');
  });

  it('populates default fallbacks for partial empty payload', () => {
    const minimalPlan = {};
    const parsed = depEdLessonPlanSchema.parse(minimalPlan);

    expect(parsed.header.subject_header).toBe('LESSON PLAN');
    expect(parsed.header.lesson_title).toBe('Untitled Lesson');
    expect(parsed.header.no_of_sessions).toBe(4);
    expect(parsed.intentions.curriculum_standards.learning_competency).toBe('');
    expect(parsed.self_check_rubric.intentions_clearly_stated.state).toBe('Yes');
  });

  it('normalizes partial plan with ensureLessonPlanDefaults', () => {
    const normalized = ensureLessonPlanDefaults({
      header: {
        lesson_title: 'Statistics 101',
        no_of_sessions: 2,
        subject_header: 'LESSON PLAN IN STATISTICS',
        learning_area: 'Statistics',
        teachers: 'Maria Santos',
        grade_level_section: 'Grade 11',
        references: [],
        declaration_of_ai_use: 'AI assisted',
      },
    });

    expect(normalized.header.lesson_title).toBe('Statistics 101');
    expect(normalized.header.no_of_sessions).toBe(2);
    expect(normalized.session_matrix.session_1).toBeDefined();
    expect(normalized.session_matrix.session_2).toBeDefined();
    expect(normalized.learning_experience_journey.session_1).toBeDefined();
    expect(normalized.learning_experience_journey.session_2).toBeDefined();
    expect(normalized.continuous_evaluation.session_1).toBeDefined();
    expect(normalized.continuous_evaluation.session_2).toBeDefined();
    expect(normalized.self_check_rubric.intentions_coherent.state).toBe('Yes');
  });
});

describe('COT Data Zod Schema', () => {
  it('validates and applies defaults for COTData', () => {
    const minimalCOT = {
      administrative_metadata: {
        lesson_title: 'COT Demonstration on Organic Compounds',
        teacher: 'Teacher Observer',
      },
    };

    const parsed = cotDataSchema.parse(minimalCOT);
    expect(parsed.is_cot).toBe(true);
    expect(parsed.administrative_metadata.lesson_title).toBe('COT Demonstration on Organic Compounds');
    expect(parsed.administrative_metadata.duration).toBe('60 minutes');
    expect(parsed.part2_instructional_delivery.pre_lesson.ppst_annotations).toEqual([]);
    expect(parsed.part3_evaluation_and_signoff.reflections.preplanned_prompt).toBe('');
  });
});

describe('Curriculum Extraction Zod Schema', () => {
  it('validates structured curriculum guide output and transforms string week to number', () => {
    const curriculumPayload = {
      subject: 'Practical Research 1',
      terms: [
        {
          term: 'Term 1',
          weeks: [
            {
              week: '1',
              competencies: [
                'Shares research experiences and knowledge',
                'Explains the importance of research in daily life',
              ],
            },
          ],
        },
      ],
    };

    const parsed = curriculumExtractionSchema.parse(curriculumPayload);
    expect(parsed.subject).toBe('Practical Research 1');
    expect(parsed.terms[0].weeks[0].week).toBe(1);
    expect(parsed.terms[0].weeks[0].competencies).toHaveLength(2);
  });
});

describe('Quiz Generation Zod Schema', () => {
  it('validates quiz payload with cognitive levels and choices', () => {
    const quizPayload = {
      title: 'Quarter 1 Summative Assessment',
      subject: 'Earth and Life Science',
      totalItems: 2,
      questions: [
        {
          id: 'q1',
          itemNumber: 1,
          question: 'What is the primary function of mitochondria?',
          options: ['A. ATP production', 'B. Protein synthesis', 'C. Lipid storage', 'D. DNA transcription'],
          correctAnswer: 'A. ATP production',
          explanation: 'Mitochondria generate cellular energy in the form of ATP.',
          cognitiveLevel: 'Remembering',
        },
      ],
    };

    const parsed = quizGenerationSchema.parse(quizPayload);
    expect(parsed.title).toBe('Quarter 1 Summative Assessment');
    expect(parsed.questions[0].cognitiveLevel).toBe('Remembering');
    expect(parsed.questions[0].options).toHaveLength(4);
  });

  it('rejects questions with empty question stem', () => {
    const invalidQuiz = {
      title: 'Invalid Quiz',
      questions: [
        {
          question: '',
        },
      ],
    };

    expect(() => quizGenerationSchema.parse(invalidQuiz)).toThrow();
  });
});

describe('Lesson Plan Normalization & Template Resilience', () => {
  it('handles null or undefined input in ensureLessonPlanDefaults', () => {
    const fromNull = ensureLessonPlanDefaults(null);
    expect(fromNull.header.subject_header).toBe('LESSON PLAN');
    expect(fromNull.header.no_of_sessions).toBe(4);
    expect(fromNull.session_matrix.session_1).toBeDefined();
    expect(fromNull.session_matrix.session_4).toBeDefined();

    const fromUndefined = ensureLessonPlanDefaults(undefined);
    expect(fromUndefined.header.lesson_title).toBe('Untitled Lesson');
  });

  it('guarantees all 9 DepEd DO 3 s.2026 rubric criteria are initialized', () => {
    const plan = ensureLessonPlanDefaults({});
    const rubric = plan.self_check_rubric;

    expect(rubric.intentions_clearly_stated.state).toBe('Yes');
    expect(rubric.intentions_coherent.state).toBe('Yes');
    expect(rubric.learning_experience_clear.state).toBe('Yes');
    expect(rubric.learning_experience_embedded_principles.state).toBe('Yes');
    expect(rubric.learning_experience_integration.state).toBe('Yes');
    expect(rubric.learning_experience_inclusive.state).toBe('Yes');
    expect(rubric.assessment_strategies_integrated.state).toBe('Yes');
    expect(rubric.assessment_strategies_successful.state).toBe('Yes');
    expect(rubric.interventions_actionable.state).toBe('Yes');
    expect(rubric.coaching_session_notes).toBe('');
  });

  it('generates the specified number of session slots dynamically', () => {
    const plan = ensureLessonPlanDefaults({
      header: {
        subject_header: 'TEST',
        lesson_title: 'Multi-session block',
        learning_area: 'Science',
        teachers: 'Teacher',
        grade_level_section: '11',
        no_of_sessions: 6,
        references: [],
        declaration_of_ai_use: 'AI',
      },
    });

    expect(plan.header.no_of_sessions).toBe(6);
    expect(plan.session_matrix.session_5).toBeDefined();
    expect(plan.session_matrix.session_6).toBeDefined();
    expect(plan.learning_experience_journey.session_5).toBeDefined();
    expect(plan.learning_experience_journey.session_6).toBeDefined();
    expect(plan.continuous_evaluation.session_5).toBeDefined();
    expect(plan.continuous_evaluation.session_6).toBeDefined();
  });

  it('preserves existing custom session data during normalization', () => {
    const plan = ensureLessonPlanDefaults({
      session_matrix: {
        learner_context_summary: 'Target summary',
        session_1: { learning_objectives: 'Specific objective' },
      },
      learning_experience_journey: {
        session_1: {
          pre_lesson: 'Custom pre-lesson drill',
          flow: { activities: 'Custom activity', design_principles_notes: 'Notes' },
          learning_resources: { assets: ['Custom asset'], contingency_clause: 'Clause' },
          integration_grid: {
            entrepreneurship: 'Custom E',
            work_immersion: 'Custom W',
            mathematics: 'Custom M',
            science: 'Custom S',
          },
          extended_learning_opportunities: 'Custom opp',
        },
      },
    });

    expect(plan.session_matrix.learner_context_summary).toBe('Target summary');
    expect(plan.session_matrix.session_1.learning_objectives).toBe('Specific objective');
    expect(plan.learning_experience_journey.session_1.pre_lesson).toBe('Custom pre-lesson drill');
    expect(plan.learning_experience_journey.session_1.learning_resources.assets).toEqual(['Custom asset']);
  });
});

describe('TemplateErrorBoundary Resilience', () => {
  it('updates state via getDerivedStateFromError when template crashes', () => {
    const error = new Error('Cannot read properties of undefined (reading session_matrix)');
    const state = TemplateErrorBoundary.getDerivedStateFromError(error);

    expect(state.hasError).toBe(true);
    expect(state.error).toBe(error);
  });
});
