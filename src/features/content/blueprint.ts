import type { ExamBlueprint } from '../../types/content';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Parse a persisted exam blueprint without allowing malformed JSON or
 * incomplete metadata to escape into navigation and mock-exam screens.
 */
export function parseExamBlueprintJson(json: string | null | undefined): ExamBlueprint | null {
  if (!json) return null;

  try {
    const value: unknown = JSON.parse(json);
    if (!isRecord(value)) return null;

    const scoreRange = value.scaledScoreRange;
    const hasScoreRange = Array.isArray(scoreRange)
      && scoreRange.length === 2
      && isFiniteNumber(scoreRange[0])
      && isFiniteNumber(scoreRange[1]);

    if (
      typeof value.examCode !== 'string'
      || typeof value.guideVersion !== 'string'
      || typeof value.effectiveFrom !== 'string'
      || typeof value.format !== 'string'
      || typeof value.weightBasis !== 'string'
      || !Number.isInteger(value.examItems)
      || !Number.isInteger(value.scoredItems)
      || !Number.isInteger(value.unscoredItems)
      || !Number.isInteger(value.durationMinutes)
      || !isFiniteNumber(value.passingScaledScore)
      || !hasScoreRange
      || typeof value.unscoredItemDisclosure !== 'string'
      || typeof value.mockExamNote !== 'string'
      || (value.difficultyScaleNote !== undefined && typeof value.difficultyScaleNote !== 'string')
    ) {
      return null;
    }

    return value as unknown as ExamBlueprint;
  } catch {
    return null;
  }
}
