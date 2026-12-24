import 'server-only';
import { q } from './db';
import { getSection, type Section } from './data';
import { PUZZLES, SKILL_INFO, SKILL_LIST, chaptersForGrade, levelSkill, puzzleById, type Skill } from '@/data/ct';
import { moduleItems, modulesForGrade } from '@/data/ai';
import { projectById } from '@/data/projects';
import { STRANDS, schoolYear, type Strand } from './cbse-rules';
import type { User } from './types';

export interface Result { item_id: string; tries: number; stars: number; solved_at: string | null }
export type SkillScore = { items: number; pct: number | null; firstTry: number };
export type SkillMap = Record<Skill, SkillScore>;
/** With fewer pieces of work than this we say "not enough yet" instead of giving a level. */
export const MIN_EVIDENCE = 3;

export const gradeOf = (u: User) => (u.sectionId ? getSection(u.sectionId)?.grade : undefined) ?? 3;
export const staffRole = (u: User) => u.role === 'admin' || u.role === 'school' || u.role === 'teacher';

export function resultsOf(studentId: number) {
  return new Map(q.all<Result>('SELECT item_id, tries, stars, solved_at FROM learn_results WHERE student_id = ?', studentId).map(r => [r.item_id, r]));
}

/** Skill scores from thinking puzzles (finished, or shown after three tries) and passed game levels: stars out of 3. */
function skillMap(results: Iterable<Result>, levels: Iterable<{ lesson_id: string; stars: number }>): SkillMap {
  const t = Object.fromEntries(SKILL_LIST.map(s => [s, { n: 0, stars: 0, first: 0 }])) as Record<Skill, { n: number; stars: number; first: number }>;
  for (const r of results) {
    const p = puzzleById(r.item_id);
    if (!p || (!r.solved_at && r.tries < 3)) continue;
    const x = t[p.skill]; x.n++; x.stars += r.stars; if (r.stars === 3) x.first++;
  }
  for (const l of levels) { const s = levelSkill(l.lesson_id); if (s) { t[s].n++; t[s].stars += l.stars; if (l.stars === 3) t[s].first++; } }
  return Object.fromEntries(SKILL_LIST.map(s => [s, { items: t[s].n, firstTry: t[s].first, pct: t[s].n >= MIN_EVIDENCE ? t[s].stars / (t[s].n * 3) * 100 : null }])) as SkillMap;
}
export function skillsOfStudent(studentId: number): SkillMap {
  return skillMap(resultsOf(studentId).values(), q.all('SELECT lesson_id, stars FROM lesson_progress WHERE student_id = ? AND passed_at IS NOT NULL', studentId));
}
export const skillWord = (pct: number | null) => (pct === null ? 'Not enough work yet' : pct >= 80 ? 'Strong' : pct >= 60 ? 'Growing' : 'Needs practice');

/** Minutes a student was active this school year, by strand. */
export function minutesOf(studentId: number): Record<Strand, number> {
  const rows = q.all<{ strand: Strand; s: number }>('SELECT strand, SUM(seconds) AS s FROM learning_time WHERE student_id = ? AND day >= ? GROUP BY strand', studentId, schoolYear().start);
  return Object.fromEntries(STRANDS.map(x => [x, Math.round((rows.find(r => r.strand === x)?.s ?? 0) / 60)])) as Record<Strand, number>;
}

export interface ProjectRow { student_id: number; project_id: string; team: string | null; notes: string; submitted_at: string | null; rubric: string | null; feedback: string | null; marked_at: string | null; updated_at: string }
export const projectWork = (studentId: number, projectId: string) => q.get<ProjectRow>('SELECT * FROM project_work WHERE student_id = ? AND project_id = ?', studentId, projectId);
export const projectsOf = (studentId: number) => q.all<ProjectRow>('SELECT * FROM project_work WHERE student_id = ?', studentId);
export const rubricTotal = (json: string | null) => (json ? Object.values(JSON.parse(json) as Record<string, number>).reduce((t, x) => t + x, 0) : null);
export const projectStatus = (w: ProjectRow | undefined) => (!w ? 'Not started' : w.marked_at ? 'Marked' : w.submitted_at ? 'Submitted' : 'In progress');

export interface LogRow { id: number; day: string; strand: Strand; minutes: number; topic: string; note: string | null; by_name: string | null }
export interface ObsRow { id: number; student_id: number | null; student_name: string | null; day: string; skill: string; level: number; note: string; by_name: string | null }
export const logOf = (sectionId: number) => q.all<LogRow>(`SELECT l.id, l.day, l.strand, l.minutes, l.topic, l.note, u.name AS by_name FROM lesson_log l LEFT JOIN users u ON u.id = l.by_user
  WHERE l.section_id = ? AND l.day >= ? ORDER BY l.day DESC, l.id DESC`, sectionId, schoolYear().start);
