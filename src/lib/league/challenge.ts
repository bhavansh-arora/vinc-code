/**
 * The weekly challenge: five questions and three boards for each class, made from the week's date.
 * Every school gets the same one, it needs no lesson to be finished first, and `npm run check:league` solves years of them ahead.
 */
import type { Show } from '@/data/ct/kit';
import { countBlocks, parseBlocks, runOnBoard, checkBlocks } from '@/lib/blocks';
import { checkScript } from '@/lib/vincscript';
import { blocksToPython, type StepLang } from '@/lib/steps-kit';
import { BOARDS, QUESTIONS } from './rules';

export interface PublicQ { kind: 'mcq' | 'tap'; topic: string; ask: string; show?: Show; map?: string[]; code?: string; lang: StepLang; options?: string[] }
export interface LeagueQ extends PublicQ { answer: number | [number, number]; why: string }
export interface PublicBoard { say: string; map: string[]; max: number | null }
export interface LeagueBoard extends PublicBoard { solution: string }
export interface Challenge { questions: LeagueQ[]; boards: LeagueBoard[] }

type R = { n: () => number; int: (a: number, b: number) => number; pick: <T>(l: readonly T[]) => T; mix: <T>(l: readonly T[]) => T[] };
function rng(seed: string): R {
  let a = 2166136261; for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const n = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, int = (x: number, y: number) => x + Math.floor(n() * (y - x + 1));
  return { n, int, pick: l => l[int(0, l.length - 1)], mix: l => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = int(0, i); [o[i], o[j]] = [o[j], o[i]]; } return o; } };
}
/** 0: Classes 3 and 4 · 1: Classes 5 and 6 · 2: Classes 7 and 8 */
const band = (g: number) => (g <= 4 ? 0 : g <= 6 ? 1 : 2);
const langOf = (g: number): StepLang => (g <= 4 ? 'blocks' : 'script'), codeFor = (g: number, t: string) => (g <= 4 ? t : blocksToPython(t));
function choice(r: R, topic: string, ask: string, right: string | number, wrong: (string | number)[], why: string, extra: Partial<PublicQ> = {}): LeagueQ | null {
  const good = String(right), bad = [...new Set(wrong.map(String))].filter(w => w !== good).slice(0, 3); if (bad.length < 3) return null;
  const options = r.mix([good, ...bad]); return { kind: 'mcq', topic, ask, lang: 'blocks', options, answer: options.indexOf(good), why, ...extra };
}

