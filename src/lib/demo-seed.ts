/**
 * The VINC Demo School behind the shared sales login. Built by the server itself: on start, and again
 * whenever it is more than a week old (so "last signed in" and due dates always look current).
 * It only ever touches the school marked as the demo (schools.demo > 0) and its own people.
 */
import type { DatabaseSync as DB } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import { hashPassword } from './passwords';
import { randomCode } from './codes';
import { DEMO_PROFILES } from './demo';
import { lessonsForGrade } from '../data/lessons';
import { ADVENTURE } from '../data/adventure';
import { ASSESSMENTS, grade as gradeAttempt, type Assessment } from '../data/assessments';
import { levelsForGrade } from './levels';
import { seedCbse } from './demo-cbse';
import { seedStudio } from './demo-studio';
import { seedTeach } from './demo-teach';
import { seedSteps } from './demo-steps';
import { seedLeague } from './demo-league';
import { weekOf } from './league/rules';
import { today } from './cbse-rules';

/** Raise this when the demo data changes, so live servers rebuild it. */
export const DEMO_VERSION = 10;
const STALE_DAYS = 7;
/** Built with this version, not long ago, and in this week of the League. */
const isFresh = (s: { demo: number; created_at: string }) => s.demo === DEMO_VERSION && Date.now() - Date.parse(s.created_at) < STALE_DAYS * 86400_000 && weekOf(today(new Date(s.created_at))) === weekOf();

const user = (key: string) => DEMO_PROFILES.find(p => p.key === key)!.username;

interface SectionPlan { name: string; grade: number; teacher: 'ananya' | 'vikram'; names: string[] }
const SECTIONS: SectionPlan[] = [
  { name: '3-A', grade: 3, teacher: 'ananya', names: ['Ishaan Kapoor', 'Anvi Reddy', 'Kabir Malhotra', 'Siya Iyer', 'Rudra Patil', 'Navya Menon', 'Arnav Joshi', 'Kiara Das'] },
  { name: '4-A', grade: 4, teacher: 'ananya', names: ['Vivaan Mehta', 'Aadhya Rao', 'Reyansh Nair', 'Myra Kulkarni', 'Atharv Singh', 'Pari Bhatt', 'Ayaan Qureshi', 'Tara Pillai'] },
  { name: '5-A', grade: 5, teacher: 'ananya', names: ['Aarav Sharma', 'Diya Hegde', 'Advik Banerjee', 'Ira Chawla', 'Shaurya Gill', 'Anaya Fernandes', 'Krish Agarwal', 'Sara Thomas'] },
  { name: '6-A', grade: 6, teacher: 'ananya', names: ['Riya Verma', 'Aryan Saxena', 'Mahira Khan', 'Dev Shetty', 'Avni Mishra', 'Yuvan Krishnan', 'Zoya Ali', 'Parth Desai'] },
  { name: '7-A', grade: 7, teacher: 'ananya', names: ['Vihaan Gupta', 'Saanvi Bose', 'Arjun Prasad', 'Nitya Rajan', 'Kian D\u2019Souza', 'Aditi Kamath', 'Rohan Bhat', 'Ishita Sen'] },
  { name: '8-A', grade: 8, teacher: 'ananya', names: ['Meher Sharma', 'Aditya Murthy', 'Tanvi Joshi', 'Neel Chatterjee', 'Riddhi Shah', 'Om Pandey', 'Ananya Ghosh', 'Kabir Sethi'] },
  { name: '6-B', grade: 6, teacher: 'vikram', names: ['Aanya Kapoor', 'Hrithik Rao', 'Sneha Pillai', 'Varun Iyer', 'Lavanya Reddy', 'Samar Jain'] },
  { name: '7-B', grade: 7, teacher: 'vikram', names: ['Prisha Nair', 'Aayush Tiwari', 'Kavya Menon', 'Rehan Mirza', 'Trisha Paul', 'Yash Bansal'] }
];
/** The featured student of these classes has finished the class and holds its certificate. */
const CERTIFIED_FEATURED = new Set([4, 6, 8]);

