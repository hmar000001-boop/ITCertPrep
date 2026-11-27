import type { SQLiteDatabase } from 'expo-sqlite';
import type { CategoryContent, ContentQuestion, SourceReference, Lesson, DbQuestion } from '../types/content';
import { validateCategoryContent } from '../features/content/importCategory';
import agenticAiJson from '../content/agentic-ai.json';
import cloudJson from '../content/cloud.json';
import javaSpringJson from '../content/java-spring.json';
import architectureJson from '../content/architecture.json';
import claudeFoundationsJson from '../content/claude-certified-developer-foundations.json';

const agenticAi = agenticAiJson as CategoryContent;
const cloud = cloudJson as CategoryContent;
const javaSpring = javaSpringJson as CategoryContent;
const architecture = architectureJson as CategoryContent;
const claudeFoundations = claudeFoundationsJson as CategoryContent;
export const CONTENT: CategoryContent[] = [cloud, javaSpring, architecture, agenticAi, claudeFoundations];

function sourceReferences(content: CategoryContent, ids: string[] | undefined, legacyUrl?: string): SourceReference[] {
  const sources = content.sources ?? [];
  const selected = (ids ?? []).map(id => sources.find(source => source.id === id)).filter((source): source is SourceReference => Boolean(source));
  if (!selected.length && legacyUrl) {
    return [{ id: 'legacy-source', title: 'Question source', url: legacyUrl, version: 'Legacy import', scope: 'Original question source URL', verifiedAt: '' }];
  }
  return selected;
}

export function validateContent(content: CategoryContent): void {
  const strictValidation = validateCategoryContent(content);
  if (!strictValidation.ok) {
    const summary = strictValidation.issues.slice(0, 12).map(item => `${item.path}: ${item.message}`).join('\n');
    throw new Error(`Invalid bundled category ${content.category?.id ?? '(unknown)'}:\n${summary}`);
  }
  if (![1, 2].includes(content.schemaVersion) || !content.category?.id || !content.category.title) throw new Error('Unsupported or invalid category content');
  const topics = new Map(content.topics.map(topic => [topic.id, topic]));
  if (topics.size !== content.topics.length) throw new Error(`Duplicate topic ID in ${content.category.id}`);
  const sections = new Set<string>();
  for (const topic of content.topics) for (const section of topic.sections) {
    const key = `${topic.id}/${section.id}`;
    if (sections.has(key)) throw new Error(`Duplicate section ID ${key}`);
    sections.add(key);
  }
  const ids = new Set<string>();
  for (const q of content.questions) {
    if (ids.has(q.id)) throw new Error(`Duplicate question ID ${q.id}`);
    ids.add(q.id);
    if (!topics.has(q.topicId) || !sections.has(`${q.topicId}/${q.sectionId}`)) throw new Error(`Question ${q.id} references an unknown topic or section`);
    if (!q.prompt || !q.explanation || !Array.isArray(q.options)) throw new Error(`Question ${q.id} is incomplete`);
    if (q.type === 'true-false' && (q.options.length !== 0 || typeof q.correctAnswer !== 'boolean')) throw new Error(`Invalid true/false question ${q.id}`);
    if (q.type === 'single-choice' && (typeof q.correctAnswer !== 'string' || !q.options.some(o => o.id === q.correctAnswer) || q.options.length < 2)) throw new Error(`Invalid single-choice question ${q.id}`);
    if (q.type === 'multiple-response') {
      if (q.options.length < 2 || !Array.isArray(q.correctAnswer) || q.correctAnswer.length < 2) throw new Error(`Invalid multiple-response question ${q.id}`);
      const optionIds = new Set(q.options.map(o => o.id));
      const answers = new Set(q.correctAnswer);
      if (answers.size !== q.correctAnswer.length || [...answers].some(id => !optionIds.has(id))) throw new Error(`Invalid multiple-response question ${q.id}`);
    }
    const selectCount = q.selectCount ?? (q.type === 'multiple-response' && Array.isArray(q.correctAnswer) ? q.correctAnswer.length : 1);
    if (selectCount !== (Array.isArray(q.correctAnswer) ? q.correctAnswer.length : 1)) throw new Error(`Question ${q.id} has a selectCount mismatch`);
  }
}

