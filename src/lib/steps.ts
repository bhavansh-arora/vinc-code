/**
 * The three extra steps of a level (server side; the browser only gets the Public… types):
 *   predict: before coding, say where Vinc stops or what gets printed
 *   order:   after solving it, put the shuffled lines of a program in order, for a turned or mirrored board
 *   change:  edit a working program so it fits something new
 * It also makes the questions for daily practice, from levels the student has already finished.
 * Board questions are made and checked by the same engines that run the game, so a wrong answer key is not possible.
 */
import { LESSONS, type Check, type Lesson } from '@/data/lessons';
import { ADVENTURE } from '@/data/adventure';
import { BRIDGE } from '@/data/bridge';
import { BOARD_CHANGES, PREDICT } from '@/data/steps/boards';
import { AN_ERROR, PY_STEPS, type PyQuestion } from '@/data/steps/python';
import { conceptOf, type Concept } from '@/data/steps/concepts';
import { parseBlocks, runOnBoard, checkBlocks, type BlockRequire, type BoardRun } from './blocks';
import { checkScript, type ScriptCheck } from './vincscript';
import type { Gem, OrderStep, ChangeStep, PublicQuestion, StepLang } from './steps-kit';
export * from './steps-kit';

/* ---------------- levels ---------------- */
interface Src { id: string; lang: StepLang; grade: number; maps: string[][]; starter: string; solution: string; require?: BlockRequire | ScriptCheck['require']; check?: Check; task: string }
const SRC = new Map<string, Src>();
for (const l of LESSONS as Lesson[]) SRC.set(l.id, {
  id: l.id, lang: l.grade <= 4 ? 'blocks' : 'python', grade: l.grade, maps: 'maps' in l.check ? l.check.maps : [], starter: l.starter, solution: l.solution, task: l.task,
  ...(l.check.kind === 'blocks' ? { require: l.check.require } : { check: l.check })
});
for (const l of ADVENTURE) SRC.set(l.id, { id: l.id, lang: 'script', grade: 4 + l.chapter, maps: l.check.maps, starter: l.starter, solution: l.solution, require: l.check.require, task: l.goal });
for (const l of BRIDGE) SRC.set(l.id, { id: l.id, lang: 'script', grade: 4, maps: l.check.maps, starter: l.starter, solution: l.solution, require: l.check.require, task: l.goal });

/* ---------------- small tools ---------------- */
export function hash(s: string) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; }
/** The same seed always gives the same order. */
export function shuffle<T>(list: T[], seed: string): T[] { return list.map((x, i) => [hash(seed + '#' + i), x] as [number, T]).sort((a, b) => a[0] - b[0]).map(x => x[1]); }
const uniq = <T,>(l: T[]) => [...new Set(l)];
const codeLines = (code: string) => code.replace(/\r/g, '').split('\n').filter(l => l.trim());

const TURN_CW: Record<string, string> = { '^': '>', '>': 'v', v: '<', '<': '^' }, MIRROR: Record<string, string> = { '<': '>', '>': '<' };
/** v: 0–3 quarter turns, plus 4 for a mirror image. */
export function turnMap(map: string[], v: number): string[] {
  let m = map;
  for (let k = 0; k < v % 4; k++) m = Array.from({ length: m[0].length }, (_, c) => Array.from({ length: m.length }, (_, r) => { const ch = m[m.length - 1 - r][c]; return TURN_CW[ch] ?? ch; }).join(''));
  return v >= 4 ? m.map(r => [...r].reverse().map(ch => MIRROR[ch] ?? ch).join('')) : m;
}
/** A mirrored board needs every left turn to be a right turn. Quarter turns change nothing in the program. */
export const turnCode = (code: string, v: number) => (v < 4 ? code : code.replace(/turnLeft|turnRight|turn_left|turn_right/g, t => ({ turnLeft: 'turnRight', turnRight: 'turnLeft', turn_left: 'turn_right', turn_right: 'turn_left' } as Record<string, string>)[t]));

