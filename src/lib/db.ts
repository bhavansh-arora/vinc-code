import 'server-only';
import type { DatabaseSync as DB } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword, verifyPassword } from './passwords';
import { familyCode, joinCode } from './codes';
import { ensureDemoSchool } from './demo-seed';
import { DEMO_USERNAME } from './demo';

// node:sqlite is built into Node 22.13+. Loading it through getBuiltinModule keeps the bundler away from it.
const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');

const SCHEMA = `
PRAGMA busy_timeout = 5000;
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS schools (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE COLLATE NOCASE,
  city TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('admin','school','teacher','student')),
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  school_id INTEGER REFERENCES schools(id) ON DELETE CASCADE,
  section_id INTEGER REFERENCES sections(id) ON DELETE SET NULL,
  must_change_password INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  last_login_at TEXT
);
CREATE TABLE IF NOT EXISTS sections (
  id INTEGER PRIMARY KEY,
  school_id INTEGER NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  grade INTEGER NOT NULL CHECK (grade BETWEEN 3 AND 8),
  name TEXT NOT NULL,
  teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  UNIQUE (school_id, name)
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS login_failures (
  username TEXT NOT NULL COLLATE NOCASE,
  at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS game_state (
  student_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  state TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS level_progress (
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level_id TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 3),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (student_id, level_id)
);
CREATE TABLE IF NOT EXISTS assignments (
  id INTEGER PRIMARY KEY,
  assessment_id TEXT NOT NULL,
  section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  assigned_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  due_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (assessment_id, section_id)
);
CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY,
  assignment_id INTEGER NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  submitted_at TEXT NOT NULL,
  UNIQUE (assignment_id, student_id)
);
CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY,
  topic TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  school TEXT,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  email_status TEXT NOT NULL DEFAULT 'pending',
  email_error TEXT,
  handled_at TEXT
);
CREATE TABLE IF NOT EXISTS lesson_progress (
  student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  code TEXT,
  passed_at TEXT,
  runs INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (student_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_users_school ON users(school_id);
CREATE INDEX IF NOT EXISTS idx_users_section ON users(section_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_failures_user ON login_failures(username, at);
CREATE INDEX IF NOT EXISTS idx_attempts_student ON attempts(student_id);
`;

function open(): DB {
  const file = path.resolve(process.env.DATABASE_PATH || './data/vinc.db');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  migrate(db);
  migrateV3(db);
  migrateV4(db);
  migrateV5(db);
  migrateV6(db);
  migrateV7(db);
  migrateV8(db);
  migrateV9(db);
  migrateV10(db);
  migrateV11(db);
  bootstrapAdmin(db);
  bootstrapSales(db);
  try { ensureDemoSchool(db); } catch (e) { console.error('Could not build the VINC Demo School:', e); }
  return db;
}

/**
 * Version 2: self sign-up. Adds the parent role, contact details, family codes for students,
 * joining codes for schools, parent-child links and School IDs issued by VINC.
 * Runs once on every database (new or existing) inside a transaction, keeping all data.
 */
