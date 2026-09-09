import { z } from 'zod';

export const curriculumWeekSchema = z.object({
  week: z.number().or(z.string().transform((v) => parseInt(v, 10) || 1)),
  competencies: z.array(z.string()).default([]),
});

export const curriculumTermSchema = z.object({
  term: z.string().default('Term 1'),
  weeks: z.array(curriculumWeekSchema).default([]),
});

export const curriculumExtractionSchema = z.object({
  subject: z.string().default(''),
  terms: z.array(curriculumTermSchema).default([]),
});

export type CurriculumWeek = z.infer<typeof curriculumWeekSchema>;
export type CurriculumTerm = z.infer<typeof curriculumTermSchema>;
export type CurriculumExtractionResult = z.infer<typeof curriculumExtractionSchema>;
