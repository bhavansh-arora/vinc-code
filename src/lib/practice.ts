/**
 * Daily practice: five short questions from levels the student has finished.
 * Each idea (loops, turns, lists…) sits in a box. A right answer moves it up, so it comes back later; a wrong answer
 * moves it back to the start, so it comes back tomorrow. This is spaced practice with the Leitner boxes.
 */
import { now, q, tx } from './db';
import { today } from './cbse-rules';
import { CONCEPTS, conceptOf, type Concept } from '@/data/steps/concepts';
import { hash, isRightAnswer, practiceKeys, practiceQuestion, shuffle, stepLang } from './steps';

export const PER_DAY = 5;
const MAX_EXTRA = 3;
/** Days until an idea comes back, by box. */
export const GAPS = [1, 3, 7, 14, 30];
/** How many levels must be finished before practice opens. */
export const OPENS_AT = 3;

export interface DayItem { k: string; c: Concept; /** null: not answered yet */ a: boolean | null; /** asked again after a wrong answer */ again?: boolean }
interface SkillRow { concept: Concept; box: number; due: string; asked: number; correct: number }
interface DayRow { items: string; finished_at: string | null }

const addDays = (day: string, n: number) => new Date(Date.parse(day + 'T00:00:00Z') + n * 86400_000).toISOString().slice(0, 10);
const skillsOf = (studentId: number) => q.all<SkillRow>('SELECT concept, box, due, asked, correct FROM practice_skills WHERE student_id = ?', studentId).filter(r => CONCEPTS[r.concept]);
const readItems = (s: string): DayItem[] => { try { return JSON.parse(s); } catch { return []; } };

/** Finished levels that can give practice questions, by idea. */
function pools(studentId: number) {
  const out = new Map<Concept, { id: string; stars: number }[]>();
  for (const r of q.all<{ lesson_id: string; stars: number }>('SELECT lesson_id, stars FROM lesson_progress WHERE student_id = ? AND passed_at IS NOT NULL', studentId)) {
    const c = conceptOf(r.lesson_id); if (!c || !stepLang(r.lesson_id) || !practiceKeys(r.lesson_id).length) continue;
    out.set(c, [...(out.get(c) ?? []), { id: r.lesson_id, stars: r.stars }]);
  }
  return out;
}

function pickKey(levels: { id: string; stars: number }[], seed: string, used: Set<string>, wantGap: boolean): string | null {
  // Levels with fewer stars come first more often.
  const order = levels.map(l => [hash(seed + l.id) % 100 - (3 - l.stars) * 25, l.id] as [number, string]).sort((a, b) => a[0] - b[0]);
  let spare: string | null = null;
  for (const [, id] of order) {
    const keys = shuffle(practiceKeys(id), seed + 'k');
    const fresh = keys.filter(k => !used.has(k)), best = fresh.find(k => k.includes('~gap~') === wantGap) ?? fresh[0];
    if (best) return best;
    spare ??= keys[0];
  }
  return spare;
}

