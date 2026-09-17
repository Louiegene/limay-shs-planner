import { TOSGridRow, ItemAnalysisEntry, CompetencyMasteryItem } from '@/types';

export interface TOSTotals {
  totalHoursTaught: number;
  totalWeightPercent: number;
  totalRem: number;
  totalUnd: number;
  totalApp: number;
  totalAna: number;
  totalEva: number;
  totalCre: number;
  totalItems: number;
  remPct: number;
  undPct: number;
  appPct: number;
  anaPct: number;
  evaPct: number;
  crePct: number;
}

/**
 * Parses item placement strings like "1-5", "1, 2, 5", "1-4, 8, 10-12"
 * into a sorted, unique array of item numbers.
 */
export function parseItemPlacement(placementStr?: string): number[] {
  if (!placementStr || typeof placementStr !== 'string') return [];

  // Normalize whitespace around hyphens so "5 - 8" becomes "5-8"
  const normalized = placementStr.replace(/\s*-\s*/g, '-').trim();
  if (!normalized) return [];

  const items: number[] = [];
  const parts = normalized.split(/[,;\s]+/).filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const subParts = part.split('-');
      if (subParts.length === 2) {
        const start = parseInt(subParts[0].trim(), 10);
        const end = parseInt(subParts[1].trim(), 10);
        if (!isNaN(start) && !isNaN(end) && start <= end && start > 0) {
          for (let i = start; i <= end; i++) {
            items.push(i);
          }
          continue;
        }
      }
    }
    const num = parseInt(part.trim(), 10);
    if (!isNaN(num) && num > 0) {
      items.push(num);
    }
  }

  return Array.from(new Set(items)).sort((a, b) => a - b);
}

/**
 * Calculates proportional weight percentage for hours taught.
 * Safely returns 0 if totalHours <= 0 (D-03).
 */
export function calculateTOSWeight(hoursTaught: number, totalHours: number): number {
  if (totalHours <= 0 || !Number.isFinite(totalHours)) {
    return 0;
  }
  const hours = Math.max(0, hoursTaught || 0);
  return (hours / totalHours) * 100;
}

/**
 * Calculates sum of Bloom's cognitive taxonomy counts across all 6 levels.
 */
export function calculateItemCount(
  row: Partial<Pick<TOSGridRow, 'rem' | 'und' | 'app' | 'ana' | 'eva' | 'cre'>>
): number {
  return (
    (row.rem || 0) +
    (row.und || 0) +
    (row.app || 0) +
    (row.ana || 0) +
    (row.eva || 0) +
    (row.cre || 0)
  );
}

/**
 * Formats sequential item placement intervals (e.g. "1", "1 - 5", or "").
 */
export function formatItemPlacement(start: number, count: number): string {
  if (count <= 0) return '';
  if (count === 1) return `${start}`;
  return `${start} - ${start + count - 1}`;
}

/**
 * Determines dominant cognitive level based on highest count among Bloom's levels.
 * Defaults to 'Understanding' when all counts are zero.
 */
export function determineDominantCognitiveLevel(
  row: Partial<Pick<TOSGridRow, 'rem' | 'und' | 'app' | 'ana' | 'eva' | 'cre'>>
): NonNullable<TOSGridRow['cognitiveLevel']> {
  const cogs = [
    { level: 'Remembering' as const, count: row.rem || 0 },
    { level: 'Understanding' as const, count: row.und || 0 },
    { level: 'Applying' as const, count: row.app || 0 },
    { level: 'Analyzing' as const, count: row.ana || 0 },
    { level: 'Evaluating' as const, count: row.eva || 0 },
    { level: 'Creating' as const, count: row.cre || 0 }
  ];

  cogs.sort((a, b) => b.count - a.count);
  return cogs[0].count > 0 ? cogs[0].level : 'Understanding';
}

/**
 * Recalculates weight percentages, item counts, placements, and cognitive levels across all rows.
 * If the teacher has explicitly set itemPlacement, preserve it; otherwise auto-generate sequential placement.
 * Immutably returns new row objects without mutating inputs (D-02).
 */
