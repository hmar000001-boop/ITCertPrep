export const SCHEMA_VERSION = 6;

export const CREATE_SCHEMA = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  content_version INTEGER NOT NULL,
  blueprint_id TEXT,
  blueprint_version TEXT,
  effective_from TEXT,
  blueprint_json TEXT,
  mock_exam_defaults_json TEXT
);
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  weight_percent REAL NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS sections (
  id TEXT NOT NULL,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  lesson_json TEXT,
  source_refs_json TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY(topic_id, id)
);
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  section_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('true-false','single-choice','multiple-response')),
  prompt TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct_answer_json TEXT NOT NULL,
  explanation TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  purpose TEXT NOT NULL DEFAULT 'exam-practice' CHECK(purpose IN ('exam-practice','knowledge-check')),
  select_count INTEGER NOT NULL DEFAULT 1,
  option_rationales_json TEXT NOT NULL DEFAULT '{}',
  source_refs_json TEXT NOT NULL DEFAULT '[]',
  mock_eligible INTEGER NOT NULL DEFAULT 1 CHECK(mock_eligible IN (0,1)),
  review_status TEXT NOT NULL DEFAULT 'not-reviewed',
  FOREIGN KEY(topic_id) REFERENCES topics(id) ON DELETE CASCADE,
  FOREIGN KEY(topic_id, section_id) REFERENCES sections(topic_id, id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS question_progress (
  question_id TEXT PRIMARY KEY NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  attempts INTEGER NOT NULL DEFAULT 0,
  correct_answers INTEGER NOT NULL DEFAULT 0,
  bookmarked INTEGER NOT NULL DEFAULT 0,
  last_answered_at TEXT
);
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  origin TEXT NOT NULL,
  total INTEGER NOT NULL,
  correct INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'practice',
  blueprint_version TEXT,
  profile_id TEXT,
  profile_name TEXT,
  duration_minutes INTEGER,
  started_at TEXT
);
CREATE TABLE IF NOT EXISTS quiz_session_answers (
  session_id TEXT NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  answer_json TEXT NOT NULL,
  is_correct INTEGER NOT NULL,
  question_snapshot_json TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(session_id, question_id)
);
CREATE TABLE IF NOT EXISTS mock_exam_profiles (
  id TEXT PRIMARY KEY NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  question_count INTEGER NOT NULL CHECK(question_count > 0),
  duration_minutes INTEGER NOT NULL CHECK(duration_minutes > 0),
  selection_strategy TEXT NOT NULL DEFAULT 'balanced' CHECK(selection_strategy IN ('domain-weighted','balanced')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_default INTEGER NOT NULL DEFAULT 0 CHECK(is_default IN (0,1)),
  user_modified INTEGER NOT NULL DEFAULT 0 CHECK(user_modified IN (0,1)),
  blueprint_version TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_topics_category ON topics(category_id);
CREATE INDEX IF NOT EXISTS idx_sections_topic ON sections(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_category ON questions(category_id);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_section ON questions(section_id);
CREATE INDEX IF NOT EXISTS idx_questions_topic_section ON questions(topic_id, section_id);
CREATE INDEX IF NOT EXISTS idx_questions_purpose ON questions(purpose);
CREATE INDEX IF NOT EXISTS idx_questions_mock_eligible ON questions(category_id, mock_eligible, purpose);
CREATE INDEX IF NOT EXISTS idx_bookmarks ON question_progress(bookmarked);
CREATE INDEX IF NOT EXISTS idx_session_answers_session ON quiz_session_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_mock_profiles_category ON mock_exam_profiles(category_id, sort_order, name);
`;
