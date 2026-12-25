/**
 * Vinc Studio: levels, stories and games made by students. Shared by the browser and the server.
 * Everything a student makes is plain data. It is cleaned here on every save (unknown fields are dropped, sizes and
 * lengths are capped), checked again before it is sent to the teacher, and only the approved copy is ever shown to classmates.
 */
import { CREW, type CharId } from './crew';
import { checkBlocks, countBlocks, parseBlocks, type BlockName } from './blocks';
import { checkScript, countLines } from './vincscript';
import { MAX_FOES, MAX_LOG, MAX_RULES, G_COLS, G_ROWS, SIGNS, WALKS, cleanLog, replay, type Do, type Foe, type GameAi, type GameData, type ItemId, type MoveLog, type Moves, type Rule, type When } from './gamekit';
import type { Actor, Prop, Scene, Story } from '@/data/stories';

export type Kind = 'level' | 'story' | 'game';
export const KINDS: Kind[] = ['level', 'story', 'game'];
export type Status = 'draft' | 'sent' | 'live' | 'returned';
export const KIND_NAME: Record<Kind, string> = { level: 'Level', story: 'Story', game: 'Game' };
export const KIND_ICON: Record<Kind, string> = { level: '🧩', story: '🎬', game: '🕹️' };

export const THEMES = [
  { id: 'meadow', name: 'Meadow' }, { id: 'orchard', name: 'Orchard' }, { id: 'hills', name: 'Hills' }, { id: 'river', name: 'River' },
  { id: 'beach', name: 'Beach' }, { id: 'lagoon', name: 'Lagoon' }, { id: 'jungle', name: 'Jungle' }, { id: 'factory', name: 'Factory' },
  { id: 'canyon', name: 'Canyon' }, { id: 'bazaar', name: 'Bazaar' }, { id: 'kitchen', name: 'Kitchen' }, { id: 'space', name: 'Space' }
] as const;
const THEME_IDS: string[] = THEMES.map(t => t.id);
export const CHARS = CREW.map(c => c.id);

/* ---------------- levels ---------------- */
export const L_MIN = 3, L_ROWS = 7, L_COLS = 9, L_MAPS = 3;
export interface LevelData {
  mode: 'blocks' | 'code'; theme: string; tutor: CharId;
  /** What the player has to do, and one optional hint. */
  task: string; hint: string;
  maps: string[][]; palette: BlockName[];
  /** The maker's own program. Classmates never receive it; its length is the 3-star target. */
  solution: string;
}
export const ALL_BLOCKS: BlockName[] = ['step', 'turnLeft', 'turnRight', 'jump', 'repeat'];
export const blankMap = (rows = 5, cols = 7) => Array.from({ length: rows }, (_, r) => (r === rows - 1 ? '>' : '.') + '.'.repeat(cols - 1));