/** Chooses today's questions: ideas that are due (weakest first), then ideas never practised, then the rest. */
function makeDay(studentId: number, day: string): DayItem[] {
  const pool = pools(studentId); if (!pool.size) return [];
  const state = new Map(skillsOf(studentId).map(s => [s.concept, s]));
  const recent = new Set(q.all<{ items: string }>('SELECT items FROM practice_days WHERE student_id = ? AND day >= ?', studentId, addDays(day, -21)).flatMap(r => readItems(r.items).map(i => i.k)));
  const low = (c: Concept) => { const l = pool.get(c)!; return l.reduce((t, x) => t + x.stars, 0) / l.length; };
  const rank = (c: Concept): number => {
    const s = state.get(c);
    if (s && s.due <= day) return s.box * 10;                    // due: weakest box first
    if (!s) return 25 + low(c) * 3;                               // never practised: fewest stars first
    return 100 + s.box * 10 + Math.min(9, (Date.parse(s.due) - Date.parse(day)) / 86400_000 / 4);
  };
  const seed = `${studentId}|${day}`, order = [...pool.keys()].map(c => [rank(c) + (hash(seed + c) % 100) / 100, c] as [number, Concept]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const items: DayItem[] = [], used = new Set(recent);
  for (let i = 0; items.length < PER_DAY && i < PER_DAY * 4; i++) {
    // Weak ideas may be asked twice; an idea is not asked more often than that unless there is nothing else.
    const c = order[i % order.length], k = pickKey(pool.get(c)!, seed + i, used, i % 2 === 1);
    if (k && !items.some(x => x.k === k)) { items.push({ k, c, a: null }); used.add(k); }
  }
  return items;
}

export interface PracticeDay { day: string; items: DayItem[]; finished: boolean; ready: boolean; levelsToGo: number }
/** Today's practice. It is made once and then kept, so a page reload does not change the questions. */
export function practiceToday(studentId: number, save: boolean): PracticeDay {
  const day = today(), row = q.get<DayRow>('SELECT items, finished_at FROM practice_days WHERE student_id = ? AND day = ?', studentId, day);
  // After an update a question may no longer exist: then make today's practice again.
  if (row && !row.finished_at && readItems(row.items).some(i => !practiceQuestion(i.k))) { if (save) q.run('DELETE FROM practice_days WHERE student_id = ? AND day = ?', studentId, day); }
  else if (row) return { day, items: readItems(row.items), finished: !!row.finished_at, ready: true, levelsToGo: 0 };
  const passed = [...pools(studentId).values()].reduce((t, l) => t + l.length, 0);
  if (passed < OPENS_AT) return { day, items: [], finished: false, ready: false, levelsToGo: OPENS_AT - passed };
  const items = makeDay(studentId, day);
  if (save && items.length) q.run('INSERT INTO practice_days (student_id, day, items, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(student_id, day) DO NOTHING', studentId, day, JSON.stringify(items), now());
  return { day, items, finished: false, ready: items.length > 0, levelsToGo: 0 };
}

/** A wrong prediction or many tries in a level: bring this idea back soon. */
export function noteMiss(studentId: number, concept: Concept) {
  const t = now(), day = today();
  q.run(`INSERT INTO practice_skills (student_id, concept, box, due, asked, correct, updated_at) VALUES (?, ?, 0, ?, 0, 0, ?)
         ON CONFLICT(student_id, concept) DO UPDATE SET box = MAX(0, practice_skills.box - 1), due = excluded.due, updated_at = excluded.updated_at`, studentId, concept, day, t);
}

export interface PracticeReply { right: boolean; answer: number | [number, number]; why: string; concept: Concept; items: DayItem[]; finished: boolean; justFinished: boolean }
/** Checks one answer. With save = false (the sales demo) nothing is written. */
export function answerPractice(studentId: number, index: number, key: string, given: unknown, save: boolean): PracticeReply | null {
  const question = practiceQuestion(key); if (!question) return null;
  const right = isRightAnswer(question, given), reply = { right, answer: question.answer, why: question.why, concept: question.concept };
  if (!save) {
    const day = practiceToday(studentId, false);
    if (!day.items.some(i => i.k === key)) return null;
    return { ...reply, items: day.items, finished: false, justFinished: false };
  }
  return tx(() => {
    const day = today(), row = q.get<DayRow>('SELECT items, finished_at FROM practice_days WHERE student_id = ? AND day = ?', studentId, day); if (!row) return null;
    const items = readItems(row.items), item = items[index]; if (!item || item.k !== key) return null;
    if (item.a !== null) return { ...reply, right: item.a, items, finished: !!row.finished_at, justFinished: false };
    item.a = right;
    const t = now(), c = item.c, old = q.get<SkillRow>('SELECT concept, box, due, asked, correct FROM practice_skills WHERE student_id = ? AND concept = ?', studentId, c);
    if (!item.again) {
      const top = GAPS.length - 1, box = right ? Math.min(top, old ? old.box + 1 : 1) : 0;
      q.run(`INSERT INTO practice_skills (student_id, concept, box, due, asked, correct, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)
             ON CONFLICT(student_id, concept) DO UPDATE SET box = excluded.box, due = excluded.due, asked = practice_skills.asked + 1, correct = practice_skills.correct + excluded.correct, updated_at = excluded.updated_at`,
        studentId, c, box, addDays(day, GAPS[box]), right ? 1 : 0, t);
      if (!right && items.filter(i => i.again).length < MAX_EXTRA) {
        // The same idea comes back at the end of today, with a different question.
        const pool = pools(studentId).get(c), k = pool && pickKey(pool, `${studentId}|${day}|again${index}`, new Set(items.map(i => i.k)), key.includes('~gap~'));
        if (k && k !== key) items.push({ k, c, a: null, again: true });
      }
    }
    const finished = items.every(i => i.a !== null);
    q.run('UPDATE practice_days SET items = ?, finished_at = ?, updated_at = ? WHERE student_id = ? AND day = ?', JSON.stringify(items), finished ? t : null, t, studentId, day);
    return { ...reply, items, finished, justFinished: finished };
  });
}

/* ---------------- what adults and students see ---------------- */
export type Strength = 'weak' | 'growing' | 'strong';
export const STRENGTH_WORD: Record<Strength, string> = { weak: 'Needs practice', growing: 'Growing', strong: 'Strong' };
export interface ConceptView { concept: Concept; name: string; icon: string; tip: string; strength: Strength; asked: number; correct: number }
const strengthOf = (s: SkillRow): Strength => (s.box === 0 ? 'weak' : s.box >= 3 ? 'strong' : 'growing');
/** Ideas this student has been asked about, weakest first. */
export function conceptViews(studentId: number): ConceptView[] {
  const order: Strength[] = ['weak', 'growing', 'strong'];
  return skillsOf(studentId).map(s => ({ concept: s.concept, name: CONCEPTS[s.concept].name, icon: CONCEPTS[s.concept].icon, tip: CONCEPTS[s.concept].tip, strength: strengthOf(s), asked: s.asked, correct: s.correct }))
    .sort((a, b) => order.indexOf(a.strength) - order.indexOf(b.strength) || a.name.localeCompare(b.name));
}
/** Which of the last seven days had finished practice, oldest first. */
export function practiceWeek(studentId: number): { day: string; done: boolean }[] {
  const day = today(), done = new Set(q.all<{ day: string }>('SELECT day FROM practice_days WHERE student_id = ? AND finished_at IS NOT NULL AND day >= ?', studentId, addDays(day, -6)).map(r => r.day));
  return Array.from({ length: 7 }, (_, i) => addDays(day, i - 6)).map(d => ({ day: d, done: done.has(d) }));
}
/** For a class: how many students find each idea hard now. */
export function sectionWeak(sectionId: number): { concept: Concept; name: string; icon: string; tip: string; students: string[] }[] {
  const rows = q.all<{ concept: Concept; name: string }>(`SELECT p.concept, u.name FROM practice_skills p JOIN users u ON u.id = p.student_id
    WHERE u.section_id = ? AND u.active = 1 AND u.role = 'student' AND p.box = 0 ORDER BY u.name`, sectionId).filter(r => CONCEPTS[r.concept]);
  const by = new Map<Concept, string[]>();
  rows.forEach(r => by.set(r.concept, [...(by.get(r.concept) ?? []), r.name]));
  return [...by].map(([concept, students]) => ({ concept, name: CONCEPTS[concept].name, icon: CONCEPTS[concept].icon, tip: CONCEPTS[concept].tip, students })).sort((a, b) => b.students.length - a.students.length);
}