/** Runs a program on one board. null: this engine cannot run it (real Python only). */
export function runBoard(lang: StepLang, map: string[], code: string): BoardRun | null {
  try { return lang === 'blocks' ? runOnBoard(map, parseBlocks(code)) : checkScript({ kind: 'script', maps: [map] }, code).runs[0] ?? null; } catch { return null; }
}
const canRun = (code: string) => !/tile\(|print\(|on_key/.test(code);
export function startCell(map: string[]): [number, number] {
  for (let r = 0; r < map.length; r++) { const c = map[r].search(/[\^>v<]/); if (c >= 0) return [r, c]; }
  return [0, 0];
}
const endCell = (map: string[], run: BoardRun): [number, number] => { const t = run.trace.at(-1); return t ? [t.r, t.c] : startCell(map); };

/** Jump is new in Class 4 lesson 7, Code Bridge 6 and Adventure 2-6. Questions about earlier levels must not use it. */
const knowsJump = (id: string) => !/^(3-L|4-L[1-6]$|br-[1-5]$|adv-1-|adv-2-[1-5]$)/.test(id);
/** Lines that look almost right: the usual mistakes. */
export function wrongTwins(line: string, jump = true): string[] {
  const out: string[] = [], add = (s: string) => { if (s !== line && !out.includes(s)) out.push(s); };
  const bare = line.replace(/"[^"]*"/g, m => ' '.repeat(m.length));
  if (/turn_?[lL]eft|turn_?[rR]ight/.test(bare)) add(turnCode(line, 4));
  if (/\bnot at_spark/.test(bare)) add(line.replace('not ', ''));
  const num = bare.match(/\b(?<![\w.])(\d+)\b(?!.*\b\d+\b)/);
  if (num && +num[1] < 100 && /repeat|range|step\(|walk\(|= \d|[-+*%/<>=] \d/.test(bare)) { const at = num.index!, n = +num[1]; add(line.slice(0, at) + (n + 1) + line.slice(at + num[1].length)); if (n > 1) add(line.slice(0, at) + (n - 1) + line.slice(at + num[1].length)); }
  if (/ (>|<|>=|<=) /.test(bare)) add(line.replace(/ (>=|<=|>|<) /, (_, o) => ` ${({ '>': '<', '<': '>', '>=': '<=', '<=': '>=' } as Record<string, string>)[o]} `));
  if (/ == /.test(bare)) add(line.replace(' == ', ' != ')); else if (/ != /.test(bare)) add(line.replace(' != ', ' == '));
  if (/ \+ /.test(bare)) add(line.replace(' + ', ' - '));
  if (/\bTrue\b/.test(bare)) add(line.replace(/\bTrue\b/, 'False')); else if (/\bFalse\b/.test(bare)) add(line.replace(/\bFalse\b/, 'True'));
  if (/^\s*jump\(\)/.test(line)) add(line.replace('jump', 'step')); else if (jump && /^\s*step\(\)/.test(line)) add(line.replace('step', 'jump'));
  if (/^\s*return /.test(line)) add(line.replace(/return (.+)$/, 'print($1)'));
  if (/crate_ahead/.test(bare)) add(line.replace('crate_ahead', 'at_spark'));
  if (/\bnot in\b/.test(bare)) add(line.replace('not in', 'in'));
  return out;
}

/* ---------------- questions (predict and practice) ---------------- */
export interface Question { pub: PublicQuestion; answer: number | [number, number]; why: string }
export const TAP_ASK = 'Tap the square where Vinc will stop.';
const GAP_ASK = 'One line is missing. Which line gets Vinc to every spark?';

function tapWhy(run: BoardRun, code: string) {
  const n = run.trace.filter(t => t.a === 'step' || t.a === 'jump').length, last = run.trace.at(-1);
  if (last?.a === 'bump') return `${(run.error ?? '').replace(/^Line \d+: /, '')} The program stops there.`;
  if (!n) return run.error && /never stops/.test(run.error) ? 'Nothing inside the loop moves Vinc, so Vinc never leaves this square.'
    : [...code.matchAll(/def (\w+)/g)].some(m => code.split(m[1] + '(').length === 2) ? 'The function is written, but nothing calls it. So Vinc stays here.' : 'The question after while is not true at the start, so the loop never runs.';
  return `Vinc moves ${n === 1 ? 'one time' : `${n} times`} and stops here, because the program is finished.`;
}
function tap(id: string, lang: StepLang, map: string[], code: string): Question | null {
  const run = runBoard(lang, map, code); if (!run) return null;
  return { pub: { id, kind: 'tap', ask: TAP_ASK, lang, map, code: codeLines(code).join('\n') }, answer: endCell(map, run), why: tapWhy(run, code) };
}
function choice(id: string, [code, options, why, inputs]: PyQuestion): Question {
  const shown = shuffle(options, id + code);
  const ask = `${inputs ? `Someone types ${inputs.join(', then ')}. ` : ''}What will this program print?`;
  return { pub: { id, kind: 'choice', ask, lang: 'python', code, options: shown }, answer: shown.indexOf(options[0]), why };
}
/** Asked before the student writes any code. It uses the starter (or a small example), never the answer. */
export function predictOf(id: string): Question | null {
  const s = SRC.get(id); if (!s) return null;
  const py = PY_STEPS[id]; if (py) return choice(id, py.q[0]);
  const p = PREDICT[id];
  return tap(id, s.lang === 'blocks' ? 'blocks' : 'script', p?.map ?? s.maps[0], p?.code ?? s.starter);
}

const SPARK_WORDS = /at_spark|spark_ahead|sparks_left/;
const noSparks = (m: string[]) => m.map(r => r.replace(/\*/g, '.'));
/** Programs for "where does Vinc stop?" that are not the level's own answer on its own board. */
function tapPrograms(s: Src): { map: string[]; code: string }[] {
  const lang = s.lang === 'blocks' ? 'blocks' as const : 'script' as const, out: { map: string[]; code: string }[] = [];
  const lines = codeLines(s.solution), plain = !SPARK_WORDS.test(s.solution);
  const tries = [s.solution, ...lines.flatMap((l, i) => wrongTwins(l, knowsJump(s.id)).map(t => [...lines.slice(0, i), t, ...lines.slice(i + 1)].join('\n')))].filter(canRun);
  for (const m of s.maps) for (const code of tries) {
    const map = plain ? noSparks(m) : m, run = runBoard(lang, map, code); if (!run) continue;
    const moves = run.trace.filter(t => t.a !== 'turn').length, [r, c] = endCell(map, run), [r0, c0] = startCell(map);
    if (moves < 2 || run.trace.length > 18 || (r === r0 && c === c0) || map[r][c] === '*') continue;
    out.push({ map, code });
  }
  return out;
}
/** Hide one line. A question is only used when exactly one of the choices solves every board. */
function gapPrograms(s: Src): { map: string[]; lines: string[]; at: number; options: string[] }[] {
  if (s.lang === 'python' && !canRun(s.solution)) return [];
  const lang = s.lang === 'blocks' ? 'blocks' as const : 'script' as const, lines = codeLines(s.solution), out: ReturnType<typeof gapPrograms> = [];
  if (lines.length < 3) return out;
  const works = (code: string) => !!runBoard(lang, s.maps[0], code)?.ok; // the board the student sees
  lines.forEach((line, at) => {
    if (/^\s*(def|else)/.test(line)) return;
    const pad = line.match(/^ */)![0], opens = line.trimEnd().endsWith(':');
    const others = opens ? [] : lines.filter(l => !l.trimEnd().endsWith(':')).map(l => pad + l.trim());
    const wrong = uniq([...wrongTwins(line, knowsJump(s.id)), ...others, ...(opens ? [] : [pad + (lang === 'blocks' ? 'turnLeft()' : 'turn_left()')])]).filter(o => o.trim() !== line.trim() && !works([...lines.slice(0, at), o, ...lines.slice(at + 1)].join('\n')));
    if (wrong.length >= 2) out.push({ map: s.maps[0], lines, at, options: [line, ...wrong.slice(0, 2)] });
  });
  return out;
}
const cache = new Map<string, unknown>();
const once = <T,>(key: string, make: () => T): T => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key) as T; };

/** Every practice question a finished level can give. The key also says which way the board is turned. */
export function practiceKeys(id: string): string[] {
  const s = SRC.get(id); if (!s) return [];
  if (PY_STEPS[id]) return PY_STEPS[id].q.slice(1).map((_, i) => `${id}~q~${i + 1}`);
  const taps = once('t' + id, () => tapPrograms(s)).length, gaps = once('g' + id, () => gapPrograms(s)).length, keys: string[] = [];
  for (let v = 1; v < 8; v++) { for (let i = 0; i < Math.min(taps, 4); i++) keys.push(`${id}~tap~${i}~${v}`); for (let i = 0; i < gaps; i++) keys.push(`${id}~gap~${i}~${v}`); }
  return keys;
}
export function practiceQuestion(key: string): (Question & { concept: Concept; level: string }) | null {
  const [id, kind, i, v] = key.split('~'), s = SRC.get(id), concept = conceptOf(id); if (!s || !concept) return null;
  if (kind === 'q') { const q = PY_STEPS[id]?.q[+i]; return q ? { ...choice(key, q), concept, level: id } : null; }
  const lang = s.lang === 'blocks' ? 'blocks' as const : 'script' as const, t = +v;
  if (kind === 'tap') { const p = once('t' + id, () => tapPrograms(s))[+i], q = p && tap(key, lang, turnMap(p.map, t), turnCode(p.code, t)); return q ? { ...q, concept, level: id } : null; }
  const g = once('g' + id, () => gapPrograms(s))[+i]; if (!g) return null;
  const options = shuffle(g.options, key).map(o => turnCode(o, t)), right = turnCode(g.options[0], t);
  const code = g.lines.map((l, k) => (k === g.at ? l.match(/^ */)![0] + '___' : turnCode(l, t))).join('\n');
  return {
    pub: { id: key, kind: 'gap', ask: GAP_ASK, lang, map: turnMap(g.map, t), code, options: options.map(o => o.trim()) }, answer: options.indexOf(right),
    why: `With ${right.trim().replace(/:$/, '')}, Vinc collects every spark.`, concept, level: id
  };
}
export function isRightAnswer(q: Question, given: unknown): boolean {
  if (Array.isArray(q.answer)) return Array.isArray(given) && Number(given[0]) === q.answer[0] && Number(given[1]) === q.answer[1];
  return typeof given === 'number' && given === q.answer;
}

/* ---------------- order ---------------- */
/** Order steps for a level: a turned or mirrored board, so the answer cannot just be remembered. null: the program is too short. */
export function orderOf(id: string): (OrderStep & { solution: string }) | null {
  const s = SRC.get(id); if (!s) return null;
  const v = id === '8-L7' || !s.maps.length ? 0 : [4, 5, 7][hash(id) % 3];
  const make = (code: string, maps: string[][], check?: Check) => orderFrom(s, turnCode(code, v), maps.map(m => turnMap(m, v)), check);
  return make(s.solution, s.maps, s.check && 'maps' in s.check ? { ...s.check, maps: s.check.maps.map(m => turnMap(m, v)) } as Check : s.check);
}
function orderFrom(s: Src, code: string, maps: string[][], check?: Check, require = s.require, scaffold = false): (OrderStep & { solution: string }) | null {
  const all = codeLines(code);
  if (!scaffold && new Set(all).size < 2) return null;
  // A long table of data at the top is given, so there are never too many lines to sort.
  const firstDef = all.findIndex(l => /^def /.test(l)), given = all.length > 10 && firstDef > 1 ? all.slice(0, firstDef) : [], lines = all.slice(given.length);
  const want = s.lang === 'blocks' ? (s.grade === 3 || scaffold ? 0 : 1) : s.grade >= 7 && lines.length <= 8 && !scaffold ? 2 : 1;
  const extra = shuffle(uniq(lines.flatMap(l => wrongTwins(l, knowsJump(s.id)))).filter(l => !lines.includes(l)), s.id + code).slice(0, Math.max(want, lines.length === 2 && !scaffold ? 2 : 0));
  let pool = shuffle([...lines, ...extra], s.id + 'pool' + code);
  if (pool.join('\n').startsWith(lines.join('\n'))) pool = [...pool.slice(1), pool[0]];
  return { lang: s.lang, maps, pool, count: lines.length, extra: extra.length, ...(given.length ? { given: given.join('\n') } : {}), ...(s.lang === 'python' ? { check } : { require }), solution: code };
}

/* ---------------- change ---------------- */
const softer = (r: Src['require']): { uses?: string[] } | undefined => (r?.uses ? { uses: r.uses } : undefined);
export function changeOf(id: string): (ChangeStep & { solution: string; scaffold: OrderStep | null }) | null {
  const s = SRC.get(id); if (!s) return null;
  const b = BOARD_CHANGES[id], p = PY_STEPS[id]?.change;
  if (b) {
    const uses = b.uses ?? softer(s.require)?.uses, require = uses?.length ? { uses } as Src['require'] : undefined;
    const old = s.check?.require, check = s.lang === 'python' ? { kind: 'vinc', maps: b.maps, ...(old ? { require: old } : {}), ...(b.events ? { events: b.events } : {}), ...(b.outputs ? { expectOutputs: b.outputs } : {}) } as unknown as Check : undefined;
    const step = { lang: s.lang, say: b.say, maps: b.maps, ...(check ? { check } : {}), ...(require ? { require } : {}) };
    return { ...step, solution: b.sol, scaffold: strip(orderFrom(s, b.sol, b.maps, check, require, true)) };
  }
  if (!p) return null;
  const require = p.uses || p.defines ? { ...(p.uses ? { uses: p.uses } : {}), ...(p.defines ? { defines: p.defines } : {}) } : undefined;
  const check = { ...(p.tests ? { kind: 'tests', tests: p.tests } : p.cases ? { kind: 'output', cases: p.cases } : { kind: 'output', expected: p.expected }), ...(require ? { require } : {}) } as unknown as Check;
  return { lang: 'python', say: p.say, maps: [], check, solution: p.sol, scaffold: strip(orderFrom(s, p.sol, [], check, undefined, true)) };
}
const strip = (o: (OrderStep & { solution: string }) | null): OrderStep | null => { if (!o) return null; const { solution, ...pub } = o; void solution; return pub; };
export const publicOrder = strip;

/** Which gems a level has. */
export const gemsOf = (id: string): Gem[] => once('gems' + id, () => [predictOf(id) && 'predict', orderOf(id) && 'order', changeOf(id) && 'change'].filter(Boolean) as Gem[]);
export const stepLang = (id: string) => SRC.get(id)?.lang;
export const stepLevel = (id: string) => SRC.get(id);

/** Checks an order or change answer on the server. Python runs only in the browser, as in the levels themselves. */
export function checkStep(id: string, step: 'order' | 'change', code: string, browserSaysPassed: boolean): boolean {
  const s = step === 'order' ? orderOf(id) : changeOf(id); if (!s) return false;
  if (s.lang === 'python') return browserSaysPassed && code.trim().length > 0;
  try {
    return s.lang === 'blocks' ? checkBlocks({ kind: 'blocks', maps: s.maps, require: s.require as BlockRequire }, parseBlocks(code)).passed
      : checkScript({ kind: 'script', maps: s.maps, require: s.require as ScriptCheck['require'] }, code).passed;
  } catch { return false; }
}
export { AN_ERROR };
