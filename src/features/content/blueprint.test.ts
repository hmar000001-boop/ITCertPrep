import sourceCollectionJson from '../../content/claude-certified-developer-foundations.json';
import type { CategoryContent } from '../../types/content';
import { parseExamBlueprintJson } from './blueprint';

const sourceCollection = sourceCollectionJson as unknown as CategoryContent;

describe('parseExamBlueprintJson', () => {
  it('parses the bundled December CCDV-F blueprint with strongly typed fields', () => {
    const blueprint = parseExamBlueprintJson(JSON.stringify(sourceCollection.category.blueprint));

    expect(blueprint).not.toBeNull();
    expect(blueprint?.guideVersion).toBe('1.1');
    expect(blueprint?.effectiveFrom).toBe('2026-12-07');
    expect(blueprint?.examItems).toBe(70);
    expect(blueprint?.durationMinutes).toBe(120);
    expect(blueprint?.mockExamNote).toContain('unscored items');
  });

  it.each([null, undefined, '', '{', 'null', '[]', '{}'])('returns null for invalid or incomplete JSON: %s', value => {
    expect(parseExamBlueprintJson(value)).toBeNull();
  });

  it('rejects incomplete score ranges and non-numeric exam counts', () => {
    const blueprint = sourceCollection.category.blueprint;
    if (!blueprint) throw new Error('Test fixture must include an exam blueprint.');

    const badScoreRange = { ...blueprint, scaledScoreRange: [100] };
    const badExamCount = { ...blueprint, examItems: '70' };

    expect(parseExamBlueprintJson(JSON.stringify(badScoreRange))).toBeNull();
    expect(parseExamBlueprintJson(JSON.stringify(badExamCount))).toBeNull();
  });
});
