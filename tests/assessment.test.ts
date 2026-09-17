import { describe, it, expect } from 'vitest';
import {
  calculateTOSWeight,
  calculateItemCount,
  formatItemPlacement,
  determineDominantCognitiveLevel,
  recalculateTOSGrid,
  calculateTOSTotals,
  calculateDifficultyIndex,
  getDifficultyLevel,
  calculateDiscriminationIndex,
  calculateActionDecision,
  calculateMPS,
  recalculateItemAnalysisEntry,
  parseItemPlacement,
  buildItemAnalysisFromTOS,
  calculateCompetencyMasteryFromItemAnalysis
} from '../src/lib/assessment';
import { TOSGridRow, ItemAnalysisEntry, CompetencyMasteryItem } from '../src/types';

describe('Table of Specifications (TOS) Calculations', () => {
  describe('calculateTOSWeight', () => {
    it('computes proportional weight percentage accurately', () => {
      expect(calculateTOSWeight(4, 40)).toBe(10);
      expect(calculateTOSWeight(20, 40)).toBe(50);
      expect(calculateTOSWeight(40, 40)).toBe(100);
    });

    it('safely handles zero total hours without NaN or Infinity (D-03)', () => {
      expect(calculateTOSWeight(4, 0)).toBe(0);
      expect(calculateTOSWeight(0, 0)).toBe(0);
      expect(calculateTOSWeight(10, -5)).toBe(0);
    });

    it('handles undefined or negative hours taught safely', () => {
      expect(calculateTOSWeight(0, 40)).toBe(0);
      expect(calculateTOSWeight(-4, 40)).toBe(0);
    });
  });

  describe('calculateItemCount', () => {
    it('accurately sums all 6 Bloom cognitive levels', () => {
      const row = { rem: 2, und: 3, app: 1, ana: 1, eva: 1, cre: 2 };
      expect(calculateItemCount(row)).toBe(10);
    });

    it('handles missing or undefined cognitive fields', () => {
      const row = { rem: 2, und: 1 };
      expect(calculateItemCount(row)).toBe(3);
    });

    it('returns 0 when all fields are 0 or missing', () => {
      expect(calculateItemCount({})).toBe(0);
    });
  });

  describe('formatItemPlacement', () => {
    it('formats single item count as a single number string', () => {
      expect(formatItemPlacement(1, 1)).toBe('1');
      expect(formatItemPlacement(15, 1)).toBe('15');
    });

    it('formats multi-item range with start and end index', () => {
      expect(formatItemPlacement(1, 5)).toBe('1 - 5');
      expect(formatItemPlacement(6, 10)).toBe('6 - 15');
    });

    it('returns empty string when count is 0 or negative', () => {
      expect(formatItemPlacement(1, 0)).toBe('');
      expect(formatItemPlacement(5, -1)).toBe('');
    });
  });

  describe('determineDominantCognitiveLevel', () => {
    it('identifies the cognitive level with the highest item count', () => {
      expect(determineDominantCognitiveLevel({ rem: 5, und: 2 })).toBe('Remembering');
      expect(determineDominantCognitiveLevel({ app: 4, ana: 8 })).toBe('Analyzing');
      expect(determineDominantCognitiveLevel({ cre: 3, eva: 1 })).toBe('Creating');
    });

    it('defaults to Understanding when all counts are 0', () => {
      expect(determineDominantCognitiveLevel({})).toBe('Understanding');
      expect(determineDominantCognitiveLevel({ rem: 0, und: 0 })).toBe('Understanding');
    });
  });

  describe('recalculateTOSGrid', () => {
    const mockRows: TOSGridRow[] = [
      {
        id: 'row-1',
        itemNumber: 1,
        competencyDescription: 'Competency A',
        hoursTaught: 4,
        rem: 3,
        und: 0,
        app: 0,
        ana: 0,
        eva: 0,
        cre: 0
      },
      {
        id: 'row-2',
        itemNumber: 2,
        competencyDescription: 'Competency B',
        hoursTaught: 6,
        rem: 0,
        und: 2,
        app: 3,
        ana: 0,
        eva: 0,
        cre: 0
      },
      {
        id: 'row-3',
        itemNumber: 3,
        competencyDescription: 'Competency C (No Items)',
        hoursTaught: 2,
        rem: 0,
        und: 0,
        app: 0,
        ana: 0,
        eva: 0,
        cre: 0
      },
      {
        id: 'row-4',
        itemNumber: 4,
        competencyDescription: 'Competency D',
        hoursTaught: 8,
        rem: 0,
        und: 0,
        app: 0,
        ana: 1,
        eva: 1,
        cre: 0
      }
    ];

    it('computes sequential cumulative item placement intervals across rows', () => {
      const result = recalculateTOSGrid(mockRows);

      expect(result[0].itemPlacement).toBe('1 - 3');
      expect(result[0].numberOfItems).toBe(3);

      expect(result[1].itemPlacement).toBe('4 - 8');
      expect(result[1].numberOfItems).toBe(5);

      // Row 3 has 0 items: placement should be empty and not increment cumulative index
      expect(result[2].itemPlacement).toBe('');
      expect(result[2].numberOfItems).toBe(0);

      // Row 4 picks up from 9
      expect(result[3].itemPlacement).toBe('9 - 10');
      expect(result[3].numberOfItems).toBe(2);
    });

    it('computes proportional weights summing to 100%', () => {
      const result = recalculateTOSGrid(mockRows);
      const totalHours = 4 + 6 + 2 + 8; // 20 hours

      expect(result[0].weightPercent).toBe((4 / totalHours) * 100);
      expect(result[1].weightPercent).toBe((6 / totalHours) * 100);
      expect(result[2].weightPercent).toBe((2 / totalHours) * 100);
      expect(result[3].weightPercent).toBe((8 / totalHours) * 100);

      const sumWeight = result.reduce((sum, r) => sum + (r.weightPercent || 0), 0);
      expect(sumWeight).toBeCloseTo(100, 5);
    });

    it('does not mutate input rows (immutability D-02)', () => {
      const originalCopy = JSON.parse(JSON.stringify(mockRows));
      recalculateTOSGrid(mockRows);
      expect(mockRows).toEqual(originalCopy);
    });

    it('handles zero total hours in grid safely', () => {
      const zeroHourRows: TOSGridRow[] = [
        {
          id: 'row-1',
          itemNumber: 1,
          competencyDescription: 'Competency A',
          hoursTaught: 0,
          rem: 1,
          und: 0,
          app: 0,
          ana: 0,
          eva: 0,
          cre: 0
        }
      ];

      const result = recalculateTOSGrid(zeroHourRows);
      expect(result[0].weightPercent).toBe(0);
      expect(result[0].itemPlacement).toBe('1');
    });
  });

  describe('calculateTOSTotals', () => {
    it('accurately computes column totals and cognitive percentages', () => {
      const rows: TOSGridRow[] = [
        {
          id: '1',
          itemNumber: 1,
          competencyDescription: 'A',
          hoursTaught: 5,
          weightPercent: 50,
          rem: 2,
          und: 3,
          app: 0,
          ana: 0,
          eva: 0,
          cre: 0,
          numberOfItems: 5
        },
        {
          id: '2',
          itemNumber: 2,
          competencyDescription: 'B',
          hoursTaught: 5,
          weightPercent: 50,
          rem: 0,
          und: 1,
          app: 2,
          ana: 1,
          eva: 1,
          cre: 0,
          numberOfItems: 5
        }
      ];

      const totals = calculateTOSTotals(rows);
      expect(totals.totalHoursTaught).toBe(10);
      expect(totals.totalWeightPercent).toBe(100);
      expect(totals.totalItems).toBe(10);
      expect(totals.totalRem).toBe(2);
      expect(totals.remPct).toBe(20);
      expect(totals.totalUnd).toBe(4);
      expect(totals.undPct).toBe(40);
    });

    it('returns 0% for all cognitive categories when total items is 0', () => {
      const totals = calculateTOSTotals([]);
      expect(totals.totalItems).toBe(0);
      expect(totals.remPct).toBe(0);
      expect(totals.undPct).toBe(0);
      expect(totals.appPct).toBe(0);
    });
  });
});