/* ---------------- stories ---------------- */
export const S_SCENES = 8, S_ACTORS = 5, CAPTION = 140;
export const PROP_LIST: Prop[] = ['rocket', 'part', 'crate', 'spark', 'chest', 'map'];
export const ENTERS: { id: NonNullable<Actor['enter']> | ''; name: string }[] = [{ id: '', name: 'Is already there' }, { id: 'left', name: 'Comes from the left' }, { id: 'right', name: 'Comes from the right' }, { id: 'drop', name: 'Drops from the sky' }, { id: 'pop', name: 'Pops up' }, { id: 'rise', name: 'Rises from below' }];
export const ACTS: { id: NonNullable<Actor['act']> | ''; name: string }[] = [{ id: '', name: 'Stands still' }, { id: 'walk', name: 'Walks' }, { id: 'hop', name: 'Hops' }, { id: 'dance', name: 'Dances' }, { id: 'wave', name: 'Waves' }, { id: 'laugh', name: 'Laughs' }, { id: 'shake', name: 'Shakes' }, { id: 'sneak', name: 'Sneaks' }, { id: 'spin', name: 'Spins' }, { id: 'float', name: 'Floats' }, { id: 'bounce', name: 'Bounces' }, { id: 'launch', name: 'Takes off' }];
export const FX: { id: NonNullable<Scene['fx']> | ''; name: string }[] = [{ id: '', name: 'No effect' }, { id: 'sparkles', name: 'Sparkles' }, { id: 'storm', name: 'Storm' }, { id: 'night', name: 'Night' }, { id: 'zoom', name: 'Slow zoom' }, { id: 'shake', name: 'Earthquake' }];
export interface SScene { bg: string; caption: string; speaker?: CharId; fx?: Scene['fx']; actors: Actor[] }
export interface StoryData { music: string; scenes: SScene[] }
/** Long enough to read the caption slowly. */
export const sceneTime = (caption: string) => Math.min(14, Math.max(4.5, 2.5 + caption.split(/\s+/).filter(Boolean).length * 0.42));
export const toStory = (title: string, d: StoryData): Story => ({ id: 'studio', title, music: d.music, scenes: d.scenes.map(s => ({ ...s, dur: sceneTime(s.caption) })) });

/* ---------------- games ---------------- */
export type { GameData } from './gamekit';
export interface GameDraft extends GameData {
  /** The maker's own winning moves, played again on the server as proof. */
  win?: MoveLog;
}
export const ITEMS: { id: ItemId; one: string; many: string }[] = [{ id: 'spark', one: 'a spark', many: 'sparks' }, { id: 'part', one: 'a rocket part', many: 'rocket parts' }, { id: 'chest', one: 'a treasure chest', many: 'treasure chests' }, { id: 'map', one: 'a map', many: 'maps' }];
export const MOVE_LIST: { id: Moves; name: string }[] = [{ id: 'still', name: 'stands still' }, { id: 'sideways', name: 'walks left and right' }, { id: 'updown', name: 'walks up and down' }, { id: 'wander', name: 'wanders around' }, { id: 'chase', name: 'chases the hero' }];
export const WHENS: When[] = ['item', 'allitems', 'a', 'b', 'c', 'door', 'score', 'time', ...SIGNS];
export const DOS: Do[] = ['points', 'minus', 'hurt', 'life', 'home', 'gone', 'seconds', 'open', 'jump', 'freeze', ...WALKS, 'stop', 'say', 'win', 'lose'];
export const NUMBERED: Do[] = ['points', 'minus', 'seconds', 'freeze'];
/** Moves that only a sign can cause. */
export const BY_SIGN: Do[] = [...WALKS, 'stop'];
export const MAX_FREEZE = 20, SIGN_NAME = 18;
export const isSign = (w: When) => (SIGNS as When[]).includes(w);

/* ---------------- cleaning ---------------- */
type Any = Record<string, unknown>;
const obj = (x: unknown): Any => (x && typeof x === 'object' && !Array.isArray(x) ? x as Any : {});
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
/** One line of plain text: no control or invisible characters. */
export const line = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]+/g, ' ').replace(/\s+/g, ' ').trimStart().slice(0, max);
const pick = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? v as T : d);
const int = (v: unknown, lo: number, hi: number, d: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) && v !== null && v !== '' ? Math.max(lo, Math.min(hi, n)) : d; };
export const cleanTitle = (v: unknown) => line(v, 40).trimEnd();