export function recalculateTOSGrid(currentRows: TOSGridRow[]): TOSGridRow[] {
  const totalHours = currentRows.reduce((sum, r) => sum + Math.max(0, r.hoursTaught || 0), 0);
  let cumulativeItemIndex = 1;

  return currentRows.map((r, idx) => {
    const weight = calculateTOSWeight(r.hoursTaught || 0, totalHours);
    const itemsCount = calculateItemCount(r);
    const autoPlacement = formatItemPlacement(cumulativeItemIndex, itemsCount);
    const placement = (r.itemPlacement && r.itemPlacement.trim() !== '') ? r.itemPlacement : autoPlacement;

    const parsedPlacement = parseItemPlacement(r.itemPlacement);
    if (parsedPlacement.length > 0) {
      cumulativeItemIndex = Math.max(cumulativeItemIndex, Math.max(...parsedPlacement) + 1);
    } else if (itemsCount > 0) {
      cumulativeItemIndex += itemsCount;
    }

    const dominantCognitive = determineDominantCognitiveLevel(r);

    return {
      ...r,
      itemNumber: idx + 1,
      weightPercent: weight,
      numberOfItems: itemsCount,
      itemPlacement: placement,
      cognitiveLevel: dominantCognitive
    };
  });
}

/**
 * Computes column totals and cognitive distribution percentages across TOS grid rows.
 */
export function calculateTOSTotals(rows: TOSGridRow[]): TOSTotals {
  const totalHoursTaught = rows.reduce((sum, r) => sum + (r.hoursTaught || 0), 0);
  const totalWeightPercent = rows.reduce((sum, r) => sum + (r.weightPercent || 0), 0);
  const totalRem = rows.reduce((sum, r) => sum + (r.rem || 0), 0);
  const totalUnd = rows.reduce((sum, r) => sum + (r.und || 0), 0);
  const totalApp = rows.reduce((sum, r) => sum + (r.app || 0), 0);
  const totalAna = rows.reduce((sum, r) => sum + (r.ana || 0), 0);
  const totalEva = rows.reduce((sum, r) => sum + (r.eva || 0), 0);
  const totalCre = rows.reduce((sum, r) => sum + (r.cre || 0), 0);
  const totalItems = rows.reduce((sum, r) => sum + (r.numberOfItems || 0), 0);

  const remPct = totalItems > 0 ? (totalRem / totalItems) * 100 : 0;
  const undPct = totalItems > 0 ? (totalUnd / totalItems) * 100 : 0;
  const appPct = totalItems > 0 ? (totalApp / totalItems) * 100 : 0;
  const anaPct = totalItems > 0 ? (totalAna / totalItems) * 100 : 0;
  const evaPct = totalItems > 0 ? (totalEva / totalItems) * 100 : 0;
  const crePct = totalItems > 0 ? (totalCre / totalItems) * 100 : 0;

  return {
    totalHoursTaught,
    totalWeightPercent,
    totalRem,
    totalUnd,
    totalApp,
    totalAna,
    totalEva,
    totalCre,
    totalItems,
    remPct,
    undPct,
    appPct,
    anaPct,
    evaPct,
    crePct
  };
}

/**
 * Computes DepEd Difficulty Index P = correctCount / totalStudents (D-05).
 * Safely returns 0 if totalStudents <= 0 (D-03).
 */
export function calculateDifficultyIndex(correctCount: number, totalStudents: number): number {
  if (totalStudents <= 0 || !Number.isFinite(totalStudents)) {
    return 0;
  }
  const count = Math.max(0, correctCount || 0);
  return count / totalStudents;
}

/**
 * Classifies DepEd difficulty index into standard levels (D-05):
 * P >= 0.86: Very Easy
 * 0.66 <= P <= 0.85: Easy
 * 0.36 <= P <= 0.65: Average
 * 0.16 <= P <= 0.35: Difficult
 * P < 0.16: Very Difficult
 */
export function getDifficultyLevel(p: number): ItemAnalysisEntry['difficultyLevel'] {
  if (p >= 0.86) return 'Very Easy';
  if (p >= 0.66) return 'Easy';
  if (p >= 0.36) return 'Average';
  if (p >= 0.16) return 'Difficult';
  return 'Very Difficult';
}

/**
 * Computes DepEd 27% Upper/Lower group Discrimination Index (D-06):
 * D = (UG - LG) / n, where n = round(N * 0.27).
 * Safely returns 0 if totalStudents <= 0 (D-03).
 */
export function calculateDiscriminationIndex(
  upperGroupCorrect: number,
  lowerGroupCorrect: number,
  totalStudents: number
): number {
  if (totalStudents <= 0 || !Number.isFinite(totalStudents)) {
    return 0;
  }
  const groupN = Math.round(totalStudents * 0.27) || 1;
  const ug = upperGroupCorrect || 0;
  const lg = lowerGroupCorrect || 0;
  return (ug - lg) / groupN;
}

