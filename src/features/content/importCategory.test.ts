import sourceCollectionJson from '../../content/claude-certified-developer-foundations.json';
import type { CategoryContent, ContentOption, ContentQuestion } from '../../types/content';
import { validateCategoryContent } from './importCategory';

// JSON module imports are not guaranteed to retain a useful structural type.
// Bind the fixture to the app's collection contract so strict callback inference
// and answer-count assertions remain type-safe.
const sourceCollection = sourceCollectionJson as unknown as CategoryContent;

describe('Claude Certified Developer Foundations collection import validation', () => {
  it('accepts the bundled blueprint-versioned collection', () => {
    const result = validateCategoryContent(sourceCollection);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.content.topics).toHaveLength(8);
      expect(result.content.questions).toHaveLength(1383);
      expect(result.content.questions.filter(question => question.purpose === 'exam-practice')).toHaveLength(457);
      expect(result.content.questions.filter(question => question.purpose === 'knowledge-check')).toHaveLength(926);
      expect(result.content.questions.filter(question => question.mockEligible)).toHaveLength(140);
    }
  });

  it('keeps four-option labels and balanced answer positions', () => {
    const examSingle: ContentQuestion[] = sourceCollection.questions.filter(question => question.purpose === 'exam-practice' && question.mockEligible && question.type === 'single-choice');
    const learning: ContentQuestion[] = sourceCollection.questions.filter(question => question.purpose === 'knowledge-check');
    const counts = (items: ContentQuestion[]): Record<string, number> => items.reduce<Record<string, number>>((total, question) => {
      if (typeof question.correctAnswer === 'string') total[question.correctAnswer] = (total[question.correctAnswer] ?? 0) + 1;
      return total;
    }, {});
    expect(examSingle.every(question => question.options.map((option: ContentOption) => option.id).join(',') === 'A,B,C,D')).toBe(true);
    expect(learning.every(question => question.options.map((option: ContentOption) => option.id).join(',') === 'A,B,C,D')).toBe(true);
    expect(counts(examSingle)).toEqual(expect.objectContaining({ A: expect.any(Number), B: expect.any(Number), C: expect.any(Number), D: expect.any(Number) }));
    expect(Object.values(counts(examSingle)).every((count: number) => count >= 25 && count <= 30)).toBe(true);
    expect(Object.values(counts(learning)).every((count: number) => count >= 210 && count <= 255)).toBe(true);
    const multiPositions = sourceCollection.questions
      .filter(question => question.purpose === 'exam-practice' && question.mockEligible && question.type === 'multiple-response')
      .flatMap(question => question.correctAnswer as string[])
      .reduce<Record<string, number>>((total, label) => { total[label] = (total[label] ?? 0) + 1; return total; }, {});
    expect(['A', 'B', 'C', 'D'].every(label => (multiPositions[label] ?? 0) >= 10 && (multiPositions[label] ?? 0) <= 20)).toBe(true);
  });


  it('retains the original question bank as provisional practice content, not mock-exam material', () => {
    expect(sourceCollection.questions.filter(question => question.reviewStatus === 'legacy-provisional')).toHaveLength(1219);
    expect(sourceCollection.questions.filter(question => question.reviewStatus === 'legacy-provisional' && question.mockEligible)).toHaveLength(0);
  });

  it('defines the December CCDV-F default mock profile in category data', () => {
    expect(sourceCollection.category.mockExamDefaults).toEqual(expect.objectContaining({
      questionCount: 70, durationMinutes: 120, selectionStrategy: 'domain-weighted',
    }));
  });

  it('rejects non-standard answer labels in the certification collection', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    copy.questions[0].options[0].id = 'Z';
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path.endsWith('.options'))).toBe(true);
  });

  it('rejects a multiple-response answer count that differs from the number of keyed answers', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    const question = copy.questions.find(item => item.type === 'multiple-response');
    if (!question) throw new Error('Test fixture needs a multiple-response question.');
    question.selectCount = 1;
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path.endsWith('.selectCount'))).toBe(true);
  });

  it('rejects unapproved or non-HTTPS sources', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    copy.sources![0].url = 'http://example.com/not-official';
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path === 'sources[0].url')).toBe(true);
  });

  it('rejects duplicate question prompts', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    copy.questions[1].prompt = copy.questions[0].prompt;
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path === 'questions[1].prompt')).toBe(true);
  });


  it('rejects a substituted or incorrect official December guide reference', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    copy.sources!.find(source => source.id === 'exam-guide-v1-1')!.url = 'https://cc.sj-cdn.net/a-different-guide.pdf';
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path === 'sources.exam-guide-v1-1')).toBe(true);
  });

  it('rejects true-false items for the multiple-choice CCDV-F blueprint', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    const question = copy.questions[0];
    question.type = 'true-false';
    question.options = [];
    question.correctAnswer = true;
    question.optionRationales = {};
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path.endsWith('.type'))).toBe(true);
  });

  it('requires the published weight basis and unscored-item disclosure', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    copy.category.blueprint!.weightBasis = 'Percentages apply evenly to every delivered item.';
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path === 'category.blueprint')).toBe(true);
  });

  it('rejects a lesson reference that does not match the source catalogue', () => {
    const copy = JSON.parse(JSON.stringify(sourceCollection)) as typeof sourceCollection;
    const firstSourceRef = copy.topics[0]?.sections[0]?.sourceRefs?.[0];
    if (!firstSourceRef) throw new Error('Test fixture needs at least one resolved objective source reference.');
    firstSourceRef.url = 'https://example.com/fake-reference';
    const result = validateCategoryContent(copy);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.issues.some(issue => issue.path.includes('sourceRefs'))).toBe(true);
  });
});
