/** Builds a 40-minute plan, the slides and a worksheet for a lesson. Server only: it holds answers. */
import { lessonById, lessonsForGrade, parOf, type Lesson } from '@/data/lessons';
import { ADVENTURE } from '@/data/adventure';
import { BRIDGE } from '@/data/bridge';
import { CONCEPTS, conceptOf } from '@/data/steps/concepts';
import { activityById, type Activity } from '@/data/teach/activities';
import { PLANS, type PlanNotes } from '@/data/teach/plans';
import { changeOf, hash, practiceKeys, practiceQuestion, predictOf, shuffle, type Question } from './steps';

export interface Part { key: string; title: string; minutes: number }
/** The five parts of a 40-minute period. */
export const PARTS: Part[] = [
  { key: 'warm', title: 'Warm up without computers', minutes: 6 },
  { key: 'show', title: 'Show it and predict', minutes: 7 },
  { key: 'code', title: 'Students code', minutes: 17 },
  { key: 'talk', title: 'Talk about it', minutes: 5 },
  { key: 'exit', title: 'Exit question', minutes: 5 }
];
export interface Plan { lesson: Lesson; notes: PlanNotes; activity: Activity; predict: Question | null; change: string | null; idea: { name: string; icon: string; tip: string } | null; par: number; more: { id: string; title: string }[]; prev: string | null; next: string | null }

export function planFor(id: string): Plan | null {
  const lesson = lessonById(id), notes = PLANS[id]; if (!lesson || !notes) return null;
  const list = lessonsForGrade(lesson.grade), i = list.findIndex(l => l.id === id), c = conceptOf(id);
  // For students who finish early: a level of another game about the same idea.
  const near = lesson.grade <= 3 ? [] : [...(lesson.grade <= 5 ? BRIDGE : []), ...(lesson.grade >= 5 ? ADVENTURE : [])].filter(l => c && conceptOf(l.id) === c).slice(0, 3).map(l => ({ id: l.id, title: l.title }));
  return { lesson, notes, activity: activityById(notes.warm)!, predict: predictOf(id), change: changeOf(id)?.say ?? null, idea: c ? CONCEPTS[c] : null, par: parOf(lesson), more: near, prev: list[i - 1]?.id ?? null, next: list[i + 1]?.id ?? null };
}

export interface SheetItem { pub: Question['pub']; answer: string }
/** Up to six questions to do on paper. `version` gives a different set, for the student in the next seat. */
export function worksheetFor(id: string, version: number): SheetItem[] {
  const lesson = lessonById(id); if (!lesson) return [];
  // Questions about this lesson first, then about the lessons just before it. The first lessons of a class go over the class before.
  const before = [...lessonsForGrade(lesson.grade).filter(l => l.n < lesson.n).reverse(), ...(lesson.n < 5 ? lessonsForGrade(lesson.grade - 1).slice().reverse() : [])].slice(0, 5);
  const pool = [lesson, ...shuffle(before, `near${version}|${id}`)], out: SheetItem[] = [], seen = new Set<string>();
  for (const l of pool) {
    const keys = shuffle(practiceKeys(l.id), `sheet${version}|${id}`), take = l.id === id ? 4 : 2;
    let n = 0;
    for (const want of ['~tap~', '~q~', '~gap~', '~']) for (const k of keys) {
      if (n >= take || out.length >= 6) break;
      if (!k.includes(want) || (want !== '~' && n >= (want === '~gap~' ? take : Math.ceil(take / 2)))) continue;
      const q = practiceQuestion(k); if (!q) continue;
      const same = JSON.stringify([q.pub.code, 'map' in q.pub ? q.pub.map : '']); if (seen.has(same)) continue;
      seen.add(same); n++;
      out.push({ pub: q.pub, answer: Array.isArray(q.answer) ? `Row ${q.answer[0] + 1}, column ${q.answer[1] + 1}` : 'options' in q.pub ? `${'ABC DEF'[q.answer]}: ${q.pub.options[q.answer].trim().replace(/\n/g, ' / ')}` : String(q.answer) });
    }
    if (out.length >= 6) break;
  }
  return out;
}
export const sheetCode = (id: string, version: number) => `${id}-${version}-${(hash(id + version) % 900) + 100}`;
