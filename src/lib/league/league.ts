import 'server-only';
import { now, q, tx } from '@/lib/db';
import { today } from '@/lib/cbse-rules';
import { challenge, boardHint, boardPasses, isRight } from './challenge';
import { firstName, freshMarks, MAX_TRIES, MIN_TEAM, pointsFor, QUESTIONS, seasonOf, seasonTotal, teamName, teamScore, totalPoints, weekOf, weeksOfSeason, type Marks } from './rules';

/* ---------- one student ---------- */
export interface MyWeek { marks: Marks; points: number; finished: boolean; grade: number }
const read = (s: string): Marks => { try { const m = JSON.parse(s); return Array.isArray(m) && m.length === freshMarks().length ? m : freshMarks(); } catch { return freshMarks(); } };
export function myWeek(studentId: number, grade: number, week = weekOf()): MyWeek {
  const r = q.get<{ marks: string; points: number; finished_at: string | null; grade: number }>('SELECT marks, points, finished_at, grade FROM league_scores WHERE student_id = ? AND week = ?', studentId, week);
  return r ? { marks: read(r.marks), points: r.points, finished: !!r.finished_at, grade: r.grade } : { marks: freshMarks(), points: 0, finished: false, grade };
}
export const myPoints = (studentId: number, season: number): (number | null)[] => { const got = new Map(q.all<{ week: string; points: number }>('SELECT week, points FROM league_scores WHERE student_id = ?', studentId).map(r => [r.week, r.points])); return weeksOfSeason(season).map(w => got.get(w) ?? null); };

export interface Reply { right: boolean; done: boolean; triesLeft: number; points: number; total: number; finished: boolean; justFinished: boolean; answer?: number | [number, number]; why?: string; hint?: string }
export interface Sent { i: number; answer?: unknown; code?: string; lang?: 'blocks' | 'script' }
/** Checks one answer. `start` is what the student had before; in the demo it comes from the page and nothing is saved. */
function mark(week: string, grade: number, marks: Marks, a: Sent): Reply | null {
  const c = challenge(week, grade), m = marks[a.i]; if (!m) return null;
  const before = marks.every(x => x.done), quiz = a.i < QUESTIONS, right = quiz ? isRight(c.questions[a.i], a.answer) : boardPasses(c.boards[a.i - QUESTIONS], String(a.code ?? '').slice(0, 2000), a.lang === 'script' ? 'script' : 'blocks');
  if (!m.done) { m.t = Math.min(99, m.t + 1); if (right) { m.ok = true; m.done = true; } else if (quiz && m.t >= MAX_TRIES) m.done = true; }
  const finished = marks.every(x => x.done), qn = c.questions[a.i];
  return { right, done: m.done, triesLeft: quiz ? Math.max(0, MAX_TRIES - m.t) : 99, points: pointsFor(m, a.i), total: totalPoints(marks), finished, justFinished: finished && !before,
    ...(quiz && m.done ? { answer: qn.answer, why: qn.why } : {}), ...(!quiz && !m.done && m.t >= MAX_TRIES ? { hint: boardHint(c.boards[a.i - QUESTIONS], a.lang === 'script' ? 'script' : 'blocks') } : {}) };
}
export function answerLeague(studentId: number, grade: number, a: Sent): Reply | null {
  return tx(() => {
    const week = weekOf(), mine = myWeek(studentId, grade, week), r = mark(week, mine.grade, mine.marks, a); if (!r) return null;
    const t = now(); q.run(`INSERT INTO league_scores (student_id, week, grade, points, marks, finished_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id, week) DO UPDATE SET points = excluded.points, marks = excluded.marks, finished_at = COALESCE(league_scores.finished_at, excluded.finished_at), updated_at = excluded.updated_at`, studentId, week, mine.grade, r.total, JSON.stringify(mine.marks), r.finished ? t : null, t);
    return r;
  });
}
export const tryLeague = (grade: number, marks: unknown, a: Sent): Reply | null => { const m = freshMarks(); if (Array.isArray(marks)) m.forEach((x, i) => { const y = marks[i]; if (y && typeof y === 'object') { x.t = Math.max(0, Math.min(99, Number(y.t) || 0)); x.ok = !!y.ok; x.done = !!y.done; } }); return mark(weekOf(), grade, m, a); };

/* ---------- teams ---------- */
export interface Team { key: string; id: number | null; name: string; icon: string; cls: string; grade: number; school: string; city: string; weeks: (number | null)[]; total: number; players: number; size: number; example?: boolean }
interface Sec { id: number; name: string; grade: number; school: string; city: string | null; size: number; first: number | null; last: number | null; created_at: string }
const SECS = `SELECT s.id, s.name, s.grade, s.created_at, c.name AS school, c.city, t.first, t.last, (SELECT COUNT(*) FROM users u WHERE u.section_id = s.id AND u.role = 'student' AND u.active = 1) AS size
  FROM sections s JOIN schools c ON c.id = s.school_id LEFT JOIN league_teams t ON t.section_id = s.id WHERE c.active = 1`;
const pointsOf = (sectionId: number, week: string) => q.all<{ points: number }>("SELECT l.points FROM league_scores l JOIN users u ON u.id = l.student_id WHERE u.section_id = ? AND u.active = 1 AND l.week = ? AND l.points > 0", sectionId, week).map(r => r.points);