function migrate(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 2) return;
  const cols = (t: string) => (db.prepare(`PRAGMA table_info(${t})`).all() as { name: string }[]).map(c => c.name);
  db.exec('PRAGMA foreign_keys = OFF');
  db.exec('BEGIN IMMEDIATE');
  try {
    if (!cols('users').includes('family_code')) {
      db.exec(`CREATE TABLE users_v2 (
        id INTEGER PRIMARY KEY,
        role TEXT NOT NULL CHECK (role IN ('admin','school','teacher','student','parent')),
        name TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        school_id INTEGER REFERENCES schools(id) ON DELETE CASCADE,
        section_id INTEGER REFERENCES sections(id) ON DELETE SET NULL,
        must_change_password INTEGER NOT NULL DEFAULT 0,
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        last_login_at TEXT,
        email TEXT,
        phone TEXT,
        relation TEXT,
        family_code TEXT
      )`);
      db.exec(`INSERT INTO users_v2 (id, role, name, username, password_hash, school_id, section_id, must_change_password, active, created_at, last_login_at)
               SELECT id, role, name, username, password_hash, school_id, section_id, must_change_password, active, created_at, last_login_at FROM users`);
      db.exec('DROP TABLE users');
      db.exec('ALTER TABLE users_v2 RENAME TO users');
      db.exec('CREATE INDEX IF NOT EXISTS idx_users_school ON users(school_id)');
      db.exec('CREATE INDEX IF NOT EXISTS idx_users_section ON users(section_id)');
    }
    for (const c of ['board', 'student_code', 'teacher_code']) if (!cols('schools').includes(c)) db.exec(`ALTER TABLE schools ADD COLUMN ${c} TEXT`);
    db.exec(`CREATE TABLE IF NOT EXISTS parent_links (
      parent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (parent_id, student_id)
    )`);
    db.exec(`CREATE TABLE IF NOT EXISTS school_invites (
      code TEXT PRIMARY KEY,
      note TEXT,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      school_id INTEGER REFERENCES schools(id) ON DELETE SET NULL,
      used_at TEXT
    )`);
    db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_family ON users(family_code)');
    db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_schools_scode ON schools(student_code)');
    db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_schools_tcode ON schools(teacher_code)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_links_student ON parent_links(student_id)');
    for (const sc of db.prepare('SELECT id, code FROM schools WHERE student_code IS NULL OR teacher_code IS NULL').all() as { id: number; code: string }[]) {
      db.prepare('UPDATE schools SET student_code = ?, teacher_code = ? WHERE id = ?').run(joinCode(sc.code), joinCode(sc.code), sc.id);
    }
    for (const st of db.prepare(`SELECT id FROM users WHERE role = 'student' AND family_code IS NULL`).all() as { id: number }[]) {
      db.prepare('UPDATE users SET family_code = ? WHERE id = ?').run(familyCode(), st.id);
    }
    const broken = db.prepare('PRAGMA foreign_key_check').all();
    if (broken.length) throw new Error('Migration found broken references: ' + JSON.stringify(broken.slice(0, 3)));
    db.exec('PRAGMA user_version = 2');
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  } finally {
    db.exec('PRAGMA foreign_keys = ON');
  }
}

/** Version 3: School IDs can be emailed to the school (onboarding email), with the send status kept. */
/** v4: best stars per lesson (XP is worked out from stars and the lesson type). */
function migrateV4(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 4) return;
  const cols = (db.prepare('PRAGMA table_info(lesson_progress)').all() as { name: string }[]).map(c => c.name);
  db.exec('BEGIN IMMEDIATE');
  try {
    if (!cols.includes('stars')) db.exec('ALTER TABLE lesson_progress ADD COLUMN stars INTEGER NOT NULL DEFAULT 0');
    db.exec('UPDATE lesson_progress SET stars = 2 WHERE passed_at IS NOT NULL AND stars = 0');
    db.exec('PRAGMA user_version = 4'); db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

function migrateV3(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 3) return;
  const cols = (db.prepare('PRAGMA table_info(school_invites)').all() as { name: string }[]).map(c => c.name);
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const c of ['email', 'email_status', 'email_sent_at', 'email_error']) if (!cols.includes(c)) db.exec(`ALTER TABLE school_invites ADD COLUMN ${c} TEXT`);
    db.exec('PRAGMA user_version = 3');
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

/**
 * v5: the shared sales demo. Adds the 'sales' role (a read-only login that views the demo school)
 * and marks the demo school, so sign-up codes and family codes never reach it.
 */
