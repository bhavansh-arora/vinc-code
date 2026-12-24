import 'server-only';
import type { DatabaseSync as DB } from 'node:sqlite';
import { MAX_TRIES, QUESTIONS, freshMarks, seasonOf, teamScore, totalPoints, weekOf, weeksOfSeason, type Marks } from './league/rules';

/** Where the featured student of each class stands this week: the parts of the challenge that are done. */
const FEATURED: Record<number, number> = { 3: 0, 4: 8, 5: 0, 6: 4, 7: 2, 8: 8 };
/** Scores of finished weeks, and this week's play, for one class of the demo school. */
export function seedLeague(db: DB, o: { schoolId: number; sectionId: number; grade: number; students: number[]; isA: boolean; rnd: () => number }) {
  const cur = weekOf(), season = seasonOf(cur), size = o.students.length;
  db.prepare('INSERT INTO league_schools (school_id, joined_at) VALUES (?, ?) ON CONFLICT(school_id) DO NOTHING').run(o.schoolId, new Date().toISOString());
  const add = db.prepare('INSERT INTO league_scores (student_id, week, grade, points, marks, finished_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const play = (id: number, week: string, parts: number, at: string): number => {
    const m: Marks = freshMarks(); for (let i = 0; i < parts; i++) { const t = o.rnd() < 0.6 ? 1 : o.rnd() < 0.7 ? 2 : MAX_TRIES; m[i] = { t, ok: i >= QUESTIONS || t < MAX_TRIES || o.rnd() < 0.5, done: true }; }
    const p = totalPoints(m); add.run(id, week, o.grade, p, JSON.stringify(m), parts === 8 ? at : null, at); return p;
  };
  const weeks = [...weeksOfSeason(season - 1), ...weeksOfSeason(season)].filter(w => w < cur);
  weeks.forEach((week, k) => {
    const end = new Date(Date.parse(week + 'T06:00:00Z') + 3 * 86400_000).toISOString(), keen = 0.5 + 0.05 * (k % 8) + (o.isA ? 0.1 : 0), got: number[] = [];
    o.students.forEach((id, i) => { if (i === 0 ? k % 8 === 2 : o.rnd() > keen) return; got.push(play(id, week, o.rnd() < 0.7 ? 8 : 3 + Math.floor(o.rnd() * 4), end)); });
    db.prepare('INSERT INTO league_weeks (section_id, week, score, players, size) VALUES (?, ?, ?, ?, ?)').run(o.sectionId, week, teamScore(got, size), got.length, size);
  });
  const now = new Date().toISOString();
  o.students.forEach((id, i) => { const parts = i === 0 && o.isA ? FEATURED[o.grade] : i === size - 1 ? 0 : [8, 8, 0, 5, 8, 3, 8][(i + o.grade) % 7]; if (parts) play(id, cur, parts, now); });
}
