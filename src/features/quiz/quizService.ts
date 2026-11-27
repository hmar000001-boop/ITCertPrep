import type { DbQuestion, Answer } from '../../types/content';

export function shuffleQuestions<T>(questions: T[]): T[] {
 const copy=[...questions]; for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];} return copy;
}

function normalizeMultipleAnswer(value: string[]): string[] {
 return [...value].sort();
}

export function isCorrect(question: DbQuestion, answer: Answer): boolean {
 if (question.type !== 'multiple-response') return question.correctAnswer===answer;
 if (!Array.isArray(question.correctAnswer) || !Array.isArray(answer)) return false;
 const expected = normalizeMultipleAnswer(question.correctAnswer);
 const actual = normalizeMultipleAnswer(answer);
 return expected.length === actual.length && expected.every((id, index) => id === actual[index]);
}

export function scoreSummary(questions: DbQuestion[], answers: Map<string,Answer>) {
 const correct=questions.filter(q=>answers.has(q.id)&&isCorrect(q,answers.get(q.id)!)).length;
 return {total:questions.length,correct,incorrect:questions.length-correct,percent:questions.length?Math.round(correct/questions.length*100):0};
}