/**
 * Computes standard DepEd action decision based on difficulty and discrimination (D-07):
 * - Retain: Average difficulty (0.36 <= P <= 0.65) and positive discrimination (D >= 0.20)
 * - Revise: Low positive discrimination (0.00 <= D < 0.20) or non-average difficulty with acceptable discrimination
 * - Reject: Negative discrimination (D < 0.00) or extreme difficulty (Very Easy / Very Difficult)
 */
export function calculateActionDecision(
  difficultyLevel: ItemAnalysisEntry['difficultyLevel'],
  discriminationIndex?: number
): ItemAnalysisEntry['actionDecision'] {
  if (discriminationIndex === undefined) {
    if (difficultyLevel === 'Average') return 'Retain';
    if (difficultyLevel === 'Easy' || difficultyLevel === 'Difficult') return 'Revise';
    return 'Reject';
  }

  // With discrimination index present
  if (discriminationIndex < 0.0 || difficultyLevel === 'Very Easy' || difficultyLevel === 'Very Difficult') {
    return 'Reject';
  }

  if (difficultyLevel === 'Average' && discriminationIndex >= 0.20) {
    return 'Retain';
  }

  return 'Revise';
}

/**
 * Computes Mean Percentage Score (MPS):
 * MPS = (correctAnswers / (totalStudents * totalItems)) * 100
 * Safely returns 0 if denominator <= 0 (D-03).
 */
export function calculateMPS(
  correctAnswers: number,
  totalStudents: number,
  totalItems: number
): number {
  const denominator = totalStudents * totalItems;
  if (denominator <= 0 || !Number.isFinite(denominator)) {
    return 0;
  }
  const correct = Math.max(0, correctAnswers || 0);
  return (correct / denominator) * 100;
}

/**
 * Recalculates an ItemAnalysisEntry immutably with safe fallback defaults (D-02).
 */
export function recalculateItemAnalysisEntry(
  entry: ItemAnalysisEntry,
  defaultTotalStudents?: number
): ItemAnalysisEntry {
  const effectiveN = entry.totalStudents > 0 ? entry.totalStudents : defaultTotalStudents || 0;
  const p = calculateDifficultyIndex(entry.correctCount, effectiveN);
  const difficultyLevel = getDifficultyLevel(p);

  let discrimination: number | undefined = undefined;
  if (entry.upperGroupCorrect !== undefined && entry.lowerGroupCorrect !== undefined) {
    discrimination = calculateDiscriminationIndex(
      entry.upperGroupCorrect,
      entry.lowerGroupCorrect,
      effectiveN
    );
  }

  const actionDecision = calculateActionDecision(difficultyLevel, discrimination);

  return {
    ...entry,
    totalStudents: effectiveN,
    difficultyIndex: p,
    difficultyLevel,
    ...(discrimination !== undefined ? { discriminationIndex: discrimination } : {}),
    actionDecision
  };
}

/**
 * Generates an item-by-item DepEd ItemAnalysisEntry list from TOS grid rows based on itemPlacement.
 * Preserves any already entered correctCount for existing item numbers.
 */
