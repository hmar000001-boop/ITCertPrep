import type { SQLiteDatabase } from 'expo-sqlite';
import type { MockExamSelectionStrategy } from '../../types/content';

export interface MockExamProfile {
  id: string;
  category_id: string;
  name: string;
  description: string;
  question_count: number;
  duration_minutes: number;
  selection_strategy: MockExamSelectionStrategy;
  sort_order: number;
  is_default: number;
  user_modified: number;
  blueprint_version: string | null;
  updated_at: string;
}

export interface MockExamProfileInput {
  id?: string;
  categoryId: string;
  name: string;
  description?: string;
  questionCount: number;
  durationMinutes: number;
  selectionStrategy: MockExamSelectionStrategy;
  sortOrder?: number;
  isDefault?: boolean;
  blueprintVersion?: string | null;
}

export async function getMockExamProfiles(db: SQLiteDatabase, categoryId: string): Promise<MockExamProfile[]> {
  return db.getAllAsync<MockExamProfile>(
    'SELECT * FROM mock_exam_profiles WHERE category_id=? ORDER BY sort_order,name', categoryId,
  );
}

export async function getMockEligibleCount(db: SQLiteDatabase, categoryId: string): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM questions WHERE category_id=? AND purpose='exam-practice' AND mock_eligible=1", categoryId,
  );
  return Number(row?.count ?? 0);
}

export async function saveMockExamProfile(db: SQLiteDatabase, input: MockExamProfileInput): Promise<void> {
  const name = input.name.trim();
  if (!name) throw new Error('Give this mock exam a name.');
  if (!Number.isInteger(input.questionCount) || input.questionCount < 1) throw new Error('Question count must be a positive whole number.');
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes < 1 || input.durationMinutes > 600) throw new Error('Duration must be between 1 and 600 minutes.');
  if (input.selectionStrategy !== 'balanced' && input.selectionStrategy !== 'domain-weighted') throw new Error('Choose a valid selection strategy.');
  const available = await getMockEligibleCount(db, input.categoryId);
  if (input.questionCount > available) throw new Error(`This category currently has ${available} mock-eligible questions. Review more questions or reduce the exam size.`);
  const id = input.id ?? `mock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await db.runAsync(
    `INSERT INTO mock_exam_profiles(id,category_id,name,description,question_count,duration_minutes,selection_strategy,sort_order,is_default,user_modified,blueprint_version,updated_at)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET name=excluded.name,description=excluded.description,question_count=excluded.question_count,duration_minutes=excluded.duration_minutes,selection_strategy=excluded.selection_strategy,sort_order=excluded.sort_order,is_default=excluded.is_default,user_modified=1,blueprint_version=excluded.blueprint_version,updated_at=excluded.updated_at`,
    id, input.categoryId, name, input.description?.trim() ?? '', input.questionCount, input.durationMinutes,
    input.selectionStrategy, input.sortOrder ?? 0, input.isDefault ? 1 : 0, 1,
    input.blueprintVersion ?? null, new Date().toISOString(),
  );
}

export async function deleteMockExamProfile(db: SQLiteDatabase, profileId: string): Promise<void> {
  await db.runAsync('DELETE FROM mock_exam_profiles WHERE id=?', profileId);
}

export async function addDefaultCustomProfile(db: SQLiteDatabase, categoryId: string, blueprintVersion: string | null): Promise<string> {
  const available = await getMockEligibleCount(db, categoryId);
  if (available < 1) throw new Error('This category has no mock-eligible exam-practice questions yet.');
  const count = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM mock_exam_profiles WHERE category_id=?', categoryId);
  const order = Number(count?.count ?? 0);
  const id = `mock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  await saveMockExamProfile(db, {
    id, categoryId, name: `Custom mock ${order + 1}`, description: 'Custom exam profile. Edit the size and time to suit your study plan.',
    questionCount: Math.min(30, available), durationMinutes: 45, selectionStrategy: 'balanced', sortOrder: order,
    isDefault: false, blueprintVersion,
  });
  return id;
}

export async function ensureDefaultMockExamProfiles(db: SQLiteDatabase): Promise<void> {
  const categories = await db.getAllAsync<{ id: string; title: string; blueprint_json: string | null; blueprint_version: string | null; mock_exam_defaults_json: string | null }>(
    'SELECT id,title,blueprint_json,blueprint_version,mock_exam_defaults_json FROM categories ORDER BY title',
  );
  for (const category of categories) {
    const pool = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) AS count FROM questions WHERE category_id=? AND purpose='exam-practice' AND mock_eligible=1", category.id,
    );
    const available = Number(pool?.count ?? 0);
    if (available < 1) continue;
    const existing = await db.getFirstAsync<{ id: string; user_modified: number }>(
      'SELECT id,user_modified FROM mock_exam_profiles WHERE category_id=? AND is_default=1 LIMIT 1', category.id,
    );
    let blueprint: any = null;
    let defaults: any = null;
    try { blueprint = category.blueprint_json ? JSON.parse(category.blueprint_json) : null; } catch { blueprint = null; }
    try { defaults = category.mock_exam_defaults_json ? JSON.parse(category.mock_exam_defaults_json) : null; } catch { defaults = null; }
    const requested = Number(defaults?.questionCount ?? blueprint?.examItems ?? 0);
    const questionCount = Math.max(1, Math.min(available, Number.isInteger(requested) && requested > 0 ? requested : Math.min(30, available)));
    const duration = Number(defaults?.durationMinutes ?? blueprint?.durationMinutes ?? 45);
    const durationMinutes = Math.max(1, Math.min(600, Number.isInteger(duration) && duration > 0 ? duration : 45));
    const topicRows = await db.getAllAsync<{ weight_percent: number }>('SELECT weight_percent FROM topics WHERE category_id=?', category.id);
    const weightTotal = topicRows.filter(row => Number(row.weight_percent) > 0).reduce((sum, row) => sum + Number(row.weight_percent), 0);
    const selectionStrategy = defaults?.selectionStrategy === 'domain-weighted' && Math.abs(weightTotal - 100) < 0.01 ? 'domain-weighted' : 'balanced';
    const name = blueprint ? 'Full exam simulation' : 'Standard mock exam';
    const description = String(defaults?.description ?? (blueprint ? "Default profile from this category's certification blueprint. You can edit it in settings." : 'Default practice profile for this collection. Customize the question count and duration.'));
    if (existing && Number(existing.user_modified) === 1) continue;
    const id = existing?.id ?? `mock-${category.id}-default`;
    await db.runAsync(
      `INSERT INTO mock_exam_profiles(id,category_id,name,description,question_count,duration_minutes,selection_strategy,sort_order,is_default,user_modified,blueprint_version,updated_at)
       VALUES(?,?,?,?,?,?,?,?,1,0,?,?)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name,description=excluded.description,question_count=excluded.question_count,duration_minutes=excluded.duration_minutes,selection_strategy=excluded.selection_strategy,blueprint_version=excluded.blueprint_version,updated_at=excluded.updated_at
       WHERE mock_exam_profiles.user_modified=0`,
      id, category.id, name, description, questionCount, durationMinutes, selectionStrategy, 0, category.blueprint_version, new Date().toISOString(),
    );
  }
}
