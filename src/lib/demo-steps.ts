/** Extra steps, daily practice and Code Bridge progress for the VINC Demo School. */
import type { DatabaseSync as DB } from 'node:sqlite';
import { BRIDGE } from '../data/bridge';
import { conceptOf } from '../data/steps/concepts';
import { today } from './cbse-rules';
import { gemsOf, hash, practiceKeys } from './steps';

const addDays = (day: string, n: number) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
const DUE = [0, 2, 5, 11, 24];

export function seedSteps(db: DB, o: { grade: number; students: number[]; isA: boolean; rnd: () => number }) {
  const step = db.prepare('INSERT INTO level_steps (student_id, level_id, step, tries, first_right, solved_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const skill = db.prepare('INSERT INTO practice_skills (student_id, concept, box, due, asked, correct, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const dayStmt = db.prepare('INSERT INTO practice_days (student_id, day, items, finished_at, updated_at) VALUES (?, ?, ?, ?, ?)');
  const lesson = db.prepare('INSERT OR IGNORE INTO lesson_progress (student_id, lesson_id, code, passed_at, runs, updated_at, stars) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const now = today(), iso = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();
  o.students.forEach((id, i) => {
    const star = o.isA && i === 0;
    // Classes 4 and 5 are on the way from blocks to typing.
    if (o.grade === 4 || o.grade === 5) BRIDGE.slice(0, star ? (o.grade === 4 ? 3 : 6) : Math.floor(o.rnd() * 5)).forEach((l, k) => lesson.run(id, l.id, l.solution, iso(12 - k), 1 + Math.floor(o.rnd() * 2), iso(12 - k), o.rnd() < 0.8 ? 3 : 2));
    const passed = (db.prepare('SELECT lesson_id FROM lesson_progress WHERE student_id = ? AND passed_at IS NOT NULL').all(id) as { lesson_id: string }[]).map(r => r.lesson_id);
    const keen = star ? 0.92 : 0.25 + o.rnd() * 0.5;
    passed.forEach((l, k) => gemsOf(l).forEach(g => {
      if (o.rnd() > keen || (star && k >= passed.length - 2 && g !== 'predict')) return;
      const first = o.rnd() < (star ? 0.85 : 0.6), at = iso(Math.max(0.5, 40 - k));
      step.run(id, l, g, first || g === 'predict' ? 1 : 2 + Math.floor(o.rnd() * 3), first ? 1 : 0, at, at);
    }));
    if (passed.length < 3) return;
    [...new Set(passed.map(conceptOf))].forEach((c, k) => {
      if (!c || o.rnd() < 0.15) return;
      const low = star ? k === 2 : o.rnd() < 0.3, box = low ? 0 : 1 + Math.floor(o.rnd() * (star ? 4 : 3)), asked = 3 + Math.floor(o.rnd() * 6);
      skill.run(id, c, box, addDays(now, DUE[box] + (low ? 0 : 1)), asked, low ? Math.floor(asked / 2) : asked - Math.floor(o.rnd() * 2), iso(1));
    });
    const keys = passed.flatMap(l => practiceKeys(l).slice(0, 6));
    if (!keys.length) return;
    for (let d = 1; d <= 12; d++) {
      if (o.rnd() > (star ? 0.8 : 0.4)) continue;
      const day = addDays(now, -d), items = Array.from({ length: 5 }, (_, n) => keys[hash(`${id}${day}${n}`) % keys.length]).map(k => ({ k, c: conceptOf(k.split('~')[0]), a: o.rnd() < (star ? 0.9 : 0.7) }));
      dayStmt.run(id, day, JSON.stringify(items), iso(d), iso(d));
    }
  });
}
