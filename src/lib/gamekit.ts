/**
 * The engine behind games made in Vinc Studio. A game is a small map, a hero, up to three kinds of other
 * characters, and a list of rules: WHEN something happens, DO something.
 *
 * It runs in fixed ticks and uses no real randomness, so the same moves always give the same game. The browser
 * records the player's moves, and the server plays them again to check that a game can really be won (before it is
 * shared) and that a score is real.
 */
import type { CharId } from './crew';

export const TICK_MS = 50;
export const MAX_TICKS = 6000; // five minutes
export const MAX_LOG = 2500;
export const G_ROWS = 8, G_COLS = 12;
export const MAX_RULES = 10;
/** Characters on one map. */
export const MAX_FOES = 12;

export type Slot = 'a' | 'b' | 'c';
export const SLOTS: Slot[] = ['a', 'b', 'c'];
export type Moves = 'still' | 'sideways' | 'updown' | 'wander' | 'chase';
export type ItemId = 'spark' | 'part' | 'chest' | 'map';
export type When = 'item' | 'allitems' | 'a' | 'b' | 'c' | 'door' | 'score' | 'time';
export type Do = 'points' | 'minus' | 'hurt' | 'life' | 'home' | 'gone' | 'seconds' | 'open' | 'say' | 'win' | 'lose';
export interface Rule { when: When; at?: number; do: Do; n?: number; text?: string }
export interface Foe { who: CharId; move: Moves; speed: 1 | 2 | 3 }
/** Map symbols: "." floor, "#" wall, "*" thing to collect, "H" hero, "D" door, "a" "b" "c" characters. */
export interface GameData { theme: string; goal: string; hero: CharId; item: ItemId; foes: Foe[]; lives: number; time: number; map: string[]; rules: Rule[] }
/** [tick, direction]: 0 up, 1 right, 2 down, 3 left, -1 let go. */
export type MoveLog = [number, number][];

export interface Sprite { id: number; slot: Slot; r: number; c: number; pr: number; pc: number; dir: number; next: number; cool: number; gone: boolean }
export type GameEvent = { k: 'item' | 'touch' | 'hurt' | 'points' | 'minus' | 'life' | 'open' | 'say' | 'gone' | 'seconds' | 'win' | 'lose' | 'wall'; text?: string; n?: number };
export interface GameState {
  t: number; r: number; c: number; pr: number; pc: number; face: number; moved: number; dir: number; tap: number; safe: number;
  items: Set<string>; total: number; foes: Sprite[]; score: number; lives: number; left: number | null; doorOpen: boolean;
  status: 'play' | 'won' | 'lost'; why: string; fired: Set<number>; seed: number; events: GameEvent[]; home: [number, number];
}

const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
/** The hero takes one square every 4 ticks (a fifth of a second). */
export const HERO_STEP = 4;
/** Ticks between two moves for speeds 1, 2 and 3. */
export const FOE_STEP = [0, 14, 9, 6];
const key = (r: number, c: number) => r + ',' + c;

export function startGame(g: GameData): GameState {
  const items = new Set<string>(), foes: Sprite[] = [];
  let r = 0, c = 0;
  g.map.forEach((row, ri) => [...row].forEach((ch, ci) => {
    if (ch === '*') items.add(key(ri, ci));
    else if (ch === 'H') { r = ri; c = ci; }
    else if (ch === 'a' || ch === 'b' || ch === 'c') foes.push({ id: foes.length, slot: ch, r: ri, c: ci, pr: ri, pc: ci, dir: 1, next: 0, cool: 0, gone: false });
  }));
  for (const f of foes) { const m = g.foes[SLOTS.indexOf(f.slot)]; if (m?.move === 'updown') f.dir = 2; f.next = FOE_STEP[m?.speed ?? 1] + f.id * 2; }
  return { t: 0, r, c, pr: r, pc: c, face: 1, moved: -99, dir: -1, tap: -1, safe: 0, items, total: items.size, foes, score: 0, lives: g.lives,
    left: g.time ? Math.round(g.time * 1000 / TICK_MS) : null, doorOpen: !g.rules.some(x => x.do === 'open'), status: 'play', why: '', fired: new Set(), seed: 7, events: [], home: [r, c] };
}

