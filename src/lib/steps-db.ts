/** Saves the extra steps of a level, and adds up XP from levels, steps and practice. */
import { now, q } from './db';
import { totalXp } from './xp';
import { gemXp, PRACTICE_XP, type Gem, type GemState } from './steps-kit';
import { conceptOf } from '@/data/steps/concepts';
import { noteMiss } from './practice';
import { LEAGUE_XP } from './league/rules';

interface Row { level_id: string; step: Gem; tries: number; first_right: number; solved_at: string | null }
const toState = (r: Row) => ({ solved: !!r.solved_at, first: !!r.first_right });

export function gemStates(studentId: number): Map<string, GemState> {
  const out = new Map<string, GemState>();
  for (const r of q.all<Row>('SELECT level_id, step, tries, first_right, solved_at FROM level_steps WHERE student_id = ?', studentId)) out.set(r.level_id, { ...out.get(r.level_id), [r.step]: toState(r) });
  return out;
}
export function gemState(studentId: number, levelId: string): GemState {
  return Object.fromEntries(q.all<Row>('SELECT level_id, step, tries, first_right, solved_at FROM level_steps WHERE student_id = ? AND level_id = ?', studentId, levelId).map(r => [r.step, toState(r)]));
}

/** Saves one try. Returns the XP it earned (0 when this step was already done). */
export function saveStep(studentId: number, levelId: string, step: Gem, right: boolean, helped = false): number {
  const old = q.get<Row>('SELECT level_id, step, tries, first_right, solved_at FROM level_steps WHERE student_id = ? AND level_id = ? AND step = ?', studentId, levelId, step);
  if (old?.solved_at) return 0;
  const t = now(), tries = (old?.tries ?? 0) + 1, first = right && tries === 1 && !helped;
  // A prediction counts once it is made: being surprised is part of learning.
  const solved = right || step === 'predict';
  q.run(`INSERT INTO level_steps (student_id, level_id, step, tries, first_right, solved_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(student_id, level_id, step) DO UPDATE SET tries = excluded.tries, first_right = excluded.first_right, solved_at = excluded.solved_at, updated_at = excluded.updated_at`,
    studentId, levelId, step, tries, first ? 1 : 0, solved ? t : null, t);
  const concept = conceptOf(levelId);
  if (concept && !right && (step === 'predict' || tries === 3)) noteMiss(studentId, concept);
  return solved ? gemXp(step, first) : 0;
}

/** All XP: levels and their stars, extra steps, finished practice days and finished League weeks. */
export function xpOf(studentId: number, levels?: Iterable<[string, number]>): number {
  const base = totalXp(levels ?? q.all<{ lesson_id: string; stars: number }>('SELECT lesson_id, stars FROM lesson_progress WHERE student_id = ?', studentId).map(r => [r.lesson_id, r.stars] as [string, number]));
  const gems = q.all<Row>('SELECT level_id, step, tries, first_right, solved_at FROM level_steps WHERE student_id = ? AND solved_at IS NOT NULL', studentId).reduce((t, r) => t + gemXp(r.step, !!r.first_right), 0);
  const days = q.get<{ n: number }>('SELECT COUNT(*) AS n FROM practice_days WHERE student_id = ? AND finished_at IS NOT NULL', studentId)?.n ?? 0;
  const league = q.get<{ n: number }>('SELECT COUNT(*) AS n FROM league_scores WHERE student_id = ? AND finished_at IS NOT NULL', studentId)?.n ?? 0;
  return base + gems + Number(days) * PRACTICE_XP + Number(league) * LEAGUE_XP;
}