describe('DepEd Item Analysis Calculations', () => {
  describe('calculateDifficultyIndex', () => {
    it('computes P = correctCount / totalStudents', () => {
      expect(calculateDifficultyIndex(20, 40)).toBe(0.5);
      expect(calculateDifficultyIndex(40, 40)).toBe(1.0);
      expect(calculateDifficultyIndex(0, 40)).toBe(0.0);
    });

    it('safely handles zero total students without NaN or Infinity (D-03)', () => {
      expect(calculateDifficultyIndex(10, 0)).toBe(0);
      expect(calculateDifficultyIndex(0, 0)).toBe(0);
      expect(calculateDifficultyIndex(5, -10)).toBe(0);
    });
  });

  describe('getDifficultyLevel (DepEd cutoffs D-05)', () => {
    it('classifies P >= 0.86 as Very Easy', () => {
      expect(getDifficultyLevel(0.86)).toBe('Very Easy');
      expect(getDifficultyLevel(0.95)).toBe('Very Easy');
      expect(getDifficultyLevel(1.0)).toBe('Very Easy');
    });

    it('classifies 0.66 <= P <= 0.85 as Easy', () => {
      expect(getDifficultyLevel(0.85)).toBe('Easy');
      expect(getDifficultyLevel(0.70)).toBe('Easy');
      expect(getDifficultyLevel(0.66)).toBe('Easy');
    });

    it('classifies 0.36 <= P <= 0.65 as Average', () => {
      expect(getDifficultyLevel(0.65)).toBe('Average');
      expect(getDifficultyLevel(0.50)).toBe('Average');
      expect(getDifficultyLevel(0.36)).toBe('Average');
    });

    it('classifies 0.16 <= P <= 0.35 as Difficult', () => {
      expect(getDifficultyLevel(0.35)).toBe('Difficult');
      expect(getDifficultyLevel(0.25)).toBe('Difficult');
      expect(getDifficultyLevel(0.16)).toBe('Difficult');
    });

    it('classifies P < 0.16 as Very Difficult', () => {
      expect(getDifficultyLevel(0.15)).toBe('Very Difficult');
      expect(getDifficultyLevel(0.05)).toBe('Very Difficult');
      expect(getDifficultyLevel(0.0)).toBe('Very Difficult');
    });
  });

  describe('calculateDiscriminationIndex (27% sample D-06)', () => {
    it('computes D = (UG - LG) / round(N * 0.27) for standard 40-student classroom', () => {
      // N = 40, n = round(40 * 0.27) = round(10.8) = 11
      const D = calculateDiscriminationIndex(10, 2, 40);
      expect(D).toBeCloseTo((10 - 2) / 11, 4);
    });

    it('handles identical performance between upper and lower groups (D = 0)', () => {
      expect(calculateDiscriminationIndex(6, 6, 40)).toBe(0);
    });

    it('handles negative discrimination when lower group scores higher than upper group', () => {
      // D = (2 - 8) / 11 = -6 / 11
      const D = calculateDiscriminationIndex(2, 8, 40);
      expect(D).toBeCloseTo(-6 / 11, 4);
      expect(D).toBeLessThan(0);
    });

    it('safely handles zero total students fallback (D-03)', () => {
      expect(calculateDiscriminationIndex(5, 2, 0)).toBe(0);
    });
  });

  describe('calculateActionDecision (DepEd criteria D-07)', () => {
    it('retains Average difficulty items with positive discrimination (D >= 0.20)', () => {
      expect(calculateActionDecision('Average', 0.20)).toBe('Retain');
      expect(calculateActionDecision('Average', 0.45)).toBe('Retain');
    });

    it('revises items with low discrimination (0.00 <= D < 0.20)', () => {
      expect(calculateActionDecision('Average', 0.15)).toBe('Revise');
      expect(calculateActionDecision('Average', 0.05)).toBe('Revise');
    });

    it('revises non-average difficulty items with acceptable discrimination', () => {
      expect(calculateActionDecision('Easy', 0.25)).toBe('Revise');
      expect(calculateActionDecision('Difficult', 0.30)).toBe('Revise');
    });

    it('rejects items with negative discrimination (D < 0.00)', () => {
      expect(calculateActionDecision('Average', -0.10)).toBe('Reject');
      expect(calculateActionDecision('Easy', -0.05)).toBe('Reject');
      expect(calculateActionDecision('Difficult', -0.20)).toBe('Reject');
    });

    it('rejects extreme difficulty items (Very Easy / Very Difficult) regardless of discrimination', () => {
      expect(calculateActionDecision('Very Easy', 0.35)).toBe('Reject');
      expect(calculateActionDecision('Very Difficult', 0.40)).toBe('Reject');
    });

    it('falls back to sensible defaults when discrimination index is undefined', () => {
      expect(calculateActionDecision('Average')).toBe('Retain');
      expect(calculateActionDecision('Easy')).toBe('Revise');
      expect(calculateActionDecision('Difficult')).toBe('Revise');
      expect(calculateActionDecision('Very Easy')).toBe('Reject');
      expect(calculateActionDecision('Very Difficult')).toBe('Reject');
    });
  });

  describe('calculateMPS', () => {
    it('computes Mean Percentage Score accurately', () => {
      // 600 correct / (20 students * 40 items = 800) * 100 = 75.0%
      expect(calculateMPS(600, 20, 40)).toBe(75);
      // Perfect score
      expect(calculateMPS(800, 20, 40)).toBe(100);
    });

    it('safely handles division by zero (zero students or zero items) (D-03)', () => {
      expect(calculateMPS(100, 0, 40)).toBe(0);
      expect(calculateMPS(100, 20, 0)).toBe(0);
      expect(calculateMPS(0, 0, 0)).toBe(0);
    });
  });

  describe('recalculateItemAnalysisEntry', () => {
    const sampleEntry: ItemAnalysisEntry = {
      id: 'item-1',
      itemNumber: 1,
      competencyDescription: 'Identify real-life functions',
      correctCount: 20,
      totalStudents: 40,
      difficultyIndex: 0,
      difficultyLevel: 'Average',
      upperGroupCorrect: 10,
      lowerGroupCorrect: 2,
      actionDecision: 'Retain'
    };

    it('recalculates all psychometric metrics accurately without mutating input (D-02)', () => {
      const copy = JSON.parse(JSON.stringify(sampleEntry));
      const updated = recalculateItemAnalysisEntry(sampleEntry);

      expect(sampleEntry).toEqual(copy);
      expect(updated.difficultyIndex).toBe(0.5);
      expect(updated.difficultyLevel).toBe('Average');
      expect(updated.discriminationIndex).toBeCloseTo(8 / 11, 4);
      expect(updated.actionDecision).toBe('Retain');
    });

    it('handles entries without upper/lower group data', () => {
      const basicEntry: ItemAnalysisEntry = {
        id: 'item-2',
        itemNumber: 2,
        correctCount: 36,
        totalStudents: 40,
        difficultyIndex: 0,
        difficultyLevel: 'Average',
        actionDecision: 'Retain'
      };

      const updated = recalculateItemAnalysisEntry(basicEntry);
      expect(updated.difficultyIndex).toBe(0.9);
      expect(updated.difficultyLevel).toBe('Very Easy');
      expect(updated.actionDecision).toBe('Reject');
      expect(updated.discriminationIndex).toBeUndefined();
    });
  });

  describe('parseItemPlacement', () => {
    it('parses single item number strings', () => {
      expect(parseItemPlacement('1')).toEqual([1]);
      expect(parseItemPlacement('15')).toEqual([15]);
    });

    it('parses hyphenated ranges', () => {
      expect(parseItemPlacement('1-4')).toEqual([1, 2, 3, 4]);
      expect(parseItemPlacement('5 - 8')).toEqual([5, 6, 7, 8]);
      expect(parseItemPlacement('10-12')).toEqual([10, 11, 12]);
    });

    it('parses comma-separated values', () => {
      expect(parseItemPlacement('1, 2, 5')).toEqual([1, 2, 5]);
      expect(parseItemPlacement('3,7,9')).toEqual([3, 7, 9]);
    });

    it('parses compound placement strings with mixed ranges and commas', () => {
      expect(parseItemPlacement('1-3, 5, 8-10')).toEqual([1, 2, 3, 5, 8, 9, 10]);
    });

    it('safely handles empty, invalid, or undefined strings', () => {
      expect(parseItemPlacement('')).toEqual([]);
      expect(parseItemPlacement(undefined)).toEqual([]);
      expect(parseItemPlacement('abc')).toEqual([]);
    });
  });

  describe('recalculateTOSGrid with custom itemPlacement preservation', () => {
    it('preserves teacher-specified itemPlacement when valid and matching item count', () => {
      const rows: TOSGridRow[] = [
        {
          id: '1',
          itemNumber: 1,
          competencyDescription: 'Comp 1',
          hoursTaught: 4,
          rem: 2,
          und: 2,
          app: 0,
          ana: 0,
          eva: 0,
          cre: 0,
          numberOfItems: 4,
          itemPlacement: '1-4'
        },
        {
          id: '2',
          itemNumber: 2,
          competencyDescription: 'Comp 2',
          hoursTaught: 4,
          rem: 1,
          und: 1,
          app: 2,
          ana: 0,
          eva: 0,
          cre: 0,
          numberOfItems: 4,
          itemPlacement: '5-8'
        }
      ];

      const recalculated = recalculateTOSGrid(rows);
      expect(recalculated[0].itemPlacement).toBe('1-4');
      expect(recalculated[1].itemPlacement).toBe('5-8');
    });
  });

  describe('buildItemAnalysisFromTOS', () => {
    const tosRows: TOSGridRow[] = [
      {
        id: 'tos-1',
        itemNumber: 1,
        competencyCode: 'COMP-1',
        competencyDescription: 'Represents functions',
        hoursTaught: 4,
        rem: 2,
        und: 2,
        app: 0,
        ana: 0,
        eva: 0,
        cre: 0,
        numberOfItems: 4,
        itemPlacement: '1-4'
      },
      {
        id: 'tos-2',
        itemNumber: 2,
        competencyCode: 'COMP-2',
        competencyDescription: 'Evaluates functions',
        hoursTaught: 4,
        rem: 0,
        und: 1,
        app: 2,
        ana: 0,
        eva: 0,
        cre: 0,
        numberOfItems: 3,
        itemPlacement: '5-7'
      }
    ];

    it('generates item-by-item analysis entries matching itemPlacement ranges', () => {
      const entries = buildItemAnalysisFromTOS(tosRows, 40);

      expect(entries).toHaveLength(7);
      expect(entries.map((e) => e.itemNumber)).toEqual([1, 2, 3, 4, 5, 6, 7]);

      // Items 1-4 should belong to COMP-1
      expect(entries[0].competencyCode).toBe('COMP-1');
      expect(entries[3].competencyCode).toBe('COMP-1');

      // Items 5-7 should belong to COMP-2
      expect(entries[4].competencyCode).toBe('COMP-2');
      expect(entries[6].competencyCode).toBe('COMP-2');
    });

    it('assigns cognitive domain according to Bloom breakdown per competency', () => {
      const entries = buildItemAnalysisFromTOS(tosRows, 40);

      // In COMP-1: 2 Remembering, 2 Understanding
      expect(entries[0].cognitiveDomain).toBe('Remembering');
      expect(entries[1].cognitiveDomain).toBe('Remembering');
      expect(entries[2].cognitiveDomain).toBe('Understanding');
      expect(entries[3].cognitiveDomain).toBe('Understanding');

      // In COMP-2: 1 Understanding, 2 Applying
      expect(entries[4].cognitiveDomain).toBe('Understanding');
      expect(entries[5].cognitiveDomain).toBe('Applying');
      expect(entries[6].cognitiveDomain).toBe('Applying');
    });

    it('preserves existing correctCount entered by teacher for matching item numbers', () => {
      const existingEntries: ItemAnalysisEntry[] = [
        {
          id: 'existing-1',
          itemNumber: 1,
          competencyDescription: 'Old Desc',
          cognitiveDomain: 'Remembering',
          correctCount: 35,
          totalStudents: 40,
          difficultyIndex: 0.875,
          difficultyLevel: 'Very Easy',
          actionDecision: 'Reject'
        },
        {
          id: 'existing-2',
          itemNumber: 2,
          competencyDescription: 'Old Desc',
          cognitiveDomain: 'Remembering',
          correctCount: 20,
          totalStudents: 40,
          difficultyIndex: 0.5,
          difficultyLevel: 'Average',
          actionDecision: 'Retain'
        }
      ];

      const entries = buildItemAnalysisFromTOS(tosRows, 40, existingEntries);

      expect(entries[0].correctCount).toBe(35);
      expect(entries[0].difficultyIndex).toBe(35 / 40);
      expect(entries[1].correctCount).toBe(20);
      expect(entries[1].difficultyIndex).toBe(20 / 40);

      // Item 3 was not previously entered, so defaults to 0
      expect(entries[2].correctCount).toBe(0);
    });
  });

  describe('calculateCompetencyMasteryFromItemAnalysis', () => {
    const tosRows: TOSGridRow[] = [
      {
        id: 'tos-1',
        itemNumber: 1,
        competencyCode: 'COMP-1',
        competencyDescription: 'Represents functions',
        hoursTaught: 4,
        rem: 2,
        und: 0,
        app: 0,
        ana: 0,
        eva: 0,
        cre: 0,
        numberOfItems: 2,
        itemPlacement: '1-2'
      },
      {
        id: 'tos-2',
        itemNumber: 2,
        competencyCode: 'COMP-2',
        competencyDescription: 'Solves problems',
        hoursTaught: 4,
        rem: 0,
        und: 2,
        app: 0,
        ana: 0,
        eva: 0,
        cre: 0,
        numberOfItems: 2,
        itemPlacement: '3-4'
      }
    ];

    it('calculates accurate MPS and classifies most_mastered vs least_mastered', () => {
      const entries: ItemAnalysisEntry[] = [
        // COMP-1 items: high scores -> MPS = (36 + 34) / (40 * 2) = 70 / 80 = 87.5% -> most_mastered
        {
          id: 'e1',
          itemNumber: 1,
          competencyCode: 'COMP-1',
          correctCount: 36,
          totalStudents: 40,
          difficultyIndex: 0.9,
          difficultyLevel: 'Very Easy',
          actionDecision: 'Reject'
        },
        {
          id: 'e2',
          itemNumber: 2,
          competencyCode: 'COMP-1',
          correctCount: 34,
          totalStudents: 40,
          difficultyIndex: 0.85,
          difficultyLevel: 'Easy',
          actionDecision: 'Revise'
        },
        // COMP-2 items: low scores -> MPS = (15 + 10) / (40 * 2) = 25 / 80 = 31.25% -> least_mastered
        {
          id: 'e3',
          itemNumber: 3,
          competencyCode: 'COMP-2',
          correctCount: 15,
          totalStudents: 40,
          difficultyIndex: 0.375,
          difficultyLevel: 'Average',
          actionDecision: 'Retain'
        },
        {
          id: 'e4',
          itemNumber: 4,
          competencyCode: 'COMP-2',
          correctCount: 10,
          totalStudents: 40,
          difficultyIndex: 0.25,
          difficultyLevel: 'Difficult',
          actionDecision: 'Revise'
        }
      ];

      const mastery = calculateCompetencyMasteryFromItemAnalysis(tosRows, entries, 40);

      expect(mastery).toHaveLength(2);

      const comp1 = mastery.find((m) => m.code === 'COMP-1')!;
      expect(comp1.mps).toBeCloseTo(87.5, 2);
      expect(comp1.category).toBe('most_mastered');
      expect(comp1.rank).toBe(1);

      const comp2 = mastery.find((m) => m.code === 'COMP-2')!;
      expect(comp2.mps).toBeCloseTo(31.25, 2);
      expect(comp2.category).toBe('least_mastered');
      expect(comp2.rank).toBe(2);
    });
  });
});
