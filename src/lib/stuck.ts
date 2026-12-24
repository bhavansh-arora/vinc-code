/** Who needs help in a class, and with what. Failed runs come from the games; nothing is guessed. */
import { now, q } from './db';
import { playLevel } from '@/data/play';
import { lessonsForGrade } from '@/data/lessons';
import { CONCEPTS, conceptOf } from '@/data/steps/concepts';
import { PLANS } from '@/data/teach/plans';
import { stepLang } from './steps';
import { GEM_INFO, type Gem, type StepLang } from './steps-kit';

/** From this many failed runs on a level, a student is shown as stuck. */
export const STUCK_AT = 3;
const DAYS = 14, QUIET_DAYS = 7;
const ago = (days: number) => new Date(Date.now() - days * 86400_000).toISOString();

/** Saves a failed run of a level the student has not solved yet. */
export function noteTry(studentId: number, levelId: string, code: string, message: string) {
  if (q.get('SELECT 1 AS x FROM lesson_progress WHERE student_id = ? AND lesson_id = ? AND passed_at IS NOT NULL', studentId, levelId)) return;
  const t = now();
  q.run(`INSERT INTO level_tries (student_id, level_id, tries, code, message, first_at, last_at) VALUES (?, ?, 1, ?, ?, ?, ?)
         ON CONFLICT(student_id, level_id) DO UPDATE SET tries = level_tries.tries + 1, code = excluded.code, message = excluded.message, last_at = excluded.last_at`,
    studentId, levelId, code.slice(0, 4000), message.slice(0, 200), t, t);
}

export interface Stuck {
  student: number; name: string; level: string; title: string; href: string; plan: string | null; what: string | null; tries: number; at: string; live: boolean;
  message: string; code: string; lang: StepLang; idea: string | null; say: string;
}
export interface ClassHelp { stuck: Stuck[]; together: { level: string; title: string; plan: string | null; names: string[]; say: string }[]; quiet: { id: number; name: string; last: string | null }[]; ahead: { id: number; name: string }[]; fine: number }

