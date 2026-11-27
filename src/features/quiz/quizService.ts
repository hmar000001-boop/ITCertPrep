import type { DbQuestion, Answer } from '../../types/content';

export function shuffleQuestions<T>(questions: T[], random: () => number = Math.random): T[] {
  const copy = [...questions];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function normalizeMultipleAnswer(value: string[]): string[] {
  return [...value].sort();
}

export function isCorrect(question: DbQuestion, answer: Answer | null | undefined): boolean {
  if (answer === null || answer === undefined) return false;
  if (question.type !== 'multiple-response') return question.correctAnswer === answer;
  if (!Array.isArray(question.correctAnswer) || !Array.isArray(answer)) return false;
  const expected = normalizeMultipleAnswer(question.correctAnswer);
  const actual = normalizeMultipleAnswer(answer);
  return expected.length === actual.length && expected.every((id, index) => id === actual[index]);
}

export function scoreSummary(questions: DbQuestion[], answers: Map<string, Answer>) {
  const correct = questions.filter(question => answers.has(question.id) && isCorrect(question, answers.get(question.id)!)).length;
  return { total: questions.length, correct, incorrect: questions.length - correct, percent: questions.length ? Math.round(correct / questions.length * 100) : 0 };
}

export interface DomainWeight { id: string; weightPercent: number }

export function allocateQuestionQuotas(weights: DomainWeight[], total: number): Map<string, number> {
  if (!Number.isInteger(total) || total <= 0) throw new Error('The mock exam length must be a positive integer.');
  const valid = weights.filter(weight => weight.id && Number.isFinite(weight.weightPercent) && weight.weightPercent > 0);
  const sum = valid.reduce((value, weight) => value + weight.weightPercent, 0);
  if (!valid.length || Math.abs(sum - 100) > 0.01) throw new Error('Domain weights must be positive and sum to 100%.');
  const exact = valid.map((weight, order) => ({ id: weight.id, order, exact: (weight.weightPercent / sum) * total }));
  const quotas = exact.map(item => ({ ...item, count: Math.floor(item.exact), remainder: item.exact - Math.floor(item.exact) }));
  let left = total - quotas.reduce((sumCount, item) => sumCount + item.count, 0);
  quotas.sort((a, b) => b.remainder - a.remainder || a.order - b.order);
  for (let index = 0; index < left; index += 1) quotas[index % quotas.length].count += 1;
  quotas.sort((a, b) => a.order - b.order);
  return new Map(quotas.map(item => [item.id, item.count]));
}

export function selectWeightedMockQuestions(
  questions: DbQuestion[],
  weights: DomainWeight[],
  total = 70,
  random: () => number = Math.random,
  exposureCounts: Map<string, number> = new Map(),
): DbQuestion[] {
  const eligible = questions.filter(question => question.purpose === 'exam-practice');
  if (eligible.length < total) throw new Error(`The bank contains ${eligible.length} exam-practice questions; ${total} are required for this mock exam.`);
  const quotas = allocateQuestionQuotas(weights, total);
  const selected: DbQuestion[] = [];
  for (const [domainId, quota] of quotas) {
    const candidates = eligible.filter(question => question.topicId === domainId);
    if (candidates.length < quota) throw new Error(`Domain ${domainId} has ${candidates.length} exam-practice questions but ${quota} are required by the blueprint.`);
    // Prefer the least-seen items first. With two quotas' worth of questions
    // per domain, this allows two consecutive mock forms without repeats.
    const exposureGroups = new Map<number, DbQuestion[]>();
    for (const candidate of candidates) {
      const exposure = exposureCounts.get(candidate.id) ?? 0;
      exposureGroups.set(exposure, [...(exposureGroups.get(exposure) ?? []), candidate]);
    }
    const orderedExposure = [...exposureGroups.keys()].sort((a, b) => a - b);
    const chosen: DbQuestion[] = [];
    for (const exposure of orderedExposure) {
      if (chosen.length >= quota) break;
      chosen.push(...shuffleQuestions(exposureGroups.get(exposure) ?? [], random).slice(0, quota - chosen.length));
    }
    selected.push(...chosen);
  }
  return shuffleQuestions(selected, random);
}
