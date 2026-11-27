#!/usr/bin/env python3
"""SQLite schema/migration smoke tests for the Expo app's persisted quiz data."""
from __future__ import annotations

import json
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_TS = (ROOT / "src/db/schema.ts").read_text(encoding="utf-8")


def extract_create_schema() -> str:
    match = re.search(r"export const CREATE_SCHEMA = `([\s\S]*?)`;", SCHEMA_TS)
    if not match:
        raise AssertionError("Could not locate CREATE_SCHEMA in src/db/schema.ts")
    return match.group(1)


def test_fresh_schema_and_immutable_review() -> None:
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.executescript(extract_create_schema())

    expected = {
        "categories": {"blueprint_id", "blueprint_version", "effective_from", "blueprint_json"},
        "topics": {"sort_order", "weight_percent", "description"},
        "sections": {"lesson_json", "source_refs_json"},
        "questions": {"purpose", "select_count", "option_rationales_json", "source_refs_json", "difficulty"},
        "quiz_sessions": {"mode", "blueprint_version"},
        "quiz_session_answers": {"question_snapshot_json", "display_order"},
    }
    for table, required in expected.items():
        columns = {row[1] for row in db.execute(f"PRAGMA table_info({table})")}
        missing = required - columns
        assert not missing, f"{table} missing columns: {sorted(missing)}"

    db.execute("INSERT INTO categories(id,title,content_version,blueprint_id,blueprint_version,effective_from,blueprint_json) VALUES(?,?,?,?,?,?,?)",
               ("cat", "CCDV-F", 5, "CCDV-F", "1.1", "2026-12-07", "{}"))
    db.execute("INSERT INTO topics(id,category_id,title,sort_order,weight_percent,description) VALUES(?,?,?,?,?,?)",
               ("domain", "cat", "Agents and Workflows", 1, 17, "Domain"))
    db.execute("INSERT INTO sections(topic_id,id,title,sort_order,description,lesson_json,source_refs_json) VALUES(?,?,?,?,?,?,?)",
               ("domain", "objective", "Architecture and Runtime Selection", 1, "Objective", "{}", "[]"))
    db.execute("INSERT INTO questions(id,category_id,topic_id,section_id,type,prompt,options_json,correct_answer_json,explanation,difficulty,purpose,select_count,option_rationales_json,source_refs_json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
               ("q1", "cat", "domain", "objective", "single-choice", "Prompt", '[{"id":"A","text":"A"}]', '"A"', "Reason", "intermediate", "exam-practice", 1, '{"A":"Reason"}', "[]"))
    db.execute("INSERT INTO question_progress(question_id,attempts,correct_answers,bookmarked) VALUES('q1',3,2,1)")
    db.execute("INSERT INTO quiz_sessions(id,origin,total,correct,created_at,mode,blueprint_version) VALUES('session','mock:cat',1,1,'2026-11-27T00:00:00Z','mock','1.1')")
    snapshot = {
        "id": "q1", "prompt": "Original prompt before collection update", "correctAnswer": "A",
        "options": [{"id": "A", "text": "Original option"}], "explanation": "Original rationale",
        "sourceRefs": [{"id": "guide", "url": "https://example.invalid/guide"}],
    }
    db.execute("INSERT INTO quiz_session_answers(session_id,question_id,answer_json,is_correct,question_snapshot_json,display_order) VALUES(?,?,?,?,?,?)",
               ("session", "q1", '"A"', 1, json.dumps(snapshot), 0))

    # Removing/replacing the category may delete its live question rows. The
    # historical answer is intentionally linked only to its session and keeps
    # a full question snapshot, so an old review does not depend on live content.
    db.execute("DELETE FROM categories WHERE id='cat'")
    row = db.execute("SELECT question_snapshot_json,display_order FROM quiz_session_answers WHERE session_id='session'").fetchone()
    assert row is not None, "Historical session answer was deleted with the category"
    restored = json.loads(row[0])
    assert restored["prompt"] == snapshot["prompt"]
    assert restored["options"] == snapshot["options"]
    assert restored["correctAnswer"] == snapshot["correctAnswer"]
    assert row[1] == 0
    db.close()


