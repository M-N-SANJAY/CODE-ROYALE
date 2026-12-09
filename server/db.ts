import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = path.join(DATA_DIR, 'code-royale.db');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('owner', 'admin', 'consumer')),
      avatar TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 1500,
      solved_easy INTEGER NOT NULL DEFAULT 0,
      solved_medium INTEGER NOT NULL DEFAULT 0,
      solved_hard INTEGER NOT NULL DEFAULT 0,
      country TEXT NOT NULL DEFAULT 'US',
      is_banned INTEGER NOT NULL DEFAULT 0,
      registered_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS problems (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Medium', 'Hard')),
      category TEXT NOT NULL,
      tags_json TEXT NOT NULL,
      time_limit_ms INTEGER NOT NULL DEFAULT 2000,
      memory_limit_mb INTEGER NOT NULL DEFAULT 256,
      acceptance_rate REAL NOT NULL DEFAULT 0,
      likes INTEGER NOT NULL DEFAULT 0,
      dislikes INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      input_format TEXT NOT NULL DEFAULT '',
      output_format TEXT NOT NULL DEFAULT '',
      examples_json TEXT NOT NULL,
      constraints_json TEXT NOT NULL,
      hints_json TEXT NOT NULL,
      boilerplate_json TEXT NOT NULL,
      created_by TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS test_cases (
      id TEXT PRIMARY KEY,
      problem_id TEXT NOT NULL,
      input TEXT NOT NULL,
      expected_output TEXT NOT NULL,
      explanation TEXT,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contests (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      access_code TEXT NOT NULL DEFAULT '',
      is_private INTEGER NOT NULL DEFAULT 0,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      status_override TEXT,
      anti_cheat_strictness TEXT NOT NULL DEFAULT 'strict',
      allow_paste INTEGER NOT NULL DEFAULT 0,
      max_tab_switches_allowed INTEGER NOT NULL DEFAULT 3,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contest_problems (
      contest_id TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      points INTEGER NOT NULL DEFAULT 5,
      order_index INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (contest_id, problem_id),
      FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE,
      FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contest_registrations (
      contest_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      joined_at TEXT NOT NULL,
      is_disqualified INTEGER NOT NULL DEFAULT 0,
      dq_reason TEXT,
      PRIMARY KEY (contest_id, user_id),
      FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      problem_id TEXT NOT NULL,
      problem_title TEXT NOT NULL,
      contest_id TEXT,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      language TEXT NOT NULL,
      code TEXT NOT NULL,
      verdict TEXT NOT NULL,
      runtime_ms INTEGER NOT NULL,
      memory_mb REAL NOT NULL DEFAULT 0,
      passed_test_cases INTEGER NOT NULL,
      total_test_cases INTEGER NOT NULL,
      error_message TEXT,
      failed_case_index INTEGER,
      submitted_at TEXT NOT NULL,
      FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS anti_cheat_events (
      id TEXT PRIMARY KEY,
      contest_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      problem_id TEXT,
      type TEXT NOT NULL,
      severity TEXT NOT NULL,
      details TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS plagiarism_reports (
      id TEXT PRIMARY KEY,
      contest_id TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      problem_title TEXT NOT NULL,
      user1_json TEXT NOT NULL,
      user2_json TEXT NOT NULL,
      similarity_percentage REAL NOT NULL,
      shared_token_count INTEGER NOT NULL,
      detected_at TEXT NOT NULL,
      status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL,
      actor_username TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      action TEXT NOT NULL,
      target_id TEXT,
      target_type TEXT,
      details TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return db;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
