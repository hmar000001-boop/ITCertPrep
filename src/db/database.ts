import type { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_SCHEMA, SCHEMA_VERSION } from './schema';
import { importContent } from './content';
import { ensureDefaultMockExamProfiles } from '../features/quiz/mockExamProfiles';

async function migrateToV3(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(`CREATE TEMP TABLE question_progress_backup AS SELECT question_id, attempts, correct_answers, bookmarked, last_answered_at FROM question_progress`);
    await db.execAsync('DROP TABLE question_progress');
    await db.execAsync('DROP TABLE questions');
    await db.execAsync(`
      CREATE TABLE questions (id TEXT PRIMARY KEY NOT NULL, category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE, topic_id TEXT NOT NULL, section_id TEXT NOT NULL, type TEXT NOT NULL CHECK(type IN ('true-false','single-choice','multiple-response')), prompt TEXT NOT NULL, options_json TEXT NOT NULL, correct_answer_json TEXT NOT NULL, explanation TEXT NOT NULL, difficulty TEXT NOT NULL, FOREIGN KEY(topic_id) REFERENCES topics(id) ON DELETE CASCADE, FOREIGN KEY(topic_id, section_id) REFERENCES sections(topic_id, id) ON DELETE CASCADE);
      CREATE INDEX idx_questions_category ON questions(category_id);
      CREATE INDEX idx_questions_topic ON questions(topic_id);
      CREATE INDEX idx_questions_section ON questions(section_id);
      CREATE INDEX idx_questions_topic_section ON questions(topic_id, section_id);
      CREATE TABLE question_progress (question_id TEXT PRIMARY KEY NOT NULL REFERENCES questions(id) ON DELETE CASCADE, attempts INTEGER NOT NULL DEFAULT 0, correct_answers INTEGER NOT NULL DEFAULT 0, bookmarked INTEGER NOT NULL DEFAULT 0, last_answered_at TEXT);
      CREATE INDEX idx_bookmarks ON question_progress(bookmarked);
      INSERT INTO question_progress(question_id, attempts, correct_answers, bookmarked, last_answered_at) SELECT question_id, attempts, correct_answers, bookmarked, last_answered_at FROM question_progress_backup;
      DROP TABLE question_progress_backup;
    `);
  });
  await db.execAsync('PRAGMA user_version = 3');
}

async function migrateToV4(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    const alterStatements = [
      'ALTER TABLE categories ADD COLUMN blueprint_id TEXT',
      'ALTER TABLE categories ADD COLUMN blueprint_version TEXT',
      'ALTER TABLE categories ADD COLUMN effective_from TEXT',
      'ALTER TABLE categories ADD COLUMN blueprint_json TEXT',
      "ALTER TABLE topics ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0",
      "ALTER TABLE topics ADD COLUMN weight_percent REAL NOT NULL DEFAULT 0",
      "ALTER TABLE topics ADD COLUMN description TEXT NOT NULL DEFAULT ''",
      "ALTER TABLE sections ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0",
      "ALTER TABLE sections ADD COLUMN description TEXT NOT NULL DEFAULT ''",
      'ALTER TABLE sections ADD COLUMN lesson_json TEXT',
      "ALTER TABLE sections ADD COLUMN source_refs_json TEXT NOT NULL DEFAULT '[]'",
      "ALTER TABLE questions ADD COLUMN purpose TEXT NOT NULL DEFAULT 'exam-practice'",
      'ALTER TABLE questions ADD COLUMN select_count INTEGER NOT NULL DEFAULT 1',
      "ALTER TABLE questions ADD COLUMN option_rationales_json TEXT NOT NULL DEFAULT '{}'",
      "ALTER TABLE questions ADD COLUMN source_refs_json TEXT NOT NULL DEFAULT '[]'",
      "ALTER TABLE quiz_sessions ADD COLUMN mode TEXT NOT NULL DEFAULT 'practice'",
      'ALTER TABLE quiz_sessions ADD COLUMN blueprint_version TEXT',
      'ALTER TABLE quiz_session_answers ADD COLUMN question_snapshot_json TEXT',
      'ALTER TABLE quiz_session_answers ADD COLUMN display_order INTEGER NOT NULL DEFAULT 0',
    ];
    for (const statement of alterStatements) await db.execAsync(statement);

    // Preserve a best-effort snapshot for historical rows that still have their source question.
    const legacyRows = await db.getAllAsync<any>(`SELECT a.session_id,a.question_id,a.answer_json,a.is_correct,q.id,q.category_id AS categoryId,q.topic_id AS topicId,t.title AS topicTitle,q.section_id AS sectionId,q.type,q.prompt,q.options_json,q.correct_answer_json,q.explanation,q.difficulty FROM quiz_session_answers a LEFT JOIN questions q ON q.id=a.question_id LEFT JOIN topics t ON t.id=q.topic_id WHERE a.question_snapshot_json IS NULL`);
    for (const row of legacyRows) {
      if (!row.id) continue;
      try {
        const options = JSON.parse(row.options_json);
        const correctAnswer = JSON.parse(row.correct_answer_json);
        const snapshot = {
          id: row.id, categoryId: row.categoryId, topicId: row.topicId, topicTitle: row.topicTitle,
          sectionId: row.sectionId, type: row.type, prompt: row.prompt, options, correctAnswer,
          explanation: row.explanation, difficulty: row.difficulty,
          purpose: 'exam-practice', selectCount: row.type === 'multiple-response' && Array.isArray(correctAnswer) ? correctAnswer.length : 1,
          optionRationales: {}, sourceRefs: [], mockEligible: false, reviewStatus: 'not-reviewed',
        };
        await db.runAsync('UPDATE quiz_session_answers SET question_snapshot_json=? WHERE session_id=? AND question_id=?', JSON.stringify(snapshot), row.session_id, row.question_id);
      } catch {
        // Keep the legacy row; the result screen can fall back to its still-current question row.
      }
    }
    await db.execAsync('CREATE INDEX IF NOT EXISTS idx_questions_purpose ON questions(purpose)');
  });
  await db.execAsync('PRAGMA user_version = 4');
}