/** Writes down the result of every finished week once, so that a student who joins or leaves later changes nothing. */
export function closeWeeks() {
  const cur = weekOf(), open = q.all<{ id: number; week: string; size: number }>(`SELECT DISTINCT u.section_id AS id, l.week, (SELECT COUNT(*) FROM users x WHERE x.section_id = u.section_id AND x.role = 'student' AND x.active = 1) AS size
    FROM league_scores l JOIN users u ON u.id = l.student_id WHERE l.week < ? AND u.section_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM league_weeks w WHERE w.section_id = u.section_id AND w.week = l.week)`, cur);
  if (open.length) tx(() => { for (const o of open) { const p = pointsOf(o.id, o.week); q.run('INSERT INTO league_weeks (section_id, week, score, players, size) VALUES (?, ?, ?, ?, ?) ON CONFLICT(section_id, week) DO NOTHING', o.id, o.week, teamScore(p, o.size), p.length, o.size); } });
}
function build(s: Sec, season: number): Team {
  const cur = weekOf(), old = new Map(q.all<{ week: string; score: number }>('SELECT week, score FROM league_weeks WHERE section_id = ?', s.id).map(r => [r.week, r.score])), live = pointsOf(s.id, cur);
  const begun = weekOf(today(new Date(s.created_at))), weeks = weeksOfSeason(season).map(w => (w > cur ? null : w === cur ? teamScore(live, s.size) : old.get(w) ?? (w < begun ? null : 0))), [f, l] = s.first === null || s.last === null ? firstName(s.id) : [s.first, s.last], n = teamName(f, l);
  return { key: String(s.id), id: s.id, ...n, cls: /^\d/.test(s.name) ? `Class ${s.name}` : `Class ${s.grade}-${s.name}`, grade: s.grade, school: s.school, city: s.city ?? '', weeks, total: seasonTotal(weeks), players: live.length, size: s.size };
}
export const teamOf = (sectionId: number, season = seasonOf(weekOf())): Team | null => { closeWeeks(); const s = q.get<Sec>(`${SECS} AND s.id = ?`, sectionId); return s ? build(s, season) : null; };
const byTotal = (a: Team, b: Team) => b.total - a.total || a.name.localeCompare(b.name) || a.key.localeCompare(b.key);
/** All classes of one school. */
export function schoolTable(schoolId: number, season: number, me?: number): Team[] { closeWeeks(); return q.all<Sec>(`${SECS} AND s.school_id = ?`, schoolId).filter(s => s.size >= MIN_TEAM || s.id === me).map(s => build(s, season)).sort(byTotal); }

export const hasJoined = (schoolId: number) => !!q.get('SELECT 1 FROM league_schools WHERE school_id = ?', schoolId);
export const schoolsJoined = () => Number(q.get<{ n: number }>('SELECT COUNT(*) AS n FROM league_schools j JOIN schools s ON s.id = j.school_id WHERE s.demo = 0 AND s.active = 1')?.n ?? 0);
const isDemo = (schoolId: number | null) => !!schoolId && (q.get<{ demo: number }>('SELECT demo FROM schools WHERE id = ?', schoolId)?.demo ?? 0) > 0;
/** One class level across all schools that joined. The demo school has its own, with invented schools that say so. */
export function openTable(grade: number, season: number, schoolId: number | null, me?: number): Team[] {
  closeWeeks(); const demo = isDemo(schoolId);
  const real = q.all<Sec>(`${SECS} AND s.grade = ? AND c.demo ${demo ? '> 0' : '= 0'} AND s.school_id IN (SELECT school_id FROM league_schools)`, grade).filter(s => s.size >= MIN_TEAM || s.id === me).map(s => build(s, season));
  return [...real, ...(demo ? examples(grade, season) : [])].sort(byTotal);
}
const CITIES = ['Mysuru', 'Pune', 'Kochi', 'Jaipur', 'Chennai', 'Bhopal', 'Guwahati', 'Hyderabad'];
function examples(grade: number, season: number): Team[] {
  const cur = weekOf(); return CITIES.map((city, k) => {
    const lift = (k * 37 + grade * 13) % 30, weeks = weeksOfSeason(season).map((w, i) => { const v = 50 + lift + ((k * 17 + i * 29 + grade * 7) % 19) - 9; return w > cur ? null : w === cur ? Math.round(v * 0.55) : v; }), size = 28 + (k * 5) % 14;
    return { key: `x${k}`, id: null, ...teamName(k * 3 + grade, k * 7 + grade * 2), cls: `Class ${grade}-${'ABC'[k % 3]}`, grade, school: `Example School ${k + 1}`, city, weeks, total: seasonTotal(weeks), players: Math.round(size * 0.6), size, example: true };
  });
}
/** What a student may see of a long table: the top five, the own team, and its neighbours. `gap` marks left-out rows. */
export function shortTable(rows: Team[], me: number | null): { rank: number; team: Team; gap: boolean }[] {
  const at = rows.findIndex(t => t.id !== null && t.id === me), keep = rows.map((team, i) => ({ rank: rankAt(rows, i), team, i })).filter(({ i }) => i < 5 || (at >= 0 && Math.abs(i - at) <= 1));
  return keep.map((x, k) => ({ rank: x.rank, team: x.team, gap: k > 0 && x.i > keep[k - 1].i + 1 }));
}
/** Teams with the same total share a place. */
export const rankAt = (rows: Team[], i: number) => rows.findIndex(t => t.total === rows[i].total) + 1;

/** For the teacher only: who has played this week. */
export function teamPeople(sectionId: number, week = weekOf()): { id: number; name: string; points: number; done: number; finished: boolean }[] {
  return q.all<{ id: number; name: string; points: number | null; marks: string | null; finished_at: string | null }>("SELECT u.id, u.name, l.points, l.marks, l.finished_at FROM users u LEFT JOIN league_scores l ON l.student_id = u.id AND l.week = ? WHERE u.section_id = ? AND u.role = 'student' AND u.active = 1 ORDER BY u.name", week, sectionId)
    .map(r => ({ id: r.id, name: r.name, points: r.points ?? 0, done: r.marks ? read(r.marks).filter(m => m.done).length : 0, finished: !!r.finished_at }));
}