function cleanMap(x: unknown): string[] {
  const rows = arr(x).slice(0, L_ROWS).map(r => String(r).slice(0, L_COLS).replace(/[^.#*^>v<]/g, '.')), w = Math.max(L_MIN, ...rows.map(r => r.length));
  while (rows.length < L_MIN) rows.push('');
  let seen = false;
  const out = rows.map(r => [...r.padEnd(w, '.')].map(ch => { if (!'^>v<'.includes(ch)) return ch; if (seen) return '.'; seen = true; return ch; }).join(''));
  if (!seen) out[out.length - 1] = '>' + out[out.length - 1].slice(1);
  return out;
}
export function cleanLevel(x: unknown): LevelData {
  const o = obj(x), mode = pick(o.mode, ['blocks', 'code'] as const, 'blocks');
  const palette = ALL_BLOCKS.filter(b => arr(o.palette).includes(b)), maps = arr(o.maps).slice(0, mode === 'code' ? L_MAPS : 1).map(cleanMap);
  return { mode, theme: pick(o.theme, THEME_IDS, 'meadow'), tutor: pick(o.tutor, CHARS, 'vinc'), task: line(o.task, 160), hint: line(o.hint, 120),
    maps: maps.length ? maps : [blankMap()], palette: palette.includes('step') ? palette : ['step', ...palette], solution: String(o.solution ?? '').replace(/\r/g, '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').slice(0, 3000) };
}
export function cleanStory(x: unknown): StoryData {
  const o = obj(x);
  const scenes = arr(o.scenes).slice(0, S_SCENES).map(v => {
    const s = obj(v), speaker = CHARS.includes(s.speaker as CharId) ? s.speaker as CharId : undefined, fx = FX.some(f => f.id && f.id === s.fx) ? s.fx as Scene['fx'] : undefined;
    const actors = arr(s.actors).slice(0, S_ACTORS).flatMap(w => {
      const a = obj(w), who = a.who as Actor['who'];
      if (!CHARS.includes(who as CharId) && !PROP_LIST.includes(who as Prop)) return [];
      const enter = ENTERS.find(e => e.id && e.id === a.enter)?.id, act = ACTS.find(e => e.id && e.id === a.act)?.id;
      return [{ who, x: int(a.x, 4, 96, 50), y: int(a.y, -8, 60, 4), size: int(a.size, 40, 260, 140), ...(enter ? { enter } : {}), ...(act ? { act } : {}), ...(a.flip ? { flip: true } : {}) } as Actor];
    });
    return { bg: pick(s.bg, THEME_IDS, 'meadow'), caption: line(s.caption, CAPTION), actors, ...(speaker ? { speaker } : {}), ...(fx ? { fx } : {}) };
  });
  return { music: pick(o.music, ['story', ...THEME_IDS], 'story'), scenes: scenes.length ? scenes : [{ bg: 'meadow', caption: '', actors: [] }] };
}
/** The signs of a game's AI: two to four different names. Without them the game has no AI. */
function cleanAi(x: unknown): GameAi | undefined {
  const o = obj(x), signs: string[] = [];
  for (const v of arr(o.signs).slice(0, SIGNS.length)) { const name = line(v, SIGN_NAME).trimEnd(); if (name && !signs.some(s => s.toLowerCase() === name.toLowerCase())) signs.push(name); }
  return signs.length < 2 ? undefined : { mode: pick(o.mode, ['camera', 'draw', 'sound'] as const, 'draw'), signs, sure: int(o.sure, 40, 95, 70), only: o.only === true };
}
export function cleanGame(x: unknown): GameDraft {
  const o = obj(x);
  let hero = false, door = false;
  const rows = Array.from({ length: G_ROWS }, (_, r) => [...String(arr(o.map)[r] ?? '').slice(0, G_COLS).padEnd(G_COLS, '.').replace(/[^.#*HDabc]/g, '.')].map(ch => {
    if (ch === 'H') { if (hero) return '.'; hero = true; } if (ch === 'D') { if (door) return '.'; door = true; } return ch; }).join(''));
  if (!hero) { const r = G_ROWS - 1; rows[r] = 'H' + rows[r].slice(1); }
  const foes: Foe[] = arr(o.foes).slice(0, 3).map(v => { const f = obj(v); return { who: pick(f.who, CHARS, 'glitch'), move: pick(f.move, MOVE_LIST.map(m => m.id), 'sideways'), speed: int(f.speed, 1, 3, 1) as 1 | 2 | 3 }; });
  let placed = 0;
  const map = rows.map(r => r.replace(/[abc]/g, ch => ('abc'.indexOf(ch) < foes.length && placed++ < MAX_FOES ? ch : '.')));
  const ai = cleanAi(o.ai);
  const rules: Rule[] = arr(o.rules).slice(0, MAX_RULES).flatMap(v => {
    const r = obj(v); if (!WHENS.includes(r.when as When) || !DOS.includes(r.do as Do)) return [];
    const when = r.when as When, d = r.do as Do;
    if (isSign(when) ? SIGNS.indexOf(when as 's1') >= (ai?.signs.length ?? 0) : BY_SIGN.includes(d)) return [];
    return [{ when, do: d, ...(when === 'score' ? { at: int(r.at, 1, 999, 50) } : {}), ...(NUMBERED.includes(d) ? { n: d === 'freeze' ? int(r.n, 1, MAX_FREEZE, 3) : int(r.n, 1, 100, 10) } : {}), ...(d === 'say' ? { text: line(r.text, 40) } : {}) }];
  });
  const win = cleanLog(o.win);
  return { theme: pick(o.theme, THEME_IDS, 'meadow'), goal: line(o.goal, 160), hero: pick(o.hero, CHARS, 'vinc'), item: pick(o.item, ITEMS.map(i => i.id), 'spark'), foes, lives: int(o.lives, 1, 5, 3), time: int(o.time, 0, 120, 60), map, rules, ...(ai ? { ai } : {}), ...(win.length && win.length < MAX_LOG ? { win } : {}) };
}
export type StudioData = LevelData | StoryData | GameDraft;
export const cleanData = (kind: Kind, x: unknown): StudioData => (kind === 'level' ? cleanLevel(x) : kind === 'story' ? cleanStory(x) : cleanGame(x));

/* ---------------- checks before sending to the teacher ---------------- */
export function levelResult(d: LevelData, code: string): { passed: boolean; size: number } {
  try {
    if (d.mode === 'blocks') {
      const prog = parseBlocks(code), r = checkBlocks({ kind: 'blocks', maps: d.maps }, prog);
      const used = new Set(code.split('\n').map(l => l.trim().replace(/\(\)|\s.*$/g, '')).filter(Boolean));
      return { passed: r.passed && [...used].every(u => d.palette.includes(u as BlockName)), size: countBlocks(prog) };
    }
    return { passed: checkScript({ kind: 'script', maps: d.maps }, code).passed, size: countLines(code) };
  } catch { return { passed: false, size: 0 }; }
}
export const parOf = (d: LevelData) => levelResult(d, d.solution).size;
export const sparksIn = (maps: string[][]) => maps.map(m => m.join('').split('*').length - 1);

/** Everything a classmate would read. */
export function textsOf(kind: Kind, title: string, data: StudioData): string[] {
  if (kind === 'level') { const d = data as LevelData; return [title, d.task, d.hint, ...d.solution.split('\n').filter(l => l.includes('#'))]; }
  if (kind === 'story') return [title, ...(data as StoryData).scenes.map(s => s.caption)];
  const d = data as GameDraft; return [title, d.goal, ...d.rules.map(r => r.text ?? ''), ...(d.ai?.signs ?? [])];
}

const RUDE = ['fuck', 'shit', 'bitch', 'bastard', 'asshole', 'dick', 'porn', 'sex', 'sexy', 'nude', 'rape', 'slut', 'whore', 'nigger', 'faggot', 'retard', 'kill yourself', 'kys',
  'chutiya', 'chutiye', 'madarchod', 'behenchod', 'bhenchod', 'bhosdike', 'bsdk', 'gandu', 'gaand', 'harami', 'kamina', 'randi', 'lauda', 'lund', 'saala', 'sule', 'boli maga'];
/**
 * A first safety net for children's writing; the teacher is the real check. Returns what to fix, or null.
 * It looks for ways to be contacted (phone numbers, email, links, handles) and rude words.
 */
export function unsafeText(texts: string[]): string | null {
  for (const raw of texts) {
    const t = raw.normalize('NFKC').toLowerCase();
    if (/\S+@\S+\.\S+/.test(t)) return 'Please take out the email address. Never share how to contact you online.';
    if (/(https?:|www\.|\b[a-z0-9-]{2,}\.(com|in|org|net|io|gg|me|co|app)\b)/.test(t)) return 'Please take out the website link.';
    if (/\d{8,}|\d{5}[\s.-]\d{5}|\d{3}[\s.-]\d{3}[\s.-]\d{4}|\d{4}[\s.-]\d{3}[\s.-]\d{3}/.test(t)) return 'Please take out the phone number. Never share your number online.';
    if (/(^|\s)@[a-z0-9_.]{3,}/.test(t) || /\b(insta(gram)?|snap ?chat|whats ?app|discord|telegram)\b/.test(t)) return 'Please take out the account name or chat app. Stay safe online!';
    const words = ' ' + t.replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ') + ' ', spaced = ' ' + t.replace(/[^a-z]+/g, ' ') + ' ';
    if (RUDE.some(w => words.includes(' ' + w + ' ') || spaced.includes(' ' + w + ' '))) return 'One of your words is not kind. Please change it.';
  }
  return null;
}

/** What still has to be done before this can go to the teacher. Empty when it is ready. */
export function notReady(kind: Kind, title: string, data: StudioData): string[] {
  const out: string[] = [];
  if (cleanTitle(title).length < 3) out.push('Give it a name.');
  if (kind === 'level') {
    const d = data as LevelData;
    if (!d.task.trim()) out.push('Tell the player what to do.');
    if (sparksIn(d.maps).some(n => !n)) out.push(d.maps.length > 1 ? 'Put at least one spark on every board.' : 'Put at least one spark on the board.');
    else if (!d.solution.trim() || !levelResult(d, d.solution).passed) out.push('Solve your own level first, so everyone knows it can be done.');
  } else if (kind === 'story') {
    const d = data as StoryData;
    if (d.scenes.length < 2) out.push('Make at least 2 scenes.');
    if (d.scenes.some(s => !s.caption.trim())) out.push('Write what happens in every scene.');
    if (d.scenes.some(s => !s.actors.length)) out.push('Put someone or something in every scene.');
  } else {
    const d = data as GameDraft;
    if (!d.goal.trim()) out.push('Tell the player what to do.');
    if (d.ai && !d.rules.some(r => isSign(r.when))) out.push('Make a rule for one of your AI’s signs, or take the AI out.');
    if (!d.rules.some(r => r.do === 'win')) out.push('Add a rule that lets the player win.');
    else if (!d.win || !replay(d, d.win).won) out.push('Win your own game first, so everyone knows it can be done.');
    if (d.rules.some(r => r.do === 'say' && !r.text?.trim())) out.push('Write the words for your "say" rule.');
  }
  const bad = unsafeText(textsOf(kind, title, data));
  if (bad) out.push(bad);
  return out;
}

/** What a player may receive: never the maker's program or winning moves. */
export function forPlayers(kind: Kind, data: StudioData): StudioData {
  if (kind === 'level') return { ...(data as LevelData), solution: '' };
  if (kind === 'game') { const d = { ...(data as GameDraft) }; delete d.win; return d; }
  return data;
}

export const REACTIONS = [{ id: 'fun', icon: '😄', name: 'Fun' }, { id: 'clever', icon: '🧠', name: 'Clever' }, { id: 'tricky', icon: '🤯', name: 'Tricky' }, { id: 'pretty', icon: '🌈', name: 'Beautiful' }] as const;
export type Reaction = typeof REACTIONS[number]['id'];
export const STATUS_WORD: Record<Status, string> = { draft: 'Not shared yet', sent: 'Waiting for your teacher', live: 'Shared with your class', returned: 'Your teacher sent it back' };
