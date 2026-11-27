export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type QuestionType = 'true-false' | 'single-choice' | 'multiple-response';
export type QuestionPurpose = 'exam-practice' | 'knowledge-check';
export type Answer = boolean | string | string[];

export interface ContentOption { id: string; text: string }
export interface SourceReference {
  id: string;
  title: string;
  url: string;
  version: string;
  scope: string;
  verifiedAt: string;
}
export interface Lesson {
  overview: string;
  keyPoints: string[];
  example: string;
}
export interface ExamBlueprint {
  examCode: string;
  guideVersion: string;
  effectiveFrom: string;
  format: string;
  weightBasis: string;
  examItems: number;
  scoredItems: number;
  unscoredItems: number;
  durationMinutes: number;
  passingScaledScore: number;
  scaledScoreRange: [number, number];
  unscoredItemDisclosure: string;
  mockExamNote: string;
  difficultyScaleNote?: string;
}
export interface ContentQuestion {
  id: string;
  topicId: string;
  sectionId: string;
  purpose?: QuestionPurpose;
  type: QuestionType;
  selectCount?: number;
  prompt: string;
  options: ContentOption[];
  correctAnswer: Answer;
  explanation: string;
  optionRationales?: Record<string, string>;
  difficulty: Difficulty;
  source?: string;
  sourceIds?: string[];
}
export interface ContentSection {
  id: string;
  title: string;
  sortOrder?: number;
  description?: string;
  lesson?: Lesson;
  sourceIds?: string[];
  sourceRefs?: SourceReference[];
}
export interface ContentTopic {
  id: string;
  title: string;
  sortOrder?: number;
  weightPercent?: number;
  description?: string;
  sections: ContentSection[];
}
export interface CategoryContent {
  schemaVersion: number;
  category: {
    id: string;
    title: string;
    contentVersion: number;
    blueprint?: ExamBlueprint;
  };
  sources?: SourceReference[];
  topics: ContentTopic[];
  questions: ContentQuestion[];
}
export interface DbQuestion extends Omit<ContentQuestion, 'options' | 'correctAnswer'> {
  categoryId: string;
  topicTitle?: string;
  options: ContentOption[];
  correctAnswer: Answer;
  purpose: QuestionPurpose;
  selectCount: number;
  sourceRefs: SourceReference[];
  optionRationales: Record<string, string>;
}
export interface QuizQuestionSnapshot extends DbQuestion {}