/* ---------- programs and boards ---------- */
interface Made { map: string[]; code: string; par: number; end: [number, number]; moves: number; cells: number; turns: number }
const T = ['turnLeft()', 'turnRight()'];
const rep = (n: number, body: string[]) => [`repeat ${n}:`, ...body.map(l => '  ' + l)], steps = (n: number) => Array<string>(n).fill('step()');
/** Runs a program on an empty floor, and builds a board around the path it takes. */
function boardFor(r: R, code: string, o: { crates: number; sparks: 'all' | 'some'; max?: number }): Made | null {
  const size = 41, floor = Array.from({ length: size }, () => '.'.repeat(size)), d = r.int(0, 3), mid = (size - 1) / 2; floor[mid] = '.'.repeat(mid) + '^>v<'[d] + '.'.repeat(mid);
  const prog = parseBlocks(code), run = runOnBoard(floor, prog); if (run.trace.some(t => t.a === 'bump') || !run.trace.length) return null;
  const path = [[mid, mid], ...run.trace.map(t => [t.r, t.c])], rs = path.map(p => p[0]), cs = path.map(p => p[1]); let r0 = Math.min(...rs), r1 = Math.max(...rs), c0 = Math.min(...cs), c1 = Math.max(...cs);
  const most = o.max ?? 7; if (r1 - r0 >= most || c1 - c0 >= most) return null;
  while (r1 - r0 < 3) { if (r.n() < 0.5) r0--; else r1++; } while (c1 - c0 < 4) { if (r.n() < 0.5) c0--; else c1++; }
  const seen = new Set(path.map(p => p.join())), end = path[path.length - 1], walked = [...seen].filter(k => k !== `${mid},${mid}`), turnsAt = new Set(run.trace.filter(t => t.a === 'turn').map(t => `${t.r},${t.c}`));
  const map: string[] = []; for (let y = r0; y <= r1; y++) { let row = ''; for (let x = c0; x <= c1; x++) { const k = `${y},${x}`; row += k === `${mid},${mid}` ? '^>v<'[d] : seen.has(k) ? (o.sparks === 'all' || k === end.join() || turnsAt.has(k) || r.n() < 0.45 ? '*' : '.') : r.n() < o.crates ? '#' : '.'; } map.push(row); }
  return { map, code, par: countBlocks(prog), end: [end[0] - r0, end[1] - c0], moves: run.trace.filter(t => t.a !== 'turn').length, cells: walked.length, turns: run.trace.filter(t => t.a === 'turn').length };
}
const tryFor = <X,>(f: () => X | null): X => { for (let i = 0; i < 4000; i++) { const x = f(); if (x) return x; } throw new Error('No challenge found'); };
/** A walk with some turns: no repeats. */
const walk = (r: R, legs: number, len: [number, number]) => Array.from({ length: legs }, (_, i) => [...(i ? [r.pick(T)] : []), ...steps(r.int(...len))]).flat().join('\n');
/** A program with a repeat whose body makes a pattern, such as stairs. */
function looped(r: R, deep: boolean): string {
  const a = r.pick(T), b = r.pick(T), n = r.int(2, 4), body = [...steps(r.int(1, 2)), a, ...steps(r.int(1, 2)), ...(r.n() < 0.65 ? [b] : [])], line = [...(r.n() < 0.4 ? steps(r.int(1, 2)) : [])];
  if (!deep) return [...line, ...rep(n, body)].join('\n');
  const inner = r.int(2, 3); return [...line, ...rep(n, r.n() < 0.5 ? [...rep(inner, ['step()']), a, 'step()', b] : [...rep(inner, ['step()', a, 'step()', a === T[0] ? T[1] : T[0]]), a])].join('\n');
}
export const boardLen = (code: string): number => { const go = (l: ReturnType<typeof parseBlocks>): number => l.reduce((s, b) => s + (b.t === 'repeat' ? b.n * go(b.body) : 1), 0); return go(parseBlocks(code)); };

const SAY = [['Collect every spark.', 'An easy one to warm up. Collect every spark.', 'Vinc is ready. Lead him to every spark.'], ['Longer now. Collect every spark.', 'Plan the turns first, then collect every spark.', 'Collect every spark, and watch the crates.'], ['The path has a pattern. Find it, then collect every spark.', 'Look for the part that comes again and again. Collect every spark.', 'Do not walk it step by step. Find what repeats.']];
const halfOf = (code: string) => { const l = code.split('\n'); return l.slice(0, Math.max(1, Math.ceil(l.length / 2))).join('\n'); };
function board(r: R, g: number, k: number): LeagueBoard {
  const b = band(g), m = tryFor(() => { const x = make(); return x && !runOnBoard(x.map, parseBlocks(halfOf(x.code))).ok ? x : null; });
  function make(): Made | null {
    if (k === 0) { const x = boardFor(r, walk(r, 2, [1, b ? 3 : 2]), { crates: 0.12, sparks: 'all' }); return x && x.cells >= 3 ? x : null; }
    if ((k === 1 && b < 2) || g === 3) { const x = boardFor(r, walk(r, 3 + b + (g === 3 ? k - 1 : 0), [1, g === 3 ? 2 : 3]), { crates: 0.2, sparks: 'all' }); return x && x.cells >= 5 && x.cells === x.moves ? x : null; }
    const x = boardFor(r, looped(r, k === 2 && b === 2), { crates: 0.2, sparks: 'all' }); if (!x || x.cells < (k === 2 ? 5 : 4)) return null;
    return boardLen(x.code) >= x.par + 4 ? x : null;
  }
  // Class 3 meets repeat late in the year, so its boards never ask for a short program.
  const loops = m.code.includes('repeat'), max = loops && g > 3 ? m.par + 1 : null;
  return { say: `${r.pick(SAY[g === 3 ? Math.min(k, 1) : k])}${max ? ` Use ${max} blocks or fewer.` : ''}`, map: m.map, max, solution: m.code };
}