function migrateV5(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 5) return;
  db.exec('PRAGMA foreign_keys = OFF');
  db.exec('BEGIN IMMEDIATE');
  try {
    const sql = (db.prepare(`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'`).get() as { sql: string }).sql;
    if (!sql.includes("'sales'")) {
      const next = sql.replace(/CHECK\s*\(\s*role\s+IN\s*\(([^)]*)\)\s*\)/i, (_m, list: string) => `CHECK (role IN (${list}, 'sales'))`);
      if (next === sql) throw new Error('Could not find the role check on the users table.');
      db.exec(next.replace(/CREATE TABLE\s+("?users"?)/i, 'CREATE TABLE users_v5'));
      db.exec('INSERT INTO users_v5 SELECT * FROM users');
      db.exec('DROP TABLE users');
      db.exec('ALTER TABLE users_v5 RENAME TO users');
      db.exec('CREATE INDEX IF NOT EXISTS idx_users_school ON users(school_id)');
      db.exec('CREATE INDEX IF NOT EXISTS idx_users_section ON users(section_id)');
      db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_family ON users(family_code)');
    }
    const cols = (db.prepare('PRAGMA table_info(schools)').all() as { name: string }[]).map(c => c.name);
    if (!cols.includes('demo')) db.exec('ALTER TABLE schools ADD COLUMN demo INTEGER NOT NULL DEFAULT 0');
    const broken = db.prepare('PRAGMA foreign_key_check').all();
    if (broken.length) throw new Error('Migration found broken references: ' + JSON.stringify(broken.slice(0, 3)));
    db.exec('PRAGMA user_version = 5');
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  } finally {
    db.exec('PRAGMA foreign_keys = ON');
  }
}

/**
 * v6: the CBSE pack. Puzzle, quiz and lab results, active learning time (minutes a day, no other tracking),
 * the teacher's lesson log and observation journal, project work and student journals.
 */
function migrateV6(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 6) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS learn_results (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        item_id TEXT NOT NULL,
        tries INTEGER NOT NULL DEFAULT 0,
        stars INTEGER NOT NULL DEFAULT 0,
        solved_at TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, item_id)
      );
      CREATE TABLE IF NOT EXISTS learning_time (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        day TEXT NOT NULL,
        strand TEXT NOT NULL CHECK (strand IN ('ct','ai','project')),
        seconds INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, day, strand)
      );
      CREATE TABLE IF NOT EXISTS lesson_log (
        id INTEGER PRIMARY KEY,
        section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
        day TEXT NOT NULL,
        strand TEXT NOT NULL CHECK (strand IN ('ct','ai','project')),
        minutes INTEGER NOT NULL CHECK (minutes BETWEEN 5 AND 300),
        topic TEXT NOT NULL,
        note TEXT,
        by_user INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_log_section ON lesson_log(section_id, day);
      CREATE TABLE IF NOT EXISTS observations (
        id INTEGER PRIMARY KEY,
        section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
        student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        day TEXT NOT NULL,
        skill TEXT NOT NULL,
        level INTEGER NOT NULL CHECK (level BETWEEN 1 AND 4),
        note TEXT NOT NULL,
        by_user INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_obs_section ON observations(section_id, day);
      CREATE TABLE IF NOT EXISTS project_work (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        project_id TEXT NOT NULL,
        team TEXT,
        notes TEXT NOT NULL DEFAULT '{}',
        submitted_at TEXT,
        rubric TEXT,
        feedback TEXT,
        marked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        marked_at TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, project_id)
      );
      CREATE TABLE IF NOT EXISTS journal (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        ref TEXT NOT NULL,
        text TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, ref)
      );`);
    db.exec('PRAGMA user_version = 6');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/** Version 7: Vinc Studio. Levels, stories and games made by students, and what classmates did with them. */
function migrateV7(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 7) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS studio_items (
        id INTEGER PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        kind TEXT NOT NULL CHECK (kind IN ('level','story','game')),
        title TEXT NOT NULL DEFAULT '',
        data TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','live','returned')),
        sent_at TEXT,
        feedback TEXT,
        live_title TEXT,
        live_data TEXT,
        live_section INTEGER REFERENCES sections(id) ON DELETE SET NULL,
        live_at TEXT,
        checked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        remix_of INTEGER REFERENCES studio_items(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_studio_student ON studio_items(student_id);
      CREATE INDEX IF NOT EXISTS idx_studio_live ON studio_items(live_section, live_at);
      CREATE TABLE IF NOT EXISTS studio_plays (
        item_id INTEGER NOT NULL REFERENCES studio_items(id) ON DELETE CASCADE,
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        done INTEGER NOT NULL DEFAULT 0,
        stars INTEGER NOT NULL DEFAULT 0,
        score INTEGER NOT NULL DEFAULT 0,
        reaction TEXT CHECK (reaction IN ('fun','clever','tricky','pretty')),
        updated_at TEXT NOT NULL,
        PRIMARY KEY (item_id, student_id)
      );`);
    db.exec('PRAGMA user_version = 7');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/** Version 8: the extra steps of a level (predict, build, change), and daily practice that brings back weak ideas. */
