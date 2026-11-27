import { allocateQuestionQuotas, scoreSummary, shuffleQuestions, isCorrect, selectWeightedMockQuestions, selectMockQuestions } from './quizService';
import type { DbQuestion, Answer } from '../../types/content';

const question = (id: string, correctAnswer: Answer, topicId = 'topic', purpose: DbQuestion['purpose'] = 'exam-practice'): DbQuestion => ({
  id, categoryId: 'demo', topicId, topicTitle: topicId, sectionId: 'section',
  type: Array.isArray(correctAnswer) ? 'multiple-response' : typeof correctAnswer === 'boolean' ? 'true-false' : 'single-choice',
  prompt: `Question ${id}`, options: [], correctAnswer, explanation: 'Explanation', difficulty: 'beginner',
  purpose, selectCount: Array.isArray(correctAnswer) ? correctAnswer.length : 1,
  sourceRefs: [], optionRationales: {}, mockEligible: purpose === 'exam-practice', reviewStatus: 'test-reviewed',
});

describe('quiz service', () => {
  it('scores correct, incorrect and unanswered questions', () => {
    const questions = [question('q1', true), question('q2', 'a'), question('q3', false)];
    const answers = new Map<string, Answer>([['q1', true], ['q2', 'b']]);
    expect(scoreSummary(questions, answers)).toEqual({ total: 3, correct: 1, incorrect: 2, percent: 33 });
  });
  it('returns zero score for an empty quiz', () => {
    expect(scoreSummary([], new Map<string, Answer>())).toEqual({ total: 0, correct: 0, incorrect: 0, percent: 0 });
  });
  it('recognizes boolean and option-id answers', () => {
    expect(isCorrect(question('q1', true), true)).toBe(true);
    expect(isCorrect(question('q2', 'a'), 'a')).toBe(true);
    expect(isCorrect(question('q2', 'a'), 'b')).toBe(false);
  });
  it('scores multiple-response answers as an unordered exact set', () => {
    const q = question('q4', ['a', 'c']);
    expect(isCorrect(q, ['c', 'a'])).toBe(true);
    expect(isCorrect(q, ['a'])).toBe(false);
    expect(isCorrect(q, ['a', 'b'])).toBe(false);
    expect(isCorrect(q, ['a', 'c', 'c'])).toBe(false);
  });
  it('shuffles without changing the original array or losing entries', () => {
    const input = [1, 2, 3, 4];
    const output = shuffleQuestions(input, () => 0.25);
    expect(input).toEqual([1, 2, 3, 4]);
    expect([...output].sort()).toEqual([1, 2, 3, 4]);
  });
  it('allocates 70 items using largest-remainder domain weighting', () => {
    const quotas = allocateQuestionQuotas([
      { id: 'd1', weightPercent: 17 }, { id: 'd2', weightPercent: 20 },
      { id: 'd3', weightPercent: 8 }, { id: 'd4', weightPercent: 10 },
      { id: 'd5', weightPercent: 12 }, { id: 'd6', weightPercent: 15 },
      { id: 'd7', weightPercent: 8 }, { id: 'd8', weightPercent: 10 },
    ], 70);
    expect([...quotas.values()].reduce((a, b) => a + b, 0)).toBe(70);
    expect([...quotas.values()]).toEqual([12, 14, 6, 7, 8, 10, 6, 7]);
  });
  it('selects a 70-question mock exam without exceeding any domain quota', () => {
    const weights = [{ id: 'd1', weightPercent: 50 }, { id: 'd2', weightPercent: 50 }];
    const bank = [...Array.from({ length: 35 }, (_, index) => question(`a${index}`, 'A', 'd1')), ...Array.from({ length: 35 }, (_, index) => question(`b${index}`, 'A', 'd2'))];
    const selected = selectWeightedMockQuestions(bank, weights, 70, () => 0.5);
    expect(selected).toHaveLength(70);
    expect(selected.filter(item => item.topicId === 'd1')).toHaveLength(35);
    expect(new Set(selected.map(item => item.id)).size).toBe(70);
  });
  it('prefers unseen questions so the first two forms can be non-overlapping', () => {
    const weights = [{ id: 'd1', weightPercent: 50 }, { id: 'd2', weightPercent: 50 }];
    const bank = [...Array.from({ length: 4 }, (_, index) => question(`a${index}`, 'A', 'd1')), ...Array.from({ length: 4 }, (_, index) => question(`b${index}`, 'A', 'd2'))];
    const first = selectWeightedMockQuestions(bank, weights, 4, () => 0, new Map());
    const exposure = new Map(first.map(item => [item.id, 1]));
    const second = selectWeightedMockQuestions(bank, weights, 4, () => 0, exposure);
    expect(first).toHaveLength(4);
    expect(second).toHaveLength(4);
    expect(second.every(item => !exposure.has(item.id))).toBe(true);
  });
  it('excludes lesson knowledge checks from mock-exam selection', () => {
    const weights = [{ id: 'd1', weightPercent: 50 }, { id: 'd2', weightPercent: 50 }];
    const examBank = [...Array.from({ length: 35 }, (_, index) => question(`a${index}`, 'A', 'd1')), ...Array.from({ length: 35 }, (_, index) => question(`b${index}`, 'A', 'd2'))];
    const bank = [...examBank, question('lesson-only', 'A', 'd1', 'knowledge-check')];
    const selected = selectWeightedMockQuestions(bank, weights, 70, () => 0.5);
    expect(selected).toHaveLength(70);
    expect(selected.some(item => item.purpose === 'knowledge-check')).toBe(false);
  });
  it('respects mock eligibility while keeping provisional legacy questions out of timed exams', () => {
    const weights = [{ id: 'd1', weightPercent: 50 }, { id: 'd2', weightPercent: 50 }];
    const approved = [...Array.from({ length: 4 }, (_, index) => question(`a${index}`, 'A', 'd1')), ...Array.from({ length: 4 }, (_, index) => question(`b${index}`, 'A', 'd2'))];
    const provisional = question('legacy', 'A', 'd1'); provisional.mockEligible = false;
    const selected = selectMockQuestions([...approved, provisional], weights, 4, 'domain-weighted', () => 0);
    expect(selected).toHaveLength(4);
    expect(selected.some(item => item.id === 'legacy')).toBe(false);
  });
  it('supports configurable balanced mock profiles for collections without blueprint weights', () => {
    const bank = [...Array.from({ length: 6 }, (_, index) => question(`a${index}`, 'A', 'd1')), ...Array.from({ length: 6 }, (_, index) => question(`b${index}`, 'B', 'd2'))];
    const selected = selectMockQuestions(bank, [], 8, 'balanced', () => 0);
    expect(selected).toHaveLength(8);
    expect(selected.filter(item => item.topicId === 'd1')).toHaveLength(4);
    expect(selected.filter(item => item.topicId === 'd2')).toHaveLength(4);
  });

  it('builds two non-overlapping CCDV-F forms from the December-approved pool', () => {
    const weights = [
      { id: 'agents-workflows', weightPercent: 17 },
      { id: 'applications-integration', weightPercent: 20 },
      { id: 'claude-code', weightPercent: 8 },
      { id: 'eval-testing-debugging', weightPercent: 10 },
      { id: 'model-selection-optimization', weightPercent: 12 },
      { id: 'prompt-context-engineering', weightPercent: 15 },
      { id: 'security-safety', weightPercent: 8 },
      { id: 'tools-mcp', weightPercent: 10 },
    ];
    const requiredPerDomain = [24, 28, 12, 14, 16, 20, 12, 14];
    const domains = weights.map((weight, domainIndex) => Array.from(
      { length: requiredPerDomain[domainIndex] },
      (_, index) => question(`${weight.id}-${index}`, 'A', weight.id),
    )).flat();
    const first = selectMockQuestions(domains, weights, 70, 'domain-weighted', () => 0.37, new Map());
    const exposure = new Map(first.map(item => [item.id, 1]));
    const second = selectMockQuestions(domains, weights, 70, 'domain-weighted', () => 0.61, exposure);
    expect(first).toHaveLength(70);
    expect(second).toHaveLength(70);
    expect(new Set([...first, ...second].map(item => item.id)).size).toBe(140);
    expect(weights.map(weight => first.filter(item => item.topicId === weight.id).length)).toEqual([12, 14, 6, 7, 8, 10, 6, 7]);
  });

  it('supports collection-specific mock lengths instead of a hardcoded 70-item form', () => {
    const bank = [...Array.from({ length: 24 }, (_, index) => question(`x${index}`, 'A', 'domain-x')),
      ...Array.from({ length: 24 }, (_, index) => question(`y${index}`, 'B', 'domain-y'))];
    const short = selectMockQuestions(bank, [], 12, 'balanced', () => 0.3);
    const medium = selectMockQuestions(bank, [], 30, 'balanced', () => 0.7);
    expect(short).toHaveLength(12);
    expect(medium).toHaveLength(30);
  });

  it('rejects a bank that cannot fill all mock questions', () => {
    expect(() => selectWeightedMockQuestions([question('one', 'A')], [{ id: 'topic', weightPercent: 100 }], 70)).toThrow('required for this mock exam');
  });
});