export function buildItemAnalysisFromTOS(
  tosRows: TOSGridRow[],
  totalStudents: number,
  existingEntries?: ItemAnalysisEntry[]
): ItemAnalysisEntry[] {
  const existingMap = new Map<number, ItemAnalysisEntry>();
  if (existingEntries && existingEntries.length > 0) {
    existingEntries.forEach((entry) => {
      existingMap.set(entry.itemNumber, entry);
    });
  }

  const entries: ItemAnalysisEntry[] = [];
  let fallbackItemCounter = 1;

  tosRows.forEach((row, rowIdx) => {
    // 1. Determine item numbers for this row
    let itemNumbers = parseItemPlacement(row.itemPlacement);
    const rowItemCount = row.numberOfItems !== undefined ? row.numberOfItems : calculateItemCount(row);

    // If itemPlacement was empty or invalid, generate sequential numbers based on rowItemCount
    if (itemNumbers.length === 0 && rowItemCount > 0) {
      itemNumbers = [];
      for (let k = 0; k < rowItemCount; k++) {
        itemNumbers.push(fallbackItemCounter + k);
      }
      fallbackItemCounter += rowItemCount;
    } else if (itemNumbers.length > 0) {
      fallbackItemCounter = Math.max(fallbackItemCounter, Math.max(...itemNumbers) + 1);
    }

    // 2. Determine cognitive levels distribution for the items in this row
    const cogList: NonNullable<TOSGridRow['cognitiveLevel']>[] = [];
    for (let k = 0; k < (row.rem || 0); k++) cogList.push('Remembering');
    for (let k = 0; k < (row.und || 0); k++) cogList.push('Understanding');
    for (let k = 0; k < (row.app || 0); k++) cogList.push('Applying');
    for (let k = 0; k < (row.ana || 0); k++) cogList.push('Analyzing');
    for (let k = 0; k < (row.eva || 0); k++) cogList.push('Evaluating');
    for (let k = 0; k < (row.cre || 0); k++) cogList.push('Creating');

    itemNumbers.forEach((itemNum, itemIdx) => {
      const existing = existingMap.get(itemNum);
      const cog = cogList[itemIdx] || row.cognitiveLevel || 'Understanding';
      const initialCorrect = existing ? existing.correctCount : 0;
      const initialTotal = existing && existing.totalStudents > 0 ? existing.totalStudents : totalStudents;

      const p = calculateDifficultyIndex(initialCorrect, initialTotal);
      const difficultyLevel = getDifficultyLevel(p);
      const actionDecision = existing?.actionDecision || calculateActionDecision(difficultyLevel);

      entries.push({
        id: existing?.id || crypto.randomUUID(),
        itemNumber: itemNum,
        competencyCode: row.competencyCode || `COMP-${rowIdx + 1}`,
        competencyDescription: row.competencyDescription,
        cognitiveDomain: cog,
        correctCount: initialCorrect,
        totalStudents: initialTotal,
        difficultyIndex: p,
        difficultyLevel,
        actionDecision
      });
    });
  });

  // Sort by itemNumber ascending
  entries.sort((a, b) => a.itemNumber - b.itemNumber);
  return entries;
}

/**
 * Groups item analysis entries by competency to calculate MPS, total correct answers,
 * and category (most_mastered / least_mastered / average) according to DepEd thresholds.
 */
export function calculateCompetencyMasteryFromItemAnalysis(
  tosRows: TOSGridRow[],
  analysisEntries: ItemAnalysisEntry[],
  totalStudents: number
): CompetencyMasteryItem[] {
  const masteryItems: CompetencyMasteryItem[] = [];

  tosRows.forEach((row, idx) => {
    const code = row.competencyCode || `COMP-${idx + 1}`;
    const desc = row.competencyDescription;
    const rowItemCount = row.numberOfItems !== undefined ? row.numberOfItems : calculateItemCount(row);
    const parsedPlacement = parseItemPlacement(row.itemPlacement);

    // Find all matching item analysis entries
    const matched = analysisEntries.filter((entry) => {
      if (parsedPlacement.length > 0 && parsedPlacement.includes(entry.itemNumber)) {
        return true;
      }
      if (entry.competencyCode && entry.competencyCode === code) return true;
      if (entry.competencyDescription && entry.competencyDescription === desc) return true;
      return false;
    });

    const totalItems = matched.length > 0 ? matched.length : (rowItemCount || 1);
    const correctAnswers = matched.reduce((sum, e) => sum + (e.correctCount || 0), 0);
    const mps = calculateMPS(correctAnswers, totalStudents, totalItems);

    let category: 'most_mastered' | 'least_mastered' | 'average' = 'average';
    if (mps >= 80) {
      category = 'most_mastered';
    } else if (mps < 75) {
      category = 'least_mastered';
    }

    const itemNums = matched.length > 0
      ? matched.map((m) => m.itemNumber).join(', ')
      : (row.itemPlacement || `${idx + 1}`);

    masteryItems.push({
      id: row.id || crypto.randomUUID(),
      code,
      description: desc,
      totalStudentsTested: totalStudents,
      totalItems,
      correctAnswers,
      studentsPassed: Math.round((mps / 100) * totalStudents),
      itemNumbers: itemNums.startsWith('Item') ? itemNums : `Items ${itemNums}`,
      cognitiveDomain: row.cognitiveLevel || 'Understanding',
      mps,
      category,
      rank: idx + 1,
      rootCause: mps < 75 ? 'Identified learning gap requiring remediation' : '',
      interventionPlan: mps < 75 ? 'Targeted remediation and differentiated activity sheets' : 'Enrichment activity'
    });
  });

  // Sort descending by MPS to assign ranks
  const sorted = [...masteryItems].sort((a, b) => b.mps - a.mps);
  return sorted.map((item, i) => ({ ...item, rank: i + 1 }));
}