function migrateV8(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 8) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS level_steps (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        level_id TEXT NOT NULL,
        step TEXT NOT NULL CHECK (step IN ('predict','order','change')),
        tries INTEGER NOT NULL DEFAULT 0,
        first_right INTEGER NOT NULL DEFAULT 0,
        solved_at TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, level_id, step)
      );
      CREATE TABLE IF NOT EXISTS practice_skills (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        concept TEXT NOT NULL,
        box INTEGER NOT NULL DEFAULT 0,
        due TEXT NOT NULL,
        asked INTEGER NOT NULL DEFAULT 0,
        correct INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, concept)
      );
      CREATE TABLE IF NOT EXISTS practice_days (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        day TEXT NOT NULL,
        items TEXT NOT NULL,
        finished_at TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, day)
      );`);
    db.exec('PRAGMA user_version = 8');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/** Version 9: failed runs of a level, so that a teacher sees who is stuck and on what. */
function migrateV9(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 9) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS level_tries (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        level_id TEXT NOT NULL,
        tries INTEGER NOT NULL DEFAULT 0,
        code TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL DEFAULT '',
        first_at TEXT NOT NULL,
        last_at TEXT NOT NULL,
        PRIMARY KEY (student_id, level_id)
      );`);
    db.exec('PRAGMA user_version = 9');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/** Version 10: the VINC League. Scores of one student for one week, team names, finished weeks, and schools that play against others. */
function migrateV10(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 10) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS league_scores (
        student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        week TEXT NOT NULL,
        grade INTEGER NOT NULL,
        points INTEGER NOT NULL DEFAULT 0,
        marks TEXT NOT NULL,
        finished_at TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (student_id, week)
      );
      CREATE INDEX IF NOT EXISTS idx_league_week ON league_scores(week);
      CREATE TABLE IF NOT EXISTS league_teams (
        section_id INTEGER PRIMARY KEY REFERENCES sections(id) ON DELETE CASCADE,
        first INTEGER NOT NULL,
        last INTEGER NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS league_weeks (
        section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
        week TEXT NOT NULL,
        score INTEGER NOT NULL,
        players INTEGER NOT NULL,
        size INTEGER NOT NULL,
        PRIMARY KEY (section_id, week)
      );
      CREATE TABLE IF NOT EXISTS league_schools (
        school_id INTEGER PRIMARY KEY REFERENCES schools(id) ON DELETE CASCADE,
        joined_at TEXT NOT NULL
      );`);
    db.exec('PRAGMA user_version = 10');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/** Version 11: the look of a school. The logo is a small PNG and is read only when a browser asks for it. */
function migrateV11(db: DB) {
  const version = (db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (version >= 11) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS school_brands (
        school_id INTEGER PRIMARY KEY REFERENCES schools(id) ON DELETE CASCADE,
        name TEXT,
        color TEXT,
        accent TEXT,
        logo BLOB,
        logo_at TEXT,
        updated_at TEXT NOT NULL
      );`);
    db.exec('PRAGMA user_version = 11');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/**
 * The shared sales demo login: "sales" / "Sales@27" (SALES_PASSWORD overrides it, SALES_DEMO=off removes it).
 * It is read-only and never asked to change its password, because many people use it. A server that still has the
 * first password gets the current one at its next start, and whoever is signed in with the old one is signed out.
 */