export async function importContent(db: SQLiteDatabase): Promise<void> {
  for (const content of CONTENT) {
    validateContent(content);
    const prior = await db.getFirstAsync<{ content_version: number }>('SELECT content_version FROM categories WHERE id = ?', content.category.id);
    if (prior?.content_version === content.category.contentVersion) continue;
    await upsertBundledCategory(db, content);
  }
}

async function upsertBundledCategory(db: SQLiteDatabase, content: CategoryContent): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO categories(id,title,content_version,blueprint_id,blueprint_version,effective_from,blueprint_json,mock_exam_defaults_json)
       VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,content_version=excluded.content_version,
       blueprint_id=excluded.blueprint_id,blueprint_version=excluded.blueprint_version,effective_from=excluded.effective_from,blueprint_json=excluded.blueprint_json,mock_exam_defaults_json=excluded.mock_exam_defaults_json`,
      content.category.id, content.category.title, content.category.contentVersion,
      content.category.blueprint?.examCode ?? null,
      content.category.blueprint?.guideVersion ?? null,
      content.category.blueprint?.effectiveFrom ?? null,
      content.category.blueprint ? JSON.stringify(content.category.blueprint) : null,
      content.category.mockExamDefaults ? JSON.stringify(content.category.mockExamDefaults) : null,
    );
    const topicIds = content.topics.map(topic => topic.id);
    for (const topic of content.topics) {
      await db.runAsync(
        `INSERT INTO topics(id,category_id,title,sort_order,weight_percent,description) VALUES(?,?,?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET category_id=excluded.category_id,title=excluded.title,sort_order=excluded.sort_order,weight_percent=excluded.weight_percent,description=excluded.description`,
        topic.id, content.category.id, topic.title, topic.sortOrder ?? 0, topic.weightPercent ?? 0, topic.description ?? '',
      );
      const sectionIds = topic.sections.map(section => section.id);
      for (const section of topic.sections) {
        await db.runAsync(
          `INSERT INTO sections(topic_id,id,title,sort_order,description,lesson_json,source_refs_json) VALUES(?,?,?,?,?,?,?)
           ON CONFLICT(topic_id,id) DO UPDATE SET title=excluded.title,sort_order=excluded.sort_order,description=excluded.description,lesson_json=excluded.lesson_json,source_refs_json=excluded.source_refs_json`,
          topic.id, section.id, section.title, section.sortOrder ?? 0, section.description ?? '',
          section.lesson ? JSON.stringify(section.lesson as Lesson) : null,
          JSON.stringify(section.sourceRefs ?? sourceReferences(content, section.sourceIds)),
        );
      }
      if (sectionIds.length) await db.runAsync(`DELETE FROM sections WHERE topic_id=? AND id NOT IN (${sectionIds.map(() => '?').join(',')})`, topic.id, ...sectionIds);
      else await db.runAsync('DELETE FROM sections WHERE topic_id=?', topic.id);
    }
    if (topicIds.length) await db.runAsync(`DELETE FROM topics WHERE category_id=? AND id NOT IN (${topicIds.map(() => '?').join(',')})`, content.category.id, ...topicIds);
    else await db.runAsync('DELETE FROM topics WHERE category_id=?', content.category.id);
    const questionIds = content.questions.map(question => question.id);
    for (const question of content.questions) await upsertQuestion(db, content, question);
    if (questionIds.length) await db.runAsync(`DELETE FROM questions WHERE category_id=? AND id NOT IN (${questionIds.map(() => '?').join(',')})`, content.category.id, ...questionIds);
    else await db.runAsync('DELETE FROM questions WHERE category_id=?', content.category.id);
  });
}

async function upsertQuestion(db: SQLiteDatabase, content: CategoryContent, q: ContentQuestion): Promise<void> {
  const answerCount = Array.isArray(q.correctAnswer) ? q.correctAnswer.length : 1;
  const sourceRefs = sourceReferences(content, q.sourceIds, q.source);
  await db.runAsync(
    `INSERT INTO questions(id,category_id,topic_id,section_id,type,prompt,options_json,correct_answer_json,explanation,difficulty,purpose,select_count,option_rationales_json,source_refs_json,mock_eligible,review_status)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET category_id=excluded.category_id,topic_id=excluded.topic_id,section_id=excluded.section_id,type=excluded.type,prompt=excluded.prompt,options_json=excluded.options_json,correct_answer_json=excluded.correct_answer_json,explanation=excluded.explanation,difficulty=excluded.difficulty,purpose=excluded.purpose,select_count=excluded.select_count,option_rationales_json=excluded.option_rationales_json,source_refs_json=excluded.source_refs_json,mock_eligible=excluded.mock_eligible,review_status=excluded.review_status`,
    q.id, content.category.id, q.topicId, q.sectionId, q.type, q.prompt,
    JSON.stringify(q.options), JSON.stringify(q.correctAnswer), q.explanation,
    q.difficulty, q.purpose ?? 'exam-practice', q.selectCount ?? answerCount,
    JSON.stringify(q.optionRationales ?? {}), JSON.stringify(sourceRefs), q.mockEligible ?? ((q.purpose ?? 'exam-practice') === 'exam-practice' ? 1 : 0), q.reviewStatus ?? 'not-reviewed',
  );
}

export async function recordAnswer(db: SQLiteDatabase, questionId: string, correct: boolean): Promise<void> {
  await db.runAsync('INSERT INTO question_progress(question_id,attempts,correct_answers,last_answered_at) VALUES(?,1,?,?) ON CONFLICT(question_id) DO UPDATE SET attempts=attempts+1,correct_answers=correct_answers+excluded.correct_answers,last_answered_at=excluded.last_answered_at', questionId, correct ? 1 : 0, new Date().toISOString());
}

export async function toggleBookmark(db: SQLiteDatabase, questionId: string): Promise<void> {
  await db.runAsync('INSERT INTO question_progress(question_id,bookmarked) VALUES(?,1) ON CONFLICT(question_id) DO UPDATE SET bookmarked=1-bookmarked', questionId);
}

export interface SessionQuestion {
  question: DbQuestion;
  answer: boolean | string | string[] | null;
  correct: boolean;
}
export async function createQuizSession(db: SQLiteDatabase, input: {
  id: string;
  origin: string;
  mode?: 'practice' | 'mock';
  blueprintVersion?: string;
  profileId?: string;
  profileName?: string;
  durationMinutes?: number;
  startedAt?: string;
  questions: SessionQuestion[];
}): Promise<void> {
  const correct = input.questions.filter(question => question.correct).length;
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO quiz_sessions(id,origin,total,correct,created_at,mode,blueprint_version,profile_id,profile_name,duration_minutes,started_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
      input.id, input.origin, input.questions.length, correct, new Date().toISOString(), input.mode ?? 'practice', input.blueprintVersion ?? null, input.profileId ?? null, input.profileName ?? null, input.durationMinutes ?? null, input.startedAt ?? null,
    );
    for (let index = 0; index < input.questions.length; index += 1) {
      const item = input.questions[index];
      const snapshot = JSON.stringify(item.question);
      const questionId = String(item.question.id);
      await db.runAsync(
        'INSERT INTO quiz_session_answers(session_id,question_id,answer_json,is_correct,question_snapshot_json,display_order) VALUES(?,?,?,?,?,?)',
        input.id, questionId, JSON.stringify(item.answer), item.correct ? 1 : 0, snapshot, index,
      );
      // Mock-exam progress is recorded in the same transaction as the attempt,
      // so a failed result save cannot leave a partially updated progress record.
      if (input.mode === 'mock' && item.answer !== null) {
        await db.runAsync(
          'INSERT INTO question_progress(question_id,attempts,correct_answers,last_answered_at) VALUES(?,1,?,?) ON CONFLICT(question_id) DO UPDATE SET attempts=attempts+1,correct_answers=correct_answers+excluded.correct_answers,last_answered_at=excluded.last_answered_at',
          questionId, item.correct ? 1 : 0, new Date().toISOString(),
        );
      }
    }
  });
}