export function press(s: GameState, d: number) { if (d < 0) s.dir = -1; else { s.dir = d; s.tap = d; } }

function rnd(s: GameState) { s.seed = (s.seed * 1103515245 + 12345) & 0x7fffffff; return s.seed / 0x7fffffff; }
const cell = (g: GameData, r: number, c: number) => (r < 0 || c < 0 || r >= g.map.length || c >= g.map[0].length ? '#' : g.map[r][c]);
/** Characters walk on the floor. Walls and the door stop them, and they stay out of each other's way. */
const foeCan = (g: GameData, s: GameState, f: Sprite, r: number, c: number) => { const ch = cell(g, r, c); return ch !== '#' && ch !== 'D' && !s.foes.some(o => o !== f && !o.gone && o.r === r && o.c === c); };

/** First step of the shortest way from (r, c) to the hero, or -1. */
function towards(g: GameData, s: GameState, f: Sprite): number {
  const dist = new Map<string, number>([[key(s.r, s.c), 0]]), list: [number, number][] = [[s.r, s.c]];
  for (let i = 0; i < list.length; i++) {
    const [r, c] = list[i], d = dist.get(key(r, c))!;
    if (r === f.r && c === f.c) break;
    for (let k = 0; k < 4; k++) { const nr = r + DR[k], nc = c + DC[k], ch = cell(g, nr, nc); if (ch !== '#' && ch !== 'D' && !dist.has(key(nr, nc))) { dist.set(key(nr, nc), d + 1); list.push([nr, nc]); } }
  }
  let best = -1, bd = Infinity;
  for (let k = 0; k < 4; k++) { const nr = f.r + DR[k], nc = f.c + DC[k], d = dist.get(key(nr, nc)); if (d !== undefined && d < bd && foeCan(g, s, f, nr, nc)) { bd = d; best = k; } }
  return best;
}

function end(s: GameState, won: boolean, why: string) { if (s.status !== 'play') return; s.status = won ? 'won' : 'lost'; s.why = why; s.events.push({ k: won ? 'win' : 'lose' }); }
function goHome(s: GameState) { s.r = s.pr = s.home[0]; s.c = s.pc = s.home[1]; s.dir = -1; s.tap = -1; s.moved = s.t; s.safe = s.t + 30; }

function act(g: GameData, s: GameState, rule: Rule, foe?: Sprite) {
  const n = rule.n ?? 1;
  switch (rule.do) {
    case 'points': s.score += n; s.events.push({ k: 'points', n }); break;
    case 'minus': s.score = Math.max(0, s.score - n); s.events.push({ k: 'minus', n }); break;
    case 'hurt': s.lives--; s.events.push({ k: 'hurt' }); if (s.lives <= 0) end(s, false, 'No lives left.'); else goHome(s); break;
    case 'life': s.lives = Math.min(9, s.lives + 1); s.events.push({ k: 'life' }); break;
    case 'home': goHome(s); break;
    case 'gone': if (foe) { foe.gone = true; s.events.push({ k: 'gone' }); } break;
    case 'seconds': if (s.left !== null) { s.left += Math.round(n * 1000 / TICK_MS); s.events.push({ k: 'seconds', n }); } break;
    case 'open': if (!s.doorOpen) { s.doorOpen = true; s.events.push({ k: 'open' }); } break;
    case 'say': s.events.push({ k: 'say', text: rule.text ?? '' }); break;
    case 'win': end(s, true, 'You won!'); break;
    case 'lose': end(s, false, rule.when === 'time' ? 'Time is up.' : 'Game over.'); break;
  }
}
/** Runs every rule for something that just happened, in the order they are written. */
function happen(g: GameData, s: GameState, when: When, foe?: Sprite) {
  for (const rule of g.rules) if (rule.when === when && s.status === 'play') act(g, s, rule, foe);
}