export const observationsOf = (sectionId: number) => q.all<ObsRow>(`SELECT o.id, o.student_id, s.name AS student_name, o.day, o.skill, o.level, o.note, u.name AS by_name
  FROM observations o LEFT JOIN users s ON s.id = o.student_id LEFT JOIN users u ON u.id = o.by_user WHERE o.section_id = ? AND o.day >= ? ORDER BY o.day DESC, o.id DESC`, sectionId, schoolYear().start);

/** Hours taught, from the teacher's lesson log. */
export function taughtMinutes(sectionId: number): Record<Strand, number> {
  const rows = q.all<{ strand: Strand; m: number }>('SELECT strand, SUM(minutes) AS m FROM lesson_log WHERE section_id = ? AND day >= ? GROUP BY strand', sectionId, schoolYear().start);
  return Object.fromEntries(STRANDS.map(x => [x, rows.find(r => r.strand === x)?.m ?? 0])) as Record<Strand, number>;
}

/** Everything the class record shows. */
export function classRecord(section: Section) {
  const students = q.all<{ id: number; name: string }>(`SELECT id, name FROM users WHERE section_id = ? AND role = 'student' AND active = 1 ORDER BY name`, section.id);
  const inSec = 'student_id IN (SELECT id FROM users WHERE section_id = ?)';
  const results = q.all<Result & { student_id: number }>(`SELECT * FROM learn_results WHERE ${inSec}`, section.id);
  const levels = q.all<{ student_id: number; lesson_id: string; stars: number }>(`SELECT student_id, lesson_id, stars FROM lesson_progress WHERE passed_at IS NOT NULL AND ${inSec}`, section.id);
  const time = q.all<{ student_id: number; strand: Strand; s: number }>(`SELECT student_id, strand, SUM(seconds) AS s FROM learning_time WHERE day >= ? AND ${inSec} GROUP BY student_id, strand`, schoolYear().start, section.id);
  const work = q.all<ProjectRow>(`SELECT * FROM project_work WHERE ${inSec}`, section.id);
  const by = <T extends { student_id: number }>(list: T[]) => { const m = new Map<number, T[]>(); for (const x of list) (m.get(x.student_id) ?? m.set(x.student_id, []).get(x.student_id)!).push(x); return m; };
  const R = by(results), L = by(levels), T = by(time), W = by(work);
  const mods = modulesForGrade(section.grade), total = PUZZLES.filter(p => p.grade === section.grade).length;
  const rows = students.map(s => {
    const mine = R.get(s.id) ?? [], done = new Set(mine.filter(r => r.solved_at).map(r => r.item_id));
    const seconds = (x: Strand) => (T.get(s.id) ?? []).find(t => t.strand === x)?.s ?? 0;
    return {
      ...s, skills: skillMap(mine, L.get(s.id) ?? []),
      puzzles: mine.filter(r => r.solved_at && puzzleById(r.item_id)?.grade === section.grade).length, puzzlesTotal: total,
      modules: mods.map(m => { const items = moduleItems(m); return { id: m.id, n: m.n, done: items.filter(i => done.has(i)).length, total: items.length }; }),
      minutes: { ct: Math.round(seconds('ct') / 60), ai: Math.round(seconds('ai') / 60), project: Math.round(seconds('project') / 60) } as Record<Strand, number>,
      projects: (W.get(s.id) ?? []).filter(w => projectById(w.project_id))
    };
  });
  const avgSkill = Object.fromEntries(SKILL_LIST.map(k => { const v = rows.map(r => r.skills[k].pct).filter((x): x is number => x !== null); return [k, v.length ? v.reduce((a, b) => a + b, 0) / v.length : null]; })) as Record<Skill, number | null>;
  const avgMinutes = Object.fromEntries(STRANDS.map(k => [k, rows.length ? rows.reduce((t, r) => t + r.minutes[k], 0) / rows.length : 0])) as Record<Strand, number>;
  return { rows, avgSkill, avgMinutes, taught: taughtMinutes(section.id) };
}
export type ClassRecord = ReturnType<typeof classRecord>;

/** A first draft for the observation journal, only from work the student really did. The teacher edits it. */
export function draftNote(name: string, skill: Skill, s: SkillScore) {
  const first = name.split(' ')[0];
  if (s.pct === null) return '';
  const what = SKILL_INFO[skill].name.toLowerCase();
  const base = `${first} has finished ${s.items} ${what} tasks, ${s.firstTry} of them with full stars.`;
  return s.pct >= 80 ? `${base} Ready for harder problems.` : s.pct >= 60 ? `${base} Gets there with a hint; ask ${first} to explain each step aloud.` : `${base} Work on one short task together and go through the hint.`;
}
export const levelFor = (pct: number | null) => (pct === null ? 2 : pct >= 90 ? 4 : pct >= 75 ? 3 : pct >= 50 ? 2 : 1);
export const chapterProgress = (grade: number, results: Map<string, Result>) =>
  chaptersForGrade(grade).map(c => ({ c, stars: c.puzzles.map(p => results.get(p.id)?.stars ?? 0), done: c.puzzles.filter(p => results.get(p.id)?.solved_at).length }));