/* ---------- questions ---------- */
type Gen = (r: R, g: number) => LeagueQ | null;
const PEOPLE = ['Asha', 'Bilal', 'Chitra', 'Dev', 'Esther', 'Farhan', 'Gauri', 'Harpreet', 'Isha', 'Joel', 'Kabir', 'Leela'];
const trace: Gen = (r, g) => {
  const b = band(g), m = boardFor(r, b === 0 && (g === 3 || r.n() < 0.5) ? walk(r, 3, [1, 2]) : looped(r, b === 2), { crates: 0.15, sparks: 'some', max: 6 }); if (!m || m.cells < 3) return null;
  const s = m.map.findIndex(x => /[\^>v<]/.test(x)), at = [s, m.map[s].search(/[\^>v<]/)]; if (at.join() === m.end.join()) return null;
  return { kind: 'tap', topic: 'Follow the program', ask: 'Vinc runs this program. Tap the square where Vinc stops.', map: m.map, code: codeFor(g, m.code), lang: langOf(g), answer: m.end, why: `Vinc makes ${m.moves} steps and ${m.turns} ${m.turns === 1 ? 'turn' : 'turns'}, and stops in row ${m.end[0] + 1}, column ${m.end[1] + 1}.` };
};
const debug: Gen = (r, g) => {
  const code = walk(r, 4, [1, band(g) ? 3 : 2]), good = boardFor(r, code, { crates: 0.1, sparks: 'all', max: 6 }); if (!good || good.cells !== good.moves) return null;
  const lines = code.split('\n'), turns = lines.flatMap((l, i) => (l.startsWith('turn') ? [i] : [])), flip = (ls: string[], i: number) => ls.map((l, k) => (k === i ? (l === T[0] ? T[1] : T[0]) : l)), bug = r.pick(turns), broken = flip(lines, bug);
  const works = (ls: string[]) => runOnBoard(good.map, parseBlocks(ls.join('\n'))).ok; if (works(broken) || turns.some(i => i !== bug && works(flip(broken, i)))) return null;
  const shown = codeFor(g, broken.join('\n')).split('\n'), wrongs = [...turns.filter(i => i !== bug), lines.findIndex(l => l === 'step()')];
  return choice(r, 'Find the mistake', 'Vinc should collect every spark, but one line turns the wrong way. Which line is it?', `Line ${bug + 1}`, wrongs.map(i => `Line ${i + 1}`), `Line ${bug + 1} says \`${shown[bug]}\`. Turn the other way there, and Vinc gets every spark.`, { map: good.map, code: shown.join('\n'), lang: langOf(g) });
};
const SETS = [['🔴', '🔵', '🟡'], ['🥭', '🍌', '🍇'], ['🔺', '🟦', '⚪'], ['🐘', '🦚', '🐢'], ['🌞', '🌙', '⭐']];
const pattern: Gen = (r, g) => {
  const b = band(g), kind = b === 0 ? r.int(0, 2) : r.int(1, b === 1 ? 4 : 6), seq = (f: (i: number) => number, n = 5) => Array.from({ length: n + 1 }, (_, i) => f(i));
  if (kind === 0) { const s = r.mix(r.pick(SETS)), unit = r.pick([[0, 1, 1], [0, 1, 2, 1], [0, 0, 1, 2], [0, 1, 0, 2]]).map(i => s[i]), len = unit.length + r.int(2, unit.length + 2), all = Array.from({ length: len + 1 }, (_, i) => unit[i % unit.length]); return choice(r, 'Spot the pattern', 'What comes next?', all[len], [...s, '🟤', '🟣'], `The part ${unit.join(' ')} comes again and again. Next is ${all[len]}.`, { show: { t: 'seq', items: [...all.slice(0, len), '?'] } }); }
  let v: number[], why: string;
  if (kind === 1) { const a = r.int(2, 12), d = r.int(b ? 4 : 2, b ? 12 : 6); v = seq(i => a + d * i); why = `Each number is ${d} more than the one before.`; }
  else if (kind === 2) { const d = r.int(2, b ? 9 : 5), a = d * 6 + r.int(2, 9); v = seq(i => a - d * i); why = `Each number is ${d} less than the one before.`; }
  else if (kind === 3) { const a = r.int(1, 6), p = r.int(2, 7), m = r.int(1, p - 1); v = [a]; for (let i = 0; i < 6; i++) v.push(v[i] + (i % 2 ? -m : p)); v = v.slice(0, 7); why = `The rule is plus ${p}, then minus ${m}, again and again.`; }
  else if (kind === 4) { const a = r.int(1, 5); v = seq(i => a * 2 ** i); why = 'Each number is double the one before.'; }
  else if (kind === 5) { const a = r.int(1, 5), k = r.int(1, 3); v = [a]; for (let i = 0; i < 6; i++) v.push(v[i] + k * (i + 1)); why = `The steps grow: plus ${k}, plus ${2 * k}, plus ${3 * k}, and so on.`; }
  else { const a = r.int(1, 4), c = r.int(2, 6); v = [a, c]; while (v.length < 7) v.push(v[v.length - 1] + v[v.length - 2]); why = 'Each number is the sum of the two before it.'; }
  const last = v[v.length - 1], d = Math.abs(last - v[v.length - 2]) || 1;
  return choice(r, 'Spot the pattern', 'Which number comes next?', last, [last + 1, last - 1, last + d, last + 2, last - 2].filter(x => x >= 0), `${why} So the next number is ${last}.`, { show: { t: 'seq', items: [...v.slice(0, -1).map(String), '?'] } });
};
const order: Gen = (r, g) => {
  const n = 3 + band(g), who = r.mix(PEOPLE).slice(0, n), [more, most, least] = r.pick([['taller', 'tallest', 'shortest'], ['faster', 'fastest', 'slowest'], ['older', 'oldest', 'youngest']]), clues = who.slice(1).map((w, i) => (r.n() < 0.5 || band(g) === 0 ? `${who[i]} is ${more} than ${w}.` : `${w} is not as ${more === 'taller' ? 'tall' : more === 'faster' ? 'fast' : 'old'} as ${who[i]}.`));
  const at = band(g) === 0 ? r.pick([0, n - 1]) : r.int(0, n - 1), ask = at === 0 ? `Who is the ${most}?` : at === n - 1 ? `Who is the ${least}?` : `Who is number ${at + 1}, counting from the ${most}?`;
  return choice(r, 'Use the clues', `${r.mix(clues).join(' ')} ${ask}`, who[at], n === 3 ? [...who, 'You cannot know'] : who, `From ${most} to ${least}: ${who.join(', ')}.`);
};
const WORDS = [['CAT', 'DOG', 'SUN', 'BEE', 'JAM', 'KEY', 'OWL', 'MAP', 'BUS', 'CUP', 'EGG', 'FAN', 'HEN', 'INK', 'NET', 'PEN', 'TOY', 'VAN', 'ANT', 'BOX'], ['KITE', 'MOON', 'TREE', 'LAMP', 'FISH', 'BOAT', 'DRUM', 'FROG', 'BELL', 'CAKE', 'DOOR', 'GOAT', 'HILL', 'LEAF', 'NEST', 'PARK', 'RAIN', 'SHIP', 'STAR', 'WIND'], ['ROBOT', 'MANGO', 'TIGER', 'CLOUD', 'TRAIN', 'RIVER', 'PLANT', 'HOUSE', 'BREAD', 'CHAIR', 'EARTH', 'HONEY', 'LEMON', 'MUSIC', 'OCEAN', 'PAPER', 'SPOON', 'TABLE', 'WATER', 'ZEBRA']];
const shift = (w: string, k: number) => [...w].map(c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 26) % 26 + 65)).join('');
const cipher: Gen = (r, g) => {
  const b = band(g), k = b === 0 ? 1 : r.int(2, b === 1 ? 3 : 5), pool = r.mix(WORDS[b]), w = pool[0], secret = shift(w, k), ex = r.pick(['A', 'B', 'D']);
  return choice(r, 'Secret message', `Hoot moves every letter ${k} ${k === 1 ? 'place' : 'places'} forward in the alphabet, so ${ex} becomes ${shift(ex, k)}. Hoot writes ${secret}. What is the word?`, w, pool.slice(1), `Go back ${k} ${k === 1 ? 'place' : 'places'} for each letter: ${[...secret].map((c, i) => `${c} is ${w[i]}`).join(', ')}. The word is ${w}.`, { show: { t: 'seq', items: [...secret] } });
};
const count: Gen = (r, g) => {
  const b = band(g), acts = r.mix(['clap', 'jump', 'spin', 'wave']), a = r.int(2, 4 + b), c = r.int(1, 3), d = r.int(1, 2), x = r.int(2, 3), ask = acts[0], times = (n: number) => `${n} ${n === 1 ? 'time' : 'times'}`;
  if (b === 0) return choice(r, 'Count the loops', `How many times does the robot ${ask}?`, a * c + d, [a + c + d, a * c, a * (c + d), a * c + d + 1, a + d], `The loop does it ${times(c)} in each of ${a} rounds: ${a * c}. Then ${d} more: ${a * c + d}.`, { show: { t: 'art', lines: [`Do this ${a} times:`, `   ${ask} ${times(c)}, then ${acts[1]}`, `Then ${ask} ${times(d)}`] } });
  const n = a * (c + x * d); return choice(r, 'Count the loops', `How many times does the robot ${ask}?`, n, [a * (c + d), a * c + x * d, a * x * d, n + a, n - 1, a + x + c], `One round of the big loop: ${c} and ${x} × ${d}, that is ${c + x * d}. There are ${a} rounds: ${n}.`, { show: { t: 'art', lines: [`Do this ${a} times:`, `   ${ask} ${times(c)}`, `   Do this ${x} times:`, `      ${ask} ${times(d)}, then ${acts[1]}`] } });
};
const filter: Gen = (r, g) => {
  const b = band(g), cols = ['red', 'blue', 'green'], rows = r.mix(['Truck', 'Cycle', 'Boat', 'Kite', 'Scooter', 'Balloon', 'Train', 'Bus']).slice(0, 5 + b).map(name => ({ name, wheels: { Truck: 6, Cycle: 2, Boat: 0, Kite: 0, Scooter: 2, Balloon: 0, Train: 8, Bus: 4 }[name]!, col: r.pick(cols) })), c = r.pick(cols);
  const tests: [string, (x: typeof rows[0]) => boolean][] = [[`${c} AND have wheels`, x => x.col === c && x.wheels > 0], [`${c} OR have wheels`, x => x.col === c || x.wheels > 0], [`NOT ${c} AND have wheels`, x => x.col !== c && x.wheels > 0], [`${c} OR have more than 2 wheels`, x => x.col === c || x.wheels > 2]], [say, f] = tests[b === 0 ? 0 : r.int(0, b === 1 ? 2 : 3)], hit = rows.filter(f); if (b === 0 && !hit.length) return null;
  return choice(r, 'Sort the data', `How many of these are ${say}?`, hit.length, [hit.length + 1, hit.length + 2, hit.length - 1, hit.length - 2, hit.length + 3].filter(x => x >= 0 && x <= rows.length + 1), hit.length ? `These fit: ${hit.map(x => x.name).join(', ')}. That makes ${hit.length}.` : 'None of them fits, so the answer is 0.', { show: { t: 'table', rows: [['Toy', 'Colour', 'Wheels'], ...rows.map(x => [x.name, x.col, String(x.wheels)])] } });
};
export function shortest(map: string[], a: [number, number], b: [number, number]): number {
  const seen = new Map([[a.join(), 0]]), todo = [a]; while (todo.length) { const [y, x] = todo.shift()!, d = seen.get(`${y},${x}`)!; if (y === b[0] && x === b[1]) return d; for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const Y = y + i, X = x + j; if (map[Y]?.[X] === undefined || map[Y][X] === '#' || seen.has(`${Y},${X}`)) continue; seen.set(`${Y},${X}`, d + 1); todo.push([Y, X]); } } return -1;
}
const route: Gen = (r, g) => {
  const n = 4 + band(g), grid = Array.from({ length: n }, () => Array.from({ length: n }, () => (r.n() < 0.3 ? '#' : '.') as string)), a: [number, number] = [r.int(0, n - 1), 0], b: [number, number] = [r.int(0, n - 1), n - 1]; grid[a[0]][a[1]] = '>'; grid[b[0]][b[1]] = '*';
  const map = grid.map(x => x.join('')), d = shortest(map, a, b), line = Math.abs(a[0] - b[0]) + n - 1; if (d < n || (band(g) > 0 && d === line)) return null;
  return choice(r, 'Shortest way', 'Vinc wants to reach the spark in as few steps as possible. Crates are in the way. How many steps? (Turns do not count.)', d, [d - 1, d + 1, d + 2, d - 2, line], `The shortest way around the crates takes ${d} steps.`, { map });
};
const GENS: Gen[] = [trace, pattern, order, debug, count, cipher, filter, route];