function meet(g: GameData, s: GameState) {
  for (const f of s.foes) {
    if (f.gone || s.status !== 'play') continue;
    // The hero and the others move one after the other, so they can never pass through each other unseen.
    if (f.r !== s.r || f.c !== s.c || f.cool > s.t || s.safe > s.t) continue;
    f.cool = s.t + 20;
    s.events.push({ k: 'touch' });
    happen(g, s, f.slot, f);
  }
}

/** One tick of the game. */
export function tick(g: GameData, s: GameState) {
  s.events = [];
  if (s.status !== 'play') return;
  s.t++;
  const want = s.dir >= 0 ? s.dir : s.tap;
  if (want >= 0 && s.t - s.moved >= HERO_STEP) {
    s.tap = -1; s.face = want;
    const nr = s.r + DR[want], nc = s.c + DC[want], ch = cell(g, nr, nc);
    if (ch === '#' || (ch === 'D' && !s.doorOpen)) s.events.push({ k: 'wall' });
    else {
      s.pr = s.r; s.pc = s.c; s.r = nr; s.c = nc; s.moved = s.t;
      if (s.items.delete(key(nr, nc))) { s.events.push({ k: 'item' }); happen(g, s, 'item'); if (!s.items.size) happen(g, s, 'allitems'); }
      if (ch === 'D') happen(g, s, 'door');
    }
  }
  if (s.status === 'play') meet(g, s);
  for (const f of s.foes) {
    if (f.gone || f.next > s.t) continue;
    const m = g.foes[SLOTS.indexOf(f.slot)]; if (!m) continue;
    f.next = s.t + FOE_STEP[m.speed];
    let d = -1;
    if (m.move === 'chase') d = towards(g, s, f);
    else if (m.move === 'sideways' || m.move === 'updown') { d = f.dir; if (!foeCan(g, s, f, f.r + DR[d], f.c + DC[d])) { d = (d + 2) % 4; f.dir = d; } }
    else if (m.move === 'wander') { if (rnd(s) < 0.35 || !foeCan(g, s, f, f.r + DR[f.dir], f.c + DC[f.dir])) f.dir = Math.floor(rnd(s) * 4) % 4; d = f.dir; }
    if (d >= 0 && foeCan(g, s, f, f.r + DR[d], f.c + DC[d])) { f.pr = f.r; f.pc = f.c; f.r += DR[d]; f.c += DC[d]; f.dir = d; }
  }
  if (s.status === 'play') meet(g, s);
  if (s.status === 'play') g.rules.forEach((rule, i) => { if (rule.when === 'score' && !s.fired.has(i) && s.score >= (rule.at ?? 1) && s.status === 'play') { s.fired.add(i); act(g, s, rule); } });
  if (s.status === 'play' && s.left !== null && --s.left <= 0) { happen(g, s, 'time'); if (s.status === 'play' && s.left <= 0) end(s, false, 'Time is up.'); }
  if (s.status === 'play' && s.t >= MAX_TICKS) end(s, false, 'Time is up.');
}

/** Plays recorded moves again. The same game and the same moves always end the same way. */
export function replay(g: GameData, log: MoveLog): { won: boolean; score: number; lives: number; ticks: number } {
  const s = startGame(g);
  let i = 0;
  while (s.status === 'play' && s.t < MAX_TICKS) {
    while (i < log.length && log[i][0] <= s.t) press(s, log[i++][1]);
    tick(g, s);
  }
  return { won: s.status === 'won', score: s.score, lives: s.lives, ticks: s.t };
}

export function cleanLog(x: unknown): MoveLog {
  if (!Array.isArray(x)) return [];
  const out: MoveLog = []; let last = 0;
  for (const e of x.slice(0, MAX_LOG)) {
    if (!Array.isArray(e)) continue;
    const t = Math.floor(Number(e[0])), d = Math.floor(Number(e[1]));
    if (!(t >= last && t <= MAX_TICKS && d >= -1 && d <= 3)) continue;
    out.push([t, d]); last = t;
  }
  return out;
}

/** 3 stars with every life left, 2 with at least half, otherwise 1. */
export const gameStars = (lives: number, start: number) => (lives >= start ? 3 : lives * 2 >= start ? 2 : 1);