async function migrateToV5(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync("ALTER TABLE categories ADD COLUMN mock_exam_defaults_json TEXT");
    await db.execAsync("ALTER TABLE questions ADD COLUMN mock_eligible INTEGER NOT NULL DEFAULT 1 CHECK(mock_eligible IN (0,1))");
    await db.execAsync('ALTER TABLE quiz_sessions ADD COLUMN profile_id TEXT');
    await db.execAsync('ALTER TABLE quiz_sessions ADD COLUMN profile_name TEXT');
    await db.execAsync('ALTER TABLE quiz_sessions ADD COLUMN duration_minutes INTEGER');
    await db.execAsync('ALTER TABLE quiz_sessions ADD COLUMN started_at TEXT');
    await db.execAsync(`CREATE TABLE IF NOT EXISTS mock_exam_profiles (
      id TEXT PRIMARY KEY NOT NULL, category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', question_count INTEGER NOT NULL CHECK(question_count > 0),
      duration_minutes INTEGER NOT NULL CHECK(duration_minutes > 0),
      selection_strategy TEXT NOT NULL DEFAULT 'balanced' CHECK(selection_strategy IN ('domain-weighted','balanced')),
      sort_order INTEGER NOT NULL DEFAULT 0, is_default INTEGER NOT NULL DEFAULT 0 CHECK(is_default IN (0,1)),
      user_modified INTEGER NOT NULL DEFAULT 0 CHECK(user_modified IN (0,1)), blueprint_version TEXT, updated_at TEXT NOT NULL
    )`);
    await db.execAsync('CREATE INDEX IF NOT EXISTS idx_questions_mock_eligible ON questions(category_id, mock_eligible, purpose)');
    await db.execAsync('CREATE INDEX IF NOT EXISTS idx_mock_profiles_category ON mock_exam_profiles(category_id, sort_order, name)');
  });
  await db.execAsync('PRAGMA user_version = 5');
}

async function migrateToV6(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync("ALTER TABLE questions ADD COLUMN review_status TEXT NOT NULL DEFAULT 'not-reviewed'");
  });
  await db.execAsync('PRAGMA user_version = 6');
}

export async function initializeDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = Number(versionRow?.user_version ?? 0);
  if (version === 0) {
    await db.execAsync(CREATE_SCHEMA);
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION}`);
  } else {
    if (version === 2) {
      await migrateToV3(db);
      version = 3;
    }
    if (version === 3) {
      await migrateToV4(db);
      version = 4;
    }
    if (version === 4) {
      await migrateToV5(db);
      version = 5;
    }
    if (version === 5) {
      await migrateToV6(db);
      version = 6;
    }
    if (version !== SCHEMA_VERSION) {
      throw new Error(`Unsupported database schema version ${version}. Expected ${SCHEMA_VERSION}.`);
    }
  }
  await importContent(db);
  await ensureDefaultMockExamProfiles(db);
}
