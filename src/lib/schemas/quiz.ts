import { z } from 'zod';

export const cognitiveLevelEnum = z.enum([
  'Remembering',
  'Understanding',
  'Applying',
  'Analyzing',
  'Evaluating',
  'Creating',
]);

export const quizQuestionSchema = z.object({
  id: z.string().optional(),
  itemNumber: z.number().optional(),
  question: z.string().min(1, 'Question text is required'),
  options: z.array(z.string()).default([]),
  correctAnswer: z.string().default(''),
  explanation: z.string().default(''),
  cognitiveLevel: cognitiveLevelEnum.optional(),
});

export const quizGenerationSchema = z.object({
  title: z.string().default('Summative Assessment'),
  subject: z.string().default(''),
  instructions: z.string().default(''),
  totalItems: z.number().default(0),
  questions: z.array(quizQuestionSchema).default([]),
});

export type CognitiveLevel = z.infer<typeof cognitiveLevelEnum>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type QuizGeneration = z.infer<typeof quizGenerationSchema>;