function levelInfo(id: string) {
  const p = playLevel(id); if (!p) return null;
  const l = p.kind === 'junior' || p.kind === 'python' ? p.lesson : p.level, c = conceptOf(id), note = PLANS[id];
  const where = p.kind === 'junior' || p.kind === 'python' ? `Class ${p.lesson.grade}, lesson ${p.lesson.n}` : p.kind === 'bridge' ? `Code Bridge ${p.level.n}` : 'Adventure';
  return { title: `${where}: ${l.title}`, idea: c ? `${CONCEPTS[c].icon} ${CONCEPTS[c].name}` : null, say: note?.say ?? (c ? CONCEPTS[c].tip.replace(/`/g, '') : l.hints[0]), plan: note ? id : null };
}

export function classHelp(sectionId: number, grade: number): ClassHelp {
  const kids = q.all<{ id: number; name: string; last_login_at: string | null }>(`SELECT id, name, last_login_at FROM users WHERE section_id = ? AND role = 'student' AND active = 1 ORDER BY name`, sectionId).map(k => ({ ...k }));
  const nameOf = new Map(kids.map(k => [k.id, k.name])), live = new Date(Date.now() - 15 * 60_000).toISOString();
  const rows = q.all<{ student_id: number; level_id: string; tries: number; code: string; message: string; last_at: string }>(`SELECT t.student_id, t.level_id, t.tries, t.code, t.message, t.last_at FROM level_tries t JOIN users u ON u.id = t.student_id
    LEFT JOIN lesson_progress p ON p.student_id = t.student_id AND p.lesson_id = t.level_id AND p.passed_at IS NOT NULL
    WHERE u.section_id = ? AND u.role = 'student' AND u.active = 1 AND p.student_id IS NULL AND t.tries >= ? AND t.last_at >= ? ORDER BY t.last_at DESC`, sectionId, STUCK_AT, ago(DAYS));
  const stuck: Stuck[] = [], seen = new Set<number>();
  for (const r of rows) {
    const i = levelInfo(r.level_id); if (!i || seen.has(r.student_id)) continue;                 // the newest one per student is where they are now
    seen.add(r.student_id);
    stuck.push({ student: r.student_id, name: nameOf.get(r.student_id) ?? '', level: r.level_id, ...i, href: `/play/${r.level_id}`, what: null, tries: r.tries, at: r.last_at, live: r.last_at >= live, message: r.message, code: r.code, lang: stepLang(r.level_id) ?? 'script' });
  }
  // Extra steps of a level that was already solved.
  for (const r of q.all<{ student_id: number; level_id: string; step: Gem; tries: number; updated_at: string }>(`SELECT s.student_id, s.level_id, s.step, s.tries, s.updated_at FROM level_steps s JOIN users u ON u.id = s.student_id
    WHERE u.section_id = ? AND u.role = 'student' AND u.active = 1 AND s.solved_at IS NULL AND s.tries >= ? AND s.updated_at >= ? ORDER BY s.updated_at DESC`, sectionId, STUCK_AT + 1, ago(DAYS))) {
    const i = levelInfo(r.level_id); if (!i || seen.has(r.student_id)) continue; seen.add(r.student_id);
    stuck.push({ student: r.student_id, name: nameOf.get(r.student_id) ?? '', level: r.level_id, ...i, href: `/play/${r.level_id}`, what: GEM_INFO[r.step].name, tries: r.tries, at: r.updated_at, live: r.updated_at >= live, message: '', code: '', lang: 'script' });
  }
  stuck.sort((a, b) => Number(b.live) - Number(a.live) || b.tries - a.tries || (a.at < b.at ? 1 : -1));
  const by = new Map<string, Stuck[]>(); stuck.filter(s => !s.what).forEach(s => by.set(s.level, [...(by.get(s.level) ?? []), s]));
  const together = [...by].filter(([, l]) => l.length >= 2).map(([level, l]) => ({ level, title: l[0].title, plan: l[0].plan, names: l.map(x => x.name), say: l[0].say })).sort((a, b) => b.names.length - a.names.length);
  // The last sign of work in any part of the site.
  const last = new Map(q.all<{ id: number; at: string | null }>(`SELECT u.id, (SELECT MAX(x) FROM (
      SELECT MAX(updated_at) AS x FROM lesson_progress WHERE student_id = u.id UNION ALL SELECT MAX(last_at) FROM level_tries WHERE student_id = u.id
      UNION ALL SELECT MAX(updated_at) FROM level_progress WHERE student_id = u.id UNION ALL SELECT MAX(updated_at) FROM practice_days WHERE student_id = u.id
      UNION ALL SELECT MAX(submitted_at) FROM attempts WHERE student_id = u.id UNION ALL SELECT u.last_login_at)) AS at
    FROM users u WHERE u.section_id = ? AND u.role = 'student' AND u.active = 1`, sectionId).map(r => [r.id, r.at]));
  const total = lessonsForGrade(grade).length, done = new Map(q.all<{ id: number; n: number }>(`SELECT p.student_id AS id, COUNT(*) AS n FROM lesson_progress p JOIN users u ON u.id = p.student_id WHERE u.section_id = ? AND p.passed_at IS NOT NULL AND p.lesson_id LIKE ? GROUP BY p.student_id`, sectionId, `${grade}-L%`).map(r => [r.id, Number(r.n)]));
  const quiet = kids.filter(k => !seen.has(k.id) && (last.get(k.id) ?? '') < ago(QUIET_DAYS)).map(k => ({ id: k.id, name: k.name, last: last.get(k.id) ?? null }));
  const calm = new Set([...seen, ...quiet.map(k => k.id)]);
  const ahead = kids.filter(k => !calm.has(k.id) && (done.get(k.id) ?? 0) >= total).map(k => ({ id: k.id, name: k.name }));
  return { stuck, together, quiet, ahead, fine: kids.length - calm.size - ahead.length };
}
/** The number of students who are stuck, for a badge. */
export function stuckCount(sectionId: number): number {
  return Number(q.get<{ n: number }>(`SELECT COUNT(DISTINCT t.student_id) AS n FROM level_tries t JOIN users u ON u.id = t.student_id LEFT JOIN lesson_progress p ON p.student_id = t.student_id AND p.lesson_id = t.level_id AND p.passed_at IS NOT NULL
    WHERE u.section_id = ? AND u.role = 'student' AND u.active = 1 AND p.student_id IS NULL AND t.tries >= ? AND t.last_at >= ?`, sectionId, STUCK_AT, ago(DAYS))?.n ?? 0);
}
/** The lesson to teach next: the first one that fewer than half of the class have finished. */
export function nextLesson(sectionId: number, grade: number): { id: string; n: number; title: string } | null {
  const kids = Number(q.get<{ n: number }>(`SELECT COUNT(*) AS n FROM users WHERE section_id = ? AND role = 'student' AND active = 1`, sectionId)?.n ?? 0);
  const done = new Map(q.all<{ id: string; n: number }>(`SELECT p.lesson_id AS id, COUNT(*) AS n FROM lesson_progress p JOIN users u ON u.id = p.student_id WHERE u.section_id = ? AND u.active = 1 AND p.passed_at IS NOT NULL GROUP BY p.lesson_id`, sectionId).map(r => [r.id, Number(r.n)]));
  const l = lessonsForGrade(grade).find(x => (done.get(x.id) ?? 0) * 2 < Math.max(1, kids));
  return l ? { id: l.id, n: l.n, title: l.title } : null;
}
