/**
 * The thinking-puzzle kit. Puzzles are VINC's own; only the chapter names follow the CBSE handbooks,
 * so a class can do the puzzles of the Maths chapter it is on.
 *
 * Answers are worked out in code wherever they can be, and `npm run check:cbse` compares each one with the
 * hand-written explanation, so a wrong key does not get through.
 */
export type Skill = 'abstract' | 'pattern' | 'decompose' | 'algorithm';
export const SKILL_LIST: Skill[] = ['abstract', 'pattern', 'decompose', 'algorithm'];
export const SKILL_INFO: Record<Skill, { name: string; kid: string; icon: string; what: string; color: string }> = {
  abstract: { name: 'Abstract Thinking', kid: 'See what is hidden', icon: '🧊', what: 'Seeing hidden parts, other viewpoints and what really matters', color: '#8C3557' },
  pattern: { name: 'Pattern Recognition', kid: 'Spot the pattern', icon: '🔁', what: 'Finding the rule and using it to say what comes next', color: '#1F6F66' },
  decompose: { name: 'Decomposition', kid: 'Break it down', icon: '🧩', what: 'Splitting a big problem into small clues and steps', color: '#C2502A' },
  algorithm: { name: 'Algorithmic Thinking', kid: 'Step by step', icon: '🪜', what: 'Following and planning clear steps and rules', color: '#4C7424' }
};

/** What the puzzle shows besides its words. */
export type Show =
  | { t: 'seq'; items: string[] }
  | { t: 'table'; rows: string[][] }
  | { t: 'cells'; p: string }
  | { t: 'cubes'; h: number[][] }
  | { t: 'board'; map: string[]; moves?: string }
  | { t: 'art'; lines: string[] };

export interface Puzzle {
  id: string; grade: number; chapter: number; skill: Skill; challenge?: boolean;
  kind: 'mcq' | 'number' | 'order';
  prompt: string; show?: Show;
  /** mcq options. An option that starts with "@" is a picture made of cells, rows split by "|". */
  options?: string[];
  /** mcq: index of the right option. number: the value. order: the items in the right order. */
  answer: number | string[];
  hint: string; explain: string;
}
export interface Chapter { grade: number; n: number; title: string; puzzles: Puzzle[] }

type Draft = Omit<Puzzle, 'id' | 'grade' | 'chapter'>;
export const m = (skill: Skill, prompt: string, right: string | number, wrong: (string | number)[], hint: string, explain: string, show?: Show): Draft =>
  ({ skill, kind: 'mcq', prompt, options: [right, ...wrong].map(String), answer: 0, hint, explain, show });
export const n = (skill: Skill, prompt: string, value: number, hint: string, explain: string, show?: Show): Draft =>
  ({ skill, kind: 'number', prompt, answer: value, hint, explain, show });
export const o = (skill: Skill, prompt: string, items: string[], hint: string, explain: string, show?: Show): Draft =>
  ({ skill, kind: 'order', prompt, answer: items, hint, explain, show });

export const seq = (...items: (string | number)[]): Show => ({ t: 'seq', items: items.map(String) });
export const table = (...rows: (string | number)[][]): Show => ({ t: 'table', rows: rows.map(r => r.map(String)) });
export const cells = (p: string): Show => ({ t: 'cells', p });
export const cubes = (h: number[][]): Show => ({ t: 'cubes', h });
export const board = (map: string, moves?: string): Show => ({ t: 'board', map: map.split('|'), moves });
export const art = (...lines: string[]): Show => ({ t: 'art', lines });

/* ---- working things out ---- */
export const R = (a: number, b: number, step = 1) => { const out: number[] = []; for (let i = a; step > 0 ? i <= b : i >= b; i += step) out.push(i); return out; };
export const sum = (a: number[]) => a.reduce((t, x) => t + x, 0);
export const digits = (x: number) => String(x).split('').map(Number);
export const dsum = (x: number) => sum(digits(x));
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
export const lcm = (a: number, b: number) => a / gcd(a, b) * b;
export const isPrime = (x: number) => x > 1 && R(2, Math.floor(Math.sqrt(x))).every(d => x % d);
export const perms = <T,>(a: T[]): T[][] => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
/** The one and only item that fits. Throws when the clues fit none or several, which means the puzzle is wrong. */
export const only = <T,>(list: T[], fits: (x: T) => boolean): T => {
  const f = list.filter(fits);
  if (f.length !== 1) throw new Error(`Clues fit ${f.length} answers: ${JSON.stringify(f.slice(0, 5))}`);
  return f[0];
};
export const times = (k: number, f: (x: number) => number, x: number) => { for (let i = 0; i < k; i++) x = f(x); return x; };

/* Pictures made of cells: rows split by "|", "#" filled, "." empty, "?" covered. */
const grid = (p: string) => p.split('|').map(r => r.split(''));
const un = (g: string[][]) => g.map(r => r.join('')).join('|');
export const rot = (p: string) => { const g = grid(p); return un(g[0].map((_, c) => g.map(r => r[c]).reverse())); };
export const mir = (p: string) => un(grid(p).map(r => r.reverse()));
export const flip = (p: string) => un(grid(p).reverse());
export const pic = (p: string) => '@' + p;
export const filled = (p: string) => p.replace(/[^#]/g, '').length;

/* Towers of cubes: heights by row (back row first) and column. */
export const topView = (h: number[][]) => un(h.map(r => r.map(x => (x ? '#' : '.'))));
export const frontView = (h: number[][]) => {
  const cols = h[0].map((_, c) => Math.max(...h.map(r => r[c]))), top = Math.max(...cols);
  return un(R(top, 1, -1).map(l => cols.map(x => (x >= l ? '#' : '.'))));
};
export const countCubes = (h: number[][]) => sum(h.flat());

/** Where a walk ends: F forward, L and R turn. The map marks the start with ^ > v <. Returns e.g. "C2". */
export const walk = (map: string, moves: string) => {
  const g = grid(map); let r = 0, c = 0, d = 0;
  g.forEach((row, i) => row.forEach((ch, j) => { const k = '^>v<'.indexOf(ch); if (k >= 0) { r = i; c = j; d = k; } }));
  for (const mv of moves) {
    if (mv === 'L') d = (d + 3) % 4; else if (mv === 'R') d = (d + 1) % 4;
    else { r += [-1, 0, 1, 0][d]; c += [0, 1, 0, -1][d]; if (!g[r]?.[c] || g[r][c] === '#') throw new Error('Walk leaves the board: ' + map + ' ' + moves); }
  }
  return 'ABCDEFGH'[c] + (r + 1);
};

const hash = (s: string) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/** Same shuffle every time, so the page and the server agree. */
export const shuffled = <T,>(list: T[], key: string): T[] => {
  let h = hash(key); const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const LETTER: Record<Skill, string> = { abstract: 'A', pattern: 'P', decompose: 'D', algorithm: 'G' };
export function chapter(grade: number, no: number, title: string, drafts: Draft[]): Chapter {
  const seen = new Set<string>();
  return {
    grade, n: no, title,
    puzzles: drafts.map(d => {
      const challenge = seen.has(d.skill); seen.add(d.skill);
      const id = `${grade}-${no}-${challenge ? 'X' : LETTER[d.skill]}`;
      if (d.kind !== 'mcq') return { ...d, id, grade, chapter: no, challenge };
      const right = d.options![0], options = shuffled(d.options!, id);
      return { ...d, id, grade, chapter: no, challenge, options, answer: options.indexOf(right) };
    })
  };
}