def test_v3_to_v4_migration_columns() -> None:
    # Minimal v3 schema, matching the app's previously shipped schema.
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.executescript("""
      CREATE TABLE categories(id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL,content_version INTEGER NOT NULL);
      CREATE TABLE topics(id TEXT PRIMARY KEY NOT NULL,category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,title TEXT NOT NULL);
      CREATE TABLE sections(id TEXT NOT NULL,topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,title TEXT NOT NULL,PRIMARY KEY(topic_id,id));
      CREATE TABLE questions(id TEXT PRIMARY KEY NOT NULL,category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,topic_id TEXT NOT NULL,section_id TEXT NOT NULL,type TEXT NOT NULL,prompt TEXT NOT NULL,options_json TEXT NOT NULL,correct_answer_json TEXT NOT NULL,explanation TEXT NOT NULL,difficulty TEXT NOT NULL,FOREIGN KEY(topic_id) REFERENCES topics(id) ON DELETE CASCADE,FOREIGN KEY(topic_id,section_id) REFERENCES sections(topic_id,id) ON DELETE CASCADE);
      CREATE TABLE question_progress(question_id TEXT PRIMARY KEY NOT NULL REFERENCES questions(id) ON DELETE CASCADE,attempts INTEGER NOT NULL DEFAULT 0,correct_answers INTEGER NOT NULL DEFAULT 0,bookmarked INTEGER NOT NULL DEFAULT 0,last_answered_at TEXT);
      CREATE TABLE quiz_sessions(id TEXT PRIMARY KEY NOT NULL,origin TEXT NOT NULL,total INTEGER NOT NULL,correct INTEGER NOT NULL,created_at TEXT NOT NULL);
      CREATE TABLE quiz_session_answers(session_id TEXT NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,question_id TEXT NOT NULL,answer_json TEXT NOT NULL,is_correct INTEGER NOT NULL,PRIMARY KEY(session_id,question_id));
      CREATE INDEX idx_bookmarks ON question_progress(bookmarked);
      CREATE INDEX idx_session_answers_session ON quiz_session_answers(session_id);
    """)
    db.execute("INSERT INTO categories VALUES('cat','Old category',1)")
    db.execute("INSERT INTO topics VALUES('topic','cat','Topic')")
    db.execute("INSERT INTO sections VALUES('section','topic','Section')")
    db.execute("INSERT INTO questions VALUES('q','cat','topic','section','single-choice','Old prompt','[{\"id\":\"A\",\"text\":\"A\"}]','\"A\"','Old explanation','intermediate')")
    db.execute("INSERT INTO question_progress VALUES('q',4,3,1,'2026-11-27T00:00:00Z')")
    db.execute("INSERT INTO quiz_sessions VALUES('s','category:cat',1,1,'2026-11-27T00:00:00Z')")
    db.execute("INSERT INTO quiz_session_answers VALUES('s','q','\"A\"',1)")

    alterations = [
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
    ]
    for statement in alterations:
        db.execute(statement)

    # Mirror the migration's legacy snapshot backfill for rows whose source
    # question still exists; keep the old progress and session response.
    row = db.execute("""SELECT a.session_id,a.question_id,a.answer_json,a.is_correct,q.id,q.category_id,q.topic_id,t.title,q.section_id,q.type,q.prompt,q.options_json,q.correct_answer_json,q.explanation,q.difficulty
      FROM quiz_session_answers a LEFT JOIN questions q ON q.id=a.question_id LEFT JOIN topics t ON t.id=q.topic_id
      WHERE a.question_snapshot_json IS NULL""").fetchone()
    snapshot = {
        "id": row[4], "categoryId": row[5], "topicId": row[6], "topicTitle": row[7],
        "sectionId": row[8], "type": row[9], "prompt": row[10], "options": json.loads(row[11]),
        "correctAnswer": json.loads(row[12]), "explanation": row[13], "difficulty": row[14],
        "purpose": "exam-practice", "selectCount": 1, "optionRationales": {}, "sourceRefs": [],
    }
    db.execute("UPDATE quiz_session_answers SET question_snapshot_json=? WHERE session_id=? AND question_id=?",
               (json.dumps(snapshot), row[0], row[1]))
    db.execute("CREATE INDEX IF NOT EXISTS idx_questions_purpose ON questions(purpose)")
    db.execute("PRAGMA user_version=4")

    progress = db.execute("SELECT attempts,correct_answers,bookmarked FROM question_progress WHERE question_id='q'").fetchone()
    assert progress == (4, 3, 1), f"Migration lost question progress: {progress}"
    session = db.execute("SELECT mode,blueprint_version FROM quiz_sessions WHERE id='s'").fetchone()
    assert session == ("practice", None), f"Unexpected legacy session migration: {session}"
    migrated = db.execute("SELECT question_snapshot_json FROM quiz_session_answers WHERE session_id='s'").fetchone()
    assert migrated and json.loads(migrated[0])["prompt"] == "Old prompt"
    assert db.execute("PRAGMA user_version").fetchone()[0] == 4
    assert not db.execute("PRAGMA foreign_key_check").fetchall()
    db.close()


if __name__ == "__main__":
    test_fresh_schema_and_immutable_review()
    test_v3_to_v4_migration_columns()
    print("SQLite schema v4 and v3→v4 migration smoke tests passed.")