const cache = new Map<string, Challenge>();
export function challenge(week: string, grade: number): Challenge {
  const key = `${week}|${grade}`, old = cache.get(key); if (old) return old;
  // Two of the four "program" questions and three others each week, so that no week is all of one kind.
  const r = rng('vinc-league ' + key), code = r.mix([trace, debug, count]).slice(0, 2), rest = r.mix([pattern, order, cipher, filter, route]).slice(0, QUESTIONS - 2), list = r.mix([...code, ...rest]);
  const c: Challenge = { questions: list.map(f => tryFor(() => f(r, grade))), boards: Array.from({ length: BOARDS }, (_, k) => board(r, grade, k)) };
  if (cache.size > 200) cache.clear(); cache.set(key, c); return c;
}
export const ALL_GENS = GENS;
export const publicQ = ({ answer: _a, why: _w, ...q }: LeagueQ): PublicQ => q;
export const publicBoard = ({ solution: _s, ...b }: LeagueBoard): PublicBoard => b;
export const isRight = (q: LeagueQ, a: unknown) => (Array.isArray(q.answer) ? Array.isArray(a) && a.length === 2 && a[0] === q.answer[0] && a[1] === q.answer[1] : a === q.answer);
export function boardPasses(b: LeagueBoard, code: string, lang: 'blocks' | 'script'): boolean {
  try { return lang === 'blocks' ? checkBlocks({ kind: 'blocks', maps: [b.map], require: b.max ? { maxBlocks: b.max } : {} }, parseBlocks(code)).passed : checkScript({ kind: 'script', maps: [b.map], require: b.max ? { maxLines: b.max } : {} }, code).passed; } catch { return false; }
}
/** After three tries: the first half of a program that works. */
export function boardHint(b: LeagueBoard, lang: 'blocks' | 'script'): string { const half = halfOf(b.solution); return lang === 'blocks' ? half : blocksToPython(half); }