const SALES_PASSWORD = 'Sales@27';
export const FIRST_SALES_PASSWORD = 'Sales@Vinc';
function bootstrapSales(db: DB) {
  if (process.env.SALES_DEMO === 'off') {
    db.prepare(`DELETE FROM users WHERE username = ? AND role = 'sales'`).run(DEMO_USERNAME);
    return;
  }
  const row = db.prepare('SELECT id, role, password_hash FROM users WHERE username = ?').get(DEMO_USERNAME) as { id: number; role: string; password_hash: string } | undefined, password = process.env.SALES_PASSWORD || SALES_PASSWORD;
  if (row) {
    if (row.role !== 'sales') console.warn(`The username "${DEMO_USERNAME}" belongs to a ${row.role}, so the sales demo login was not created.`);
    else {
      db.prepare(`UPDATE users SET must_change_password = 0, active = 1 WHERE username = ?`).run(DEMO_USERNAME);
      if (password !== FIRST_SALES_PASSWORD && verifyPassword(FIRST_SALES_PASSWORD, row.password_hash)) {
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), row.id);
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(row.id);
      }
    }
    return;
  }
  db.prepare(`INSERT INTO users (role, name, username, password_hash, must_change_password, created_at) VALUES ('sales', 'Sales demo', ?, ?, 0, ?)`)
    .run(DEMO_USERNAME, hashPassword(password), new Date().toISOString());
}

/** Rebuild the demo school if it is out of date (called when the sales demo is used). */
export function refreshDemoSchool(force = false) {
  try { return ensureDemoSchool(getDb(), force); } catch (e) { console.error('Could not refresh the VINC Demo School:', e); return 'off'; }
}

/** On a fresh server, create the first VINC admin from ADMIN_USERNAME / ADMIN_PASSWORD. Does nothing once an admin exists. */
function bootstrapAdmin(db: DB) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || db.prepare(`SELECT 1 FROM users WHERE role = 'admin' LIMIT 1`).get()) return;
  if (password.length < 12) { console.warn('ADMIN_PASSWORD must be at least 12 characters. No admin was created.'); return; }
  const username = process.env.ADMIN_USERNAME || 'admin';
  db.prepare(`INSERT INTO users (role, name, username, password_hash, created_at) VALUES ('admin', 'VINC Admin', ?, ?, ?)`)
    .run(username, hashPassword(password), new Date().toISOString());
  console.log(`Created the first VINC admin "${username}". You can now remove ADMIN_PASSWORD from the .env file.`);
}

// Opened on first use, never at import time: `next build` loads modules in several processes
// at once, and none of them should touch (or create) the database.
const g = globalThis as unknown as { __vincDb?: DB };
function getDb(): DB {
  return g.__vincDb ?? (g.__vincDb = open());
}

export function now(): string {
  return new Date().toISOString();
}

/** Run fn inside a transaction. */
export function tx<T>(fn: () => T): T {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

type Row = Record<string, unknown>;
type Param = string | number | bigint | null;
export const q = {
  get<T = Row>(sql: string, ...params: Param[]): T | undefined {
    return getDb().prepare(sql).get(...params) as T | undefined;
  },
  all<T = Row>(sql: string, ...params: Param[]): T[] {
    return getDb().prepare(sql).all(...params) as T[];
  },
  run(sql: string, ...params: Param[]): { id: number; changes: number } {
    const r = getDb().prepare(sql).run(...params);
    return { id: Number(r.lastInsertRowid), changes: Number(r.changes) };
  }
};

export function saveLogo(schoolId: number, png: Uint8Array | null, at: string) {
  getDb().prepare('UPDATE school_brands SET logo = ?, logo_at = ? WHERE school_id = ?').run(png, png ? at : null, schoolId);
}
export function readLogo(code: string): Uint8Array | null {
  return (getDb().prepare('SELECT b.logo FROM school_brands b JOIN schools s ON s.id = b.school_id WHERE s.code = ? AND s.active = 1').get(code) as { logo: Uint8Array | null } | undefined)?.logo ?? null;
}
