/** Failed runs for the VINC Demo School, so that "Who needs help" has something real to show. */
import type { DatabaseSync as DB } from 'node:sqlite';
import { lessonsForGrade, type Lesson } from '../data/lessons';
import { checkBlocks, parseBlocks } from './blocks';
import { checkScript } from './vincscript';

/** Runs a program in the game's own engine: null when it works, otherwise what Vinc says. */
function saysNo(l: Lesson, code: string): string | null {
  try {
    if (l.check.kind === 'blocks') { const r = checkBlocks(l.check, parseBlocks(code)); return r.passed ? null : r.runs.find(x => !x.ok)?.error ?? r.missing[0] ?? 'Not yet!'; }
    if (l.check.kind === 'vinc' && l.grade === 5) { const r = checkScript({ kind: 'script', maps: l.check.maps }, code); return r.passed ? null : r.runs.find(x => !x.ok)?.error ?? r.error ?? r.missing[0] ?? 'Not yet!'; }
  } catch { return null; }
  return 'The program ran, but it did not do what the task asks.';
}
export function seedTeach(db: DB, o: { grade: number; students: number[]; done: number[]; isA: boolean; rnd: () => number }) {
  const add = db.prepare('INSERT INTO level_tries (student_id, level_id, tries, code, message, first_at, last_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const lessons = lessonsForGrade(o.grade), iso = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
  o.students.forEach((id, i) => {
    const l = lessons[o.done[i]]; if (!l || i === 0) return;
    const sure = o.isA && (i === 3 || i === 4), quiet = o.isA && i === o.students.length - 1;
    if (quiet) {
      const old = iso(24 * 9);
      for (const [t, c] of [['lesson_progress', 'updated_at'], ['level_progress', 'updated_at'], ['practice_days', 'updated_at'], ['attempts', 'submitted_at']]) db.prepare(`UPDATE ${t} SET ${c} = ? WHERE student_id = ? AND ${c} > ?`).run(old, id, old);
      db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(old, id); return;
    }
    if (!sure && o.rnd() > 0.35) return;
    const lines = l.solution.trimEnd().split('\n'), nearly = lines.slice(0, -1).join('\n');
    const code = (l.grade >= 6 ? [l.starter] : i === 4 ? [l.starter, nearly] : [nearly, l.starter]).find(c => c.trim() && saysNo(l, c)); if (!code) return;
    const h = sure ? (i === 3 ? 0.05 : 0.12) : 2 + o.rnd() * 60;
    add.run(id, l.id, 3 + Math.floor(o.rnd() * 5), code.trimEnd(), saysNo(l, code), iso(h + 0.4), iso(h));
  });
}