export function ensureDemoSchool(db: DB, force = false): 'fresh' | 'built' | 'off' {
  if (process.env.SALES_DEMO === 'off') return 'off';
  const cur = db.prepare('SELECT id, demo, created_at FROM schools WHERE demo > 0').all() as { id: number; demo: number; created_at: string }[];
  const fresh = cur.length === 1 && isFresh(cur[0]);
  if (fresh && !force) return 'fresh';
  db.exec('BEGIN IMMEDIATE');
  try {
    // Someone else may have rebuilt it while this request waited for the lock.
    const again = db.prepare('SELECT id, demo, created_at FROM schools WHERE demo > 0').all() as { id: number; demo: number; created_at: string }[];
    if (!force && again.length === 1 && isFresh(again[0])) { db.exec('COMMIT'); return 'fresh'; }
    for (const s of again) {
      db.prepare('DELETE FROM users WHERE school_id = ?').run(s.id);
      db.prepare('DELETE FROM schools WHERE id = ?').run(s.id);
    }
    build(db);
    db.exec('COMMIT');
    return 'built';
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

function build(db: DB) {
  let seed = 2026;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const at = Date.now();
  const daysAgo = (d: number) => new Date(at - d * 86400_000).toISOString();
  // Demo people cannot sign in themselves: their password is random and thrown away.
  const noLogin = hashPassword(randomBytes(24).toString('base64'));
  const run = (sql: string, ...p: (string | number | null)[]) => Number(db.prepare(sql).run(...p).lastInsertRowid);
  const freeCode = (prefix: string, col: string) => {
    for (;;) { const c = `${prefix}-${randomCode(4)}`; if (!db.prepare(`SELECT 1 FROM schools WHERE ${col} = ?`).get(c)) return c; }
  };
  const familyCode = () => {
    for (;;) { const c = randomCode(6); if (!db.prepare('SELECT 1 FROM users WHERE family_code = ?').get(c)) return c; }
  };

  const schoolId = run(`INSERT INTO schools (name, code, city, board, student_code, teacher_code, active, demo, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    'VINC Demo School', 'VINC-DEMO', 'Bengaluru', 'CBSE', freeCode('DEMO', 'student_code'), freeCode('DEMO', 'teacher_code'), DEMO_VERSION, new Date(at).toISOString());
  run(`INSERT INTO school_brands (school_id, color, accent, updated_at) VALUES (?, '#3B2F8F', '#F2B31B', ?)`, schoolId, new Date(at).toISOString());
  const person = (role: string, name: string, username: string, sectionId: number | null = null, extra: { relation?: string; phone?: string; email?: string } = {}) =>
    run(`INSERT INTO users (role, name, username, password_hash, school_id, section_id, must_change_password, active, created_at, last_login_at, email, phone, relation, family_code)
         VALUES (?, ?, ?, ?, ?, ?, 0, 1, ?, ?, ?, ?, ?, ?)`,
      role, name, username, noLogin, schoolId, sectionId, daysAgo(75), daysAgo(rnd() * 5), extra.email ?? null, extra.phone ?? null, extra.relation ?? null,
      role === 'student' ? familyCode() : null);

  person('school', 'Dr. Kavita Menon', user('school'));
  const teachers = { ananya: person('teacher', 'Ananya Rao', user('teacher')), vikram: person('teacher', 'Vikram Shetty', 'vinc.demo.vikram') };

  const lessonStmt = db.prepare(`INSERT INTO lesson_progress (student_id, lesson_id, code, passed_at, runs, updated_at, stars) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const levelStmt = db.prepare(`INSERT INTO level_progress (student_id, level_id, stars, updated_at) VALUES (?, ?, ?, ?)`);
  const attemptStmt = db.prepare(`INSERT INTO attempts (assignment_id, student_id, answers, score, max_score, submitted_at) VALUES (?, ?, ?, ?, ?, ?)`);
  const starsOf = () => { const r = rnd(); return r < 0.6 ? 3 : r < 0.9 ? 2 : 1; };

  /** Answers with exactly `right` correct ones. */
  const answersFor = (a: Assessment, right: number) => {
    const order = a.questions.map((_, i) => i).sort(() => rnd() - 0.5);
    const good = new Set(order.slice(0, right));
    const answers: Record<string, string> = {};
    a.questions.forEach((qn, i) => {
      answers[qn.id] = String(good.has(i) ? qn.answer : qn.kind === 'mcq' ? (qn.answer + 1) % qn.options!.length : qn.answer + 1);
    });
    return answers;
  };

  const featured: Record<number, number> = {};
  for (const plan of SECTIONS) {
    const g = plan.grade, isA = plan.name.endsWith('-A');
    const sectionId = run(`INSERT INTO sections (school_id, grade, name, teacher_id, created_at) VALUES (?, ?, ?, ?, ?)`, schoolId, g, plan.name, teachers[plan.teacher], daysAgo(75));
    const lessons = lessonsForGrade(g).sort((a, b) => a.n - b.n);
    const levels = levelsForGrade(g);
    const done: number[] = [];

    plan.names.forEach((name, i) => {
      const star = isA && i === 0;
      const id = person('student', name, star ? user(`student-${g}`) : `vinc.demo.${plan.name.toLowerCase()}.${i + 1}`, sectionId);
      if (star) featured[g] = id;
      // Lessons for the class: the featured students are the stars of the demo.
      const n = star ? (CERTIFIED_FEATURED.has(g) ? lessons.length : lessons.length - 3)
        : i <= 2 ? lessons.length : isA && i === 4 ? done[3] : 3 + Math.floor(rnd() * (lessons.length - 3)); // two students on the same lesson, for "who needs help"
      done.push(n);
      lessons.forEach((l, k) => {
        if (k > n) return;
        const passed = k < n;
        const stars = !passed ? 0 : star ? (k === 4 ? 2 : 3) : starsOf();
        const when = daysAgo(passed ? 60 - (k / Math.max(1, n)) * 58 + rnd() : 0.4);
        lessonStmt.run(id, l.id, passed ? l.solution : l.starter, passed ? when : null, 1 + Math.floor(rnd() * 4), when, stars);
      });
      // Adventure game (Classes 5 to 8): older classes are further along.
      if (g >= 5) {
        const adv = Math.min(ADVENTURE.length, star ? (g - 4) * 7 : Math.floor(rnd() * (g - 4) * 8) + 2);
        ADVENTURE.slice(0, adv).forEach((l, k) => lessonStmt.run(id, l.id, l.solution, daysAgo(50 - k), 1 + Math.floor(rnd() * 3), daysAgo(50 - k), star ? 3 : starsOf()));
      }
      // The Workshop game.
      const cleared = star ? Math.ceil(levels.length * 0.75) : Math.floor(rnd() * levels.length * 0.8) + 2;
      const best: Record<string, number> = {};
      levels.slice(0, cleared).forEach(l => { const s = star ? 3 : starsOf(); best[l.id] = s; levelStmt.run(id, l.id, s, daysAgo(rnd() * 30)); });
      db.prepare(`INSERT INTO game_state (student_id, state, updated_at) VALUES (?, ?, ?)`).run(id,
        JSON.stringify({ best, spent: 0, owned: ['amber', 'none'], paint: 'amber', hat: 'none', parts: [], sound: true, unlockAll: false, cur: 0, speed: 0 }), daysAgo(1));
    });

    // Assessments: a checkpoint everyone took, the end-of-class test for those who finished, and a practice challenge.
    const ids = db.prepare(`SELECT id FROM users WHERE section_id = ? ORDER BY id`).all(sectionId).map(r => (r as { id: number }).id);
    seedCbse(db, { sectionId, grade: g, teacherId: teachers[plan.teacher], rnd, students: ids.map((id, i) => ({ id, name: plan.names[i], star: isA && i === 0, share: done[i] / lessons.length })) });
    seedSteps(db, { grade: g, students: ids, isA, rnd });
    seedStudio(db, { sectionId, grade: g, teacherId: teachers[plan.teacher], students: ids, rnd });
    const assign = (aid: string, createdDaysAgo: number, dueInDays: number) =>
      run(`INSERT INTO assignments (assessment_id, section_id, assigned_by, due_at, created_at) VALUES (?, ?, ?, ?, ?)`,
        aid, sectionId, teachers[plan.teacher], daysAgo(-dueInDays).slice(0, 10), daysAgo(createdDaysAgo));
    const byId = (aid: string) => ASSESSMENTS.find(a => a.id === aid)!;
    const take = (gid: number, a: Assessment, sid: number, right: number, d: number) => {
      const answers = answersFor(a, Math.max(0, Math.min(a.questions.length, right)));
      const r = gradeAttempt(a, answers);
      attemptStmt.run(gid, sid, JSON.stringify(answers), r.score, r.max, daysAgo(d));
    };
    const ca = byId(`c${g}-a`), cb = byId(`c${g}-b`), cc = byId(`c${g}-c`);
    const gA = assign(ca.id, 40, -33);
    ids.forEach((sid, i) => { if (i !== ids.length - 1) take(gA, ca, sid, i === 0 && isA ? 7 : Math.round(ca.questions.length * (0.4 + rnd() * 0.6)), 34 + rnd() * 2); });
    const gB = assign(cb.id, 10, 7);
    ids.forEach((sid, i) => {
      if (done[i] < lessons.length) return;
      // One student per A section finished the lessons but must retake the test: "nearly there".
      const right = i === 0 && isA ? 7 : i === 2 && isA && (g === 3 || g === 7) ? 4 : Math.max(5, Math.round(cb.questions.length * (0.6 + rnd() * 0.4)));
      take(gB, cb, sid, right, 1 + rnd() * 6);
    });
    const gC = assign(cc.id, 3, 10);
    ids.forEach((sid, i) => { if (i % 2 === 1) take(gC, cc, sid, Math.round(cc.questions.length * (0.5 + rnd() * 0.5)), rnd() * 2); });
    seedTeach(db, { grade: g, students: ids, done, isA, rnd });
    seedLeague(db, { schoolId, sectionId, grade: g, students: ids, isA, rnd });
  }

  // A parent with two children in the school.
  const mum = person('parent', 'Sunita Sharma', user('parent'), null, { relation: 'Mother', phone: '9800000000' });
  for (const g of [5, 8]) db.prepare('INSERT INTO parent_links (parent_id, student_id, created_at) VALUES (?, ?, ?)').run(mum, featured[g], daysAgo(60));
}
