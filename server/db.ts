import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DB_PATH = process.env.CODE_ROYALE_DB_PATH || path.join(DATA_DIR, 'code-royale.db');

let dbInstance: DatabaseSync | null = null;

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as unknown as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

function runMigrations(db: DatabaseSync) {
  ensureColumn(db, 'problems', 'problem_type', "TEXT NOT NULL DEFAULT 'function'");
  ensureColumn(db, 'problems', 'function_signature_json', 'TEXT');
  ensureColumn(db, 'problems', 'driver_code_json', 'TEXT');
  ensureColumn(db, 'problems', 'complexity_constraint', 'TEXT DEFAULT NULL');
  ensureColumn(db, 'problems', 'problem_rating', 'INTEGER NOT NULL DEFAULT 1000');
  ensureColumn(db, 'problems', 'battle_tier', "TEXT NOT NULL DEFAULT 'RECRUIT'");

  ensureColumn(db, 'test_cases', 'match_any_line', 'INTEGER NOT NULL DEFAULT 0');

  ensureColumn(db, 'submissions', 'time_complexity', 'TEXT');
  ensureColumn(db, 'submissions', 'space_complexity', 'TEXT');
  ensureColumn(db, 'submissions', 'complexity_explanation', 'TEXT');
  ensureColumn(db, 'submissions', 'hybrid_override', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'submissions', 'complexity_engine', 'TEXT');

  ensureColumn(db, 'contests', 'penalty_minutes', 'INTEGER NOT NULL DEFAULT 5');
  ensureColumn(db, 'contests', 'allow_partial_scoring', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'contests', 'is_rated', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn(db, 'contests', 'ratings_finalized', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'contests', 'allowed_languages_json', `TEXT NOT NULL DEFAULT '["javascript","python","java","cpp"]'`);

  ensureColumn(db, 'campaign_sectors', 'tier', 'INTEGER NOT NULL DEFAULT 1');
  ensureColumn(db, 'campaign_sectors', 'track', "TEXT NOT NULL DEFAULT 'FOUNDATION'");
  ensureColumn(db, 'campaign_sectors', 'agent_name', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'campaign_sectors', 'agent_rank', "TEXT NOT NULL DEFAULT 'AGENT'");
  ensureColumn(db, 'campaign_sectors', 'case_file_json', "TEXT NOT NULL DEFAULT '{}'");
  ensureColumn(db, 'campaign_sectors', 'arsenal_required_count', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'campaign_sectors', 'is_standalone', 'INTEGER NOT NULL DEFAULT 0');

  const missionsNullableMig = 'v5_campaign_missions_nullable';
  const hasMissionsMig = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(missionsNullableMig);
  if (!hasMissionsMig) {
    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        CREATE TABLE campaign_missions_v5 (
          id TEXT PRIMARY KEY,
          sector_id TEXT NOT NULL,
          problem_id TEXT,
          order_index INTEGER NOT NULL,
          mission_type TEXT NOT NULL DEFAULT 'main',
          codename TEXT NOT NULL,
          story_hook TEXT NOT NULL,
          xp_reward INTEGER NOT NULL DEFAULT 100,
          required_sectors_json TEXT NOT NULL DEFAULT '[]',
          is_boss_hidden INTEGER NOT NULL DEFAULT 0,
          planned_title TEXT,
          planned_tags_json TEXT NOT NULL DEFAULT '[]',
          planned_rating INTEGER NOT NULL DEFAULT 1200,
          UNIQUE(sector_id, codename),
          FOREIGN KEY (sector_id) REFERENCES campaign_sectors(id) ON DELETE CASCADE,
          FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE SET NULL
        );

        INSERT OR IGNORE INTO campaign_missions_v5 (
          id, sector_id, problem_id, order_index, mission_type, codename, story_hook, xp_reward
        )
        SELECT id, sector_id, problem_id, order_index, mission_type, codename, story_hook, xp_reward
        FROM campaign_missions;

        DROP TABLE campaign_missions;
        ALTER TABLE campaign_missions_v5 RENAME TO campaign_missions;
      `);
      db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
        missionsNullableMig,
        new Date().toISOString()
      );
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }

  ensureColumn(db, 'campaign_missions', 'required_sectors_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, 'campaign_missions', 'is_boss_hidden', 'INTEGER NOT NULL DEFAULT 0');
  ensureColumn(db, 'campaign_missions', 'planned_title', 'TEXT');
  ensureColumn(db, 'campaign_missions', 'planned_tags_json', "TEXT NOT NULL DEFAULT '[]'");
  ensureColumn(db, 'campaign_missions', 'planned_rating', 'INTEGER NOT NULL DEFAULT 1200');

  const migrationId = 'v2_clean_demos_nullify_ratings_leetcode_upgrade';
  const already = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (!already) {
    const userCols = db.prepare('PRAGMA table_info(users)').all() as unknown as Array<{ name: string }>;
    const hasMaxRating = userCols.some((c) => c.name === 'max_rating');
    const hasContestsParticipated = userCols.some((c) => c.name === 'contests_participated');

    db.exec('PRAGMA foreign_keys = OFF;');
    try {
      db.exec(`
        CREATE TABLE users_v2 (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL CHECK(role IN ('owner', 'admin', 'consumer')),
          avatar TEXT NOT NULL,
          rating INTEGER DEFAULT NULL,
          max_rating INTEGER DEFAULT NULL,
          contests_participated INTEGER NOT NULL DEFAULT 0,
          solved_easy INTEGER NOT NULL DEFAULT 0,
          solved_medium INTEGER NOT NULL DEFAULT 0,
          solved_hard INTEGER NOT NULL DEFAULT 0,
          country TEXT NOT NULL DEFAULT 'US',
          is_banned INTEGER NOT NULL DEFAULT 0,
          registered_at TEXT NOT NULL
        );

        INSERT INTO users_v2 (
          id, username, name, email, password_hash, role, avatar,
          rating, max_rating, contests_participated,
          solved_easy, solved_medium, solved_hard, country, is_banned, registered_at
        )
        SELECT
          id, username, name, email, password_hash, role, avatar,
          NULL, ${hasMaxRating ? 'NULL' : 'NULL'}, ${hasContestsParticipated ? '0' : '0'},
          0, 0, 0, country, is_banned, registered_at
        FROM users;

        DROP TABLE users;
        ALTER TABLE users_v2 RENAME TO users;
      `);

      // Recalculate real solved counts from actual accepted submissions
      const solvedRows = db
        .prepare(
          `SELECT DISTINCT s.user_id, s.problem_id, p.difficulty
           FROM submissions s
           JOIN problems p ON p.id = s.problem_id
           WHERE s.verdict = 'ACCEPTED'`
        )
        .all() as unknown as Array<{ user_id: string; problem_id: string; difficulty: 'Easy' | 'Medium' | 'Hard' }>;

      const incEasy = db.prepare('UPDATE users SET solved_easy = solved_easy + 1 WHERE id = ?');
      const incMed = db.prepare('UPDATE users SET solved_medium = solved_medium + 1 WHERE id = ?');
      const incHard = db.prepare('UPDATE users SET solved_hard = solved_hard + 1 WHERE id = ?');

      for (const r of solvedRows) {
        if (r.difficulty === 'Easy') incEasy.run(r.user_id);
        else if (r.difficulty === 'Medium') incMed.run(r.user_id);
        else incHard.run(r.user_id);
      }

      // Remove seeded demo contests & demo proctor/plagiarism/audit entries
      db.prepare("DELETE FROM contests WHERE id IN ('contest-108', 'contest-elite-2026', 'contest-archive-99')").run();
      db.prepare("DELETE FROM anti_cheat_events WHERE id = 'evt-1' OR contest_id IN ('contest-108', 'contest-elite-2026', 'contest-archive-99')").run();
      db.prepare("DELETE FROM plagiarism_reports WHERE id = 'plag-1' OR contest_id IN ('contest-108', 'contest-elite-2026', 'contest-archive-99')").run();
      db.prepare("DELETE FROM audit_logs WHERE id = 'log-2'").run();
      db.prepare('DELETE FROM rating_history').run();

      db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
        migrationId,
        new Date().toISOString()
      );
    } finally {
      db.exec('PRAGMA foreign_keys = ON;');
    }
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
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
      rating INTEGER DEFAULT NULL,
      max_rating INTEGER DEFAULT NULL,
      contests_participated INTEGER NOT NULL DEFAULT 0,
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
      problem_type TEXT NOT NULL DEFAULT 'function',
      function_signature_json TEXT,
      driver_code_json TEXT,
      complexity_constraint TEXT DEFAULT NULL,
      problem_rating INTEGER NOT NULL DEFAULT 1000,
      battle_tier TEXT NOT NULL DEFAULT 'RECRUIT',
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
      match_any_line INTEGER NOT NULL DEFAULT 0,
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
      penalty_minutes INTEGER NOT NULL DEFAULT 5,
      allow_partial_scoring INTEGER NOT NULL DEFAULT 0,
      is_rated INTEGER NOT NULL DEFAULT 1,
      ratings_finalized INTEGER NOT NULL DEFAULT 0,
      allowed_languages_json TEXT NOT NULL DEFAULT '["javascript","python","java","cpp"]',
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
      time_complexity TEXT,
      space_complexity TEXT,
      complexity_explanation TEXT,
      hybrid_override INTEGER NOT NULL DEFAULT 0,
      complexity_engine TEXT,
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

    CREATE TABLE IF NOT EXISTS rating_history (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      contest_id TEXT NOT NULL,
      contest_title TEXT NOT NULL,
      rank INTEGER NOT NULL,
      participants_count INTEGER NOT NULL,
      old_rating INTEGER,
      new_rating INTEGER NOT NULL,
      delta INTEGER NOT NULL,
      performance_rating INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, contest_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS problem_notes (
      user_id TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      PRIMARY KEY (user_id, problem_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS problem_lists (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS problem_list_items (
      list_id TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      added_at TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (list_id, problem_id),
      FOREIGN KEY (list_id) REFERENCES problem_lists(id) ON DELETE CASCADE,
      FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campaign_sectors (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      codename TEXT NOT NULL,
      story_brief TEXT NOT NULL,
      topics_json TEXT NOT NULL,
      prerequisites_json TEXT NOT NULL,
      is_skippable INTEGER NOT NULL DEFAULT 0,
      is_mandatory INTEGER NOT NULL DEFAULT 0,
      map_x REAL NOT NULL,
      map_y REAL NOT NULL,
      badge_title TEXT NOT NULL,
      theme_color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS campaign_missions (
      id TEXT PRIMARY KEY,
      sector_id TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      mission_type TEXT NOT NULL DEFAULT 'main',
      codename TEXT NOT NULL,
      story_hook TEXT NOT NULL,
      xp_reward INTEGER NOT NULL DEFAULT 100,
      UNIQUE(sector_id, problem_id),
      FOREIGN KEY (sector_id) REFERENCES campaign_sectors(id) ON DELETE CASCADE,
      FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_campaign_skips (
      user_id TEXT NOT NULL,
      sector_id TEXT NOT NULL,
      skipped_at TEXT NOT NULL,
      PRIMARY KEY (user_id, sector_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (sector_id) REFERENCES campaign_sectors(id) ON DELETE CASCADE
    );
  `);

  runMigrations(db);

  dbInstance = db;
  return db;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
