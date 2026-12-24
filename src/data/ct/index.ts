/** All thinking puzzles, chapter by chapter, and the CBSE thinking skill each game level practises. */
import { CLASS3 } from './class3';
import { CLASS4 } from './class4';
import { CLASS5 } from './class5';
import { CLASS6 } from './class6';
import { CLASS7 } from './class7';
import { CLASS8 } from './class8';
import { shuffled, type Chapter, type Puzzle, type Skill } from './kit';
import { LESSONS } from '../lessons';
import { ADVENTURE } from '../adventure';
import { BRIDGE } from '../bridge';
export * from './kit';

export const CT_CHAPTERS: Chapter[] = [...CLASS3, ...CLASS4, ...CLASS5, ...CLASS6, ...CLASS7, ...CLASS8];
export const chaptersForGrade = (g: number) => CT_CHAPTERS.filter(c => c.grade === g);
export const chapterOf = (grade: number, n: number) => CT_CHAPTERS.find(c => c.grade === grade && c.n === n);
export const PUZZLES: Puzzle[] = CT_CHAPTERS.flatMap(c => c.puzzles);
const BY_ID = new Map(PUZZLES.map(p => [p.id, p]));
export const puzzleById = (id: string) => BY_ID.get(id);

/** What the student's browser gets: no answer, no explanation. Items to order come shuffled. */
export interface PublicPuzzle extends Omit<Puzzle, 'answer' | 'explain' | 'hint'> { items?: string[] }
export function publicPuzzle(p: Puzzle): PublicPuzzle {
  const { answer, explain: _e, hint: _h, ...rest } = p; void _e; void _h;
  if (p.kind !== 'order') return rest;
  const right = answer as string[];
  let items = shuffled(right, p.id);
  if (items.every((x, i) => x === right[i])) items = [...items.slice(1), items[0]];
  return { ...rest, items };
}
/** given: option index, number, or the items in the student's order. */
export function isRight(p: Puzzle, given: unknown): boolean {
  if (p.kind === 'order') return Array.isArray(given) && given.length === (p.answer as string[]).length && given.every((x, i) => x === (p.answer as string[])[i]);
  if (given === '' || given === null || given === undefined) return false;
  return Math.abs(Number(given) - (p.answer as number)) < 1e-9;
}
export const rightAnswerText = (p: Puzzle) =>
  p.kind === 'mcq' ? p.options![p.answer as number] : p.kind === 'order' ? (p.answer as string[]).join(' → ') : String(p.answer);

/* ---- the 112 game levels ---- */
const LEVEL_SKILL = new Map<string, Skill>();
const tag = (skill: Skill, ids: string[]) => ids.forEach(id => LEVEL_SKILL.set(id, skill));
const L = (g: number, ...ns: number[]) => ns.map(n => `${g}-L${n}`);
// Every level is step-by-step thinking unless its main idea is one of these.
[...LESSONS, ...ADVENTURE, ...BRIDGE].forEach(l => LEVEL_SKILL.set(l.id, 'algorithm'));
tag('pattern', [...L(4, 1, 2, 3, 4, 5, 6), ...L(6, 3, 9, 10), ...L(7, 9), ...L(8, 5, 8, 10)]);
tag('decompose', [...L(3, 6, 7, 10, 12), ...L(4, 10, 11, 12), ...L(5, 4, 10, 11, 12), ...L(6, 5, 12), ...L(7, 2, 7, 11, 12), ...L(8, 6, 11, 12)]);
tag('abstract', [...L(5, 6, 8), ...L(6, 2, 7), ...L(7, 1, 3, 4, 6, 10), ...L(8, 1, 3, 9)]);
/** Adventure: chapter 2 is loops (patterns), chapter 3 sensors (choosing what matters), chapter 4 functions (breaking down). */
tag('pattern', ADVENTURE.filter(l => l.chapter === 2).map(l => l.id));
tag('abstract', ADVENTURE.filter(l => l.chapter === 3 && !l.boss).map(l => l.id));
tag('decompose', ADVENTURE.filter(l => l.chapter === 4 || l.boss).map(l => l.id));
tag('pattern', BRIDGE.filter(l => l.n >= 4).map(l => l.id));
export const levelSkill = (id: string): Skill | undefined => LEVEL_SKILL.get(id);
export const TAGGED_LEVELS = LEVEL_SKILL;
