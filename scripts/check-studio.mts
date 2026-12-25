/**
 * Proves that every Vinc Studio idea and demo creation works: levels are solved by their own program, games are won by
 * a small robot player, and the same moves always give the same result. Also tests the cleaning and safety rules.
 */
const { IDEAS } = await import('../src/data/studioIdeas');
const { DEMO_WORK } = await import('../src/lib/demo-studio');
import type { GameData, GameState, MoveLog } from '../src/lib/gamekit';
const { HERO_STEP, SIGN_MOVE, SIGNS, SLOTS, cleanLog, press, replay, startGame, tick } = await import('../src/lib/gamekit');
import type { GameDraft, LevelData } from '../src/lib/studio';
const { cleanData, cleanGame, cleanLevel, levelResult, notReady, textsOf, unsafeText } = await import('../src/lib/studio');

let bad = 0, n = 0;
const check = (name: string, ok: boolean, extra = '') => { n++; if (!ok) { bad++; console.error('✗', name, extra); } };
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];

/** The sign that makes the hero jump, or -1. */
const jumper = (g: GameData) => SIGNS.findIndex(k => g.rules.some(r => r.when === k && r.do === 'jump'));
/** For games without keys: tries signs at random moments until it wins. */
function dice(g: GameData): MoveLog | null {
  const n = g.ai!.signs.length;
  for (let seed = 1; seed < 4000; seed++) {
    let a = seed; const r = () => (a = (a * 16807) % 2147483647) / 2147483647, s = startGame(g), log: MoveLog = [];
    while (s.status === 'play' && s.t < 1500) { if (s.t % 10 === 0 && r() < 0.5) { const k = SIGN_MOVE + Math.floor(r() * n); press(s, k); log.push([s.t, k]); } tick(g, s); }
    if (s.status === 'won') return log;
  }
  return null;
}
/** Walks to the nearest useful square, jumps over walls when the game has a sign for it, and keeps `far` squares away from anyone who hurts. */
function bot(g: GameData, far: number): MoveLog | null {
  const s = startGame(g), log: MoveLog = [];
  const kind = (slot: string) => { const r = g.rules.filter(x => x.when === slot).map(x => x.do); return r.includes('hurt') || r.includes('lose') || r.includes('minus') ? 'foe' : r.length ? 'friend' : 'none'; };
  while (s.status === 'play') {
    if (s.t - s.moved >= HERO_STEP - 1) {
      const d = think(g, s, kind, far);
      if (d !== null && d >= 4 && s.face === d - 4) { const k = SIGN_MOVE + jumper(g); press(s, k); log.push([s.t, k]); }
      else if (d !== null) { press(s, d % 4); press(s, -1); log.push([s.t, d % 4], [s.t, -1]); }
    }
    tick(g, s);
  }
  return s.status === 'won' ? log : null;
}
function think(g: GameData, s: GameState, kind: (s: string) => string, far: number): number | null {
  const foes = s.foes.filter(f => !f.gone && kind(f.slot) === 'foe'), near = (r: number, c: number) => Math.min(99, ...foes.map(f => Math.abs(f.r - r) + Math.abs(f.c - c)));
  const goal = new Set([...s.items, ...s.foes.filter(f => !f.gone && kind(f.slot) === 'friend').map(f => f.r + ',' + f.c)]);
  const open = (r: number, c: number) => { const ch = g.map[r]?.[c]; return ch !== undefined && ch !== '#' && (ch !== 'D' || s.doorOpen); };
  if (s.doorOpen) g.map.forEach((row, r) => { const c = row.indexOf('D'); if (c >= 0) goal.add(r + ',' + c); });
  const seen = new Map<string, number>([[s.r + ',' + s.c, -1]]), list: [number, number, number][] = [[s.r, s.c, -1]];
  for (let i = 0; i < list.length; i++) {
    const [r, c, first] = list[i];
    if (i && goal.has(r + ',' + c)) return first;
    for (let d = 0; d < 4; d++) { const nr = r + DR[d], nc = c + DC[d], k = nr + ',' + nc; if (open(nr, nc) && !seen.has(k) && near(nr, nc) > far) { seen.set(k, d); list.push([nr, nc, first < 0 ? d : first]); } }
    // Over a wall: first walk into it (that turns the hero), then jump.
    if (jumper(g) >= 0) for (let d = 0; d < 4; d++) { const nr = r + 2 * DR[d], nc = c + 2 * DC[d], k = nr + ',' + nc; if (!open(r + DR[d], c + DC[d]) && open(nr, nc) && !seen.has(k) && near(nr, nc) > far) { seen.set(k, d); list.push([nr, nc, first < 0 ? d + 4 : first]); } }
  }
  let best: number | null = null, score = near(s.r, s.c);
  for (let d = 0; d < 4; d++) { const nr = s.r + DR[d], nc = s.c + DC[d]; if (open(nr, nc) && near(nr, nc) > score) { score = near(nr, nc); best = d; } }
  return best;
}

const all = [...Object.values(IDEAS).flat().map(i => ({ name: 'idea ' + i.id, kind: i.kind, title: i.title, data: i.data, demo: false })), ...DEMO_WORK.map(w => ({ name: 'demo ' + w.title, kind: w.kind, title: w.title, data: w.data, demo: true }))];
for (const w of all) {
  check(w.name + ': cleaning keeps it', JSON.stringify(sort(cleanData(w.kind, w.data))) === JSON.stringify(sort(w.data)), JSON.stringify(cleanData(w.kind, w.data)));
  if (w.kind === 'level') { const d = w.data as LevelData; check(w.name + ': solved', levelResult(d, d.solution).passed); check(w.name + ': an empty program does not pass', !levelResult(d, '').passed); check(w.name + ': ready', !notReady('level', w.title, d).length, notReady('level', w.title, d).join()); }
  if (w.kind === 'story' && w.demo) check(w.name + ': ready', !notReady('story', w.title, w.data).length, notReady('story', w.title, w.data).join());
  if (w.kind === 'game') {
    const g = w.data as GameDraft, log = g.ai?.only ? dice(g) : [2, 1, 3, 0].map(f => bot(g, f)).find(Boolean);
    check(w.name + ': can be won', !!log);
    if (log) { const a = replay(g, log), b = replay(cleanGame({ ...g, win: log }), log); check(w.name + ': same moves, same result', a.won && a.score === b.score && a.lives === b.lives); check(w.name + ': ready', !notReady('game', w.title, cleanGame({ ...g, win: log })).length); console.log(`  ${w.title}: won in ${Math.round(a.ticks / 20)} s, ${a.score} points, ${a.lives} of ${g.lives} lives`); }
    check(w.name + ': doing nothing does not count as playing it', w.title === 'Run from Glitch' || !replay(g, []).won);
  }
}
function sort(x: unknown): unknown { return Array.isArray(x) ? x.map(sort) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, sort(v)])) : x; }

// Games with an AI: the signs are names only, moves by signs can be played again, and old games stay as they were.
const pen = DEMO_WORK.find(w => w.title === 'Magic pen')!.data as GameDraft, ai = pen.ai!;
check('without the AI its rules go too', !cleanGame({ ...pen, ai: undefined }).rules.some(r => r.when.startsWith('s') && r.when !== 'score') && !('ai' in cleanGame({ ...pen, ai: undefined })));
check('one sign is not enough', !cleanGame({ ...pen, ai: { ...ai, signs: ['Circle', ' circle ', ''] } }).ai);
check('four signs at most, short names', (a => a!.signs.length === 4 && a!.signs.every(s => s.length <= 18))(cleanGame({ ...pen, ai: { ...ai, signs: ['a'.repeat(90), 'b', 'c', 'd', 'e'] } }).ai));
check('nothing but names is kept', JSON.stringify(Object.keys(cleanGame({ ...pen, ai: { ...ai, model: [1], examples: ['photo'] } }).ai!).sort()) === '["mode","only","signs","sure"]');
check('a rule for a sign that is not there goes', !cleanGame({ ...pen, rules: [{ when: 's4', do: 'jump' }] }).rules.length);
check('walking needs a sign', !cleanGame({ ...pen, rules: [{ when: 'item', do: 'up' }] }).rules.length && cleanGame({ ...pen, rules: [{ when: 's1', do: 'up' }] }).rules.length === 1);
check('names are checked like all words', textsOf('game', 'x', pen).includes('Zigzag') && !!unsafeText(textsOf('game', 'x', { ...pen, ai: { ...ai, signs: ['9876543210', 'b'] } })));
check('an AI without a rule is not ready', notReady('game', 'x', { ...pen, rules: pen.rules.slice(2) }).some(t => t.includes('AI')));
check('the move log keeps signs and drops rubbish', JSON.stringify(cleanLog([[1, 10], [2, 13], [3, 14], [4, 9], [5, 4], [6, -1]])) === '[[1,10],[2,13],[6,-1]]');
const run = (g: GameDraft, log: MoveLog, ticks: number) => { const s = startGame(g); let i = 0; while (s.t < ticks && s.status === 'play') { while (i < log.length && log[i][0] <= s.t) press(s, log[i++][1]); tick(g, s); } return s; };
const flat = (rules: GameDraft['rules'], map: string[], only = false): GameDraft => ({ ...pen, foes: [{ who: 'glitch', move: 'sideways', speed: 3 }], rules, map: [...map, ...Array(8 - map.length).fill('............')], ai: { ...ai, only } });
check('a sign walks to the wall', run(flat([{ when: 's1', do: 'right' }], ['H...#.......']), [[0, 10]], 60).c === 3);
check('another sign stops', run(flat([{ when: 's1', do: 'right' }, { when: 's2', do: 'stop' }], ['H...........']), [[0, 10], [9, 11]], 60).c === 3);
check('jump goes over a wall, not into one', run(flat([{ when: 's1', do: 'jump' }], ['H#..........']), [[0, 10]], 9).c === 2 && run(flat([{ when: 's1', do: 'jump' }], ['H.#.........']), [[0, 10]], 9).c === 0 && run(flat([{ when: 's1', do: 'jump' }], ['.H........D.', '...........H']), [[0, 10]], 9).c >= 1);
check('jumping onto things cannot go round for ever', run(flat([{ when: 's1', do: 'jump' }, { when: 'item', do: 'jump' }], ['H.*.*.*.*...']), [[0, 10]], 9).c === 2);
check('freezing stops the others', (g => run(g, [[0, 10]], 40).foes[0].c === 5 && run(g, [], 40).foes[0].c !== 5)(flat([{ when: 's1', do: 'freeze', n: 3 }], ['H...........', '.....a......'])));
check('the same sign rests for a moment', run(flat([{ when: 's1', do: 'points', n: 1 }], ['H...........']), [[0, 10], [2, 10], [4, 10], [20, 10]], 40).score === 2);
check('without keys only signs count', run(flat([{ when: 's1', do: 'right' }], ['H...........'], true), [[0, 1]], 40).c === 0 && run(flat([{ when: 's1', do: 'right' }], ['H...........']), [[0, 1]], 40).c > 0);

// Rubbish in, safe data out.
for (const junk of [null, 5, 'x', [], { maps: [['>>>>>>>>>>>>>>>>>>', '<script>']], map: ['HHH', 'DD', 'abc'], scenes: [{ actors: [{ who: 'evil' }, null, { who: 'vinc', x: 'NaN', size: 1e9 }] }], ai: { signs: [{}, null, 'A', 7], sure: 'x', mode: 'evil' }, rules: [{ when: 'x' }, { when: 's9', do: 'jump' }, { when: 's2', do: 'freeze', n: 1e9 }, { when: 'item', do: 'points', n: 1e12 }], foes: [{}], solution: {} }]) {
  for (const k of ['level', 'story', 'game'] as const) { let ok = true; try { const a = cleanData(k, junk); ok = JSON.stringify(cleanData(k, a)) === JSON.stringify(a); } catch { ok = false; } check(`junk ${k}`, ok); }
}
const lv = cleanLevel({ maps: [['>>', '^']] }); check('one Vinc only', lv.maps[0].join('').replace(/[^>^v<]/g, '').length === 1);
check('a level with a block that is not offered fails', !levelResult({ ...cleanLevel({ maps: [['>*.', '...', '...']] }), palette: ['turnLeft'] }, 'step()').passed);
check('slots', SLOTS.length === 3);
for (const t of ['call me 9876543210', 'a@b.com', 'www.x.com', 'see vinc.in now', '98765 43210', 'my insta is cool', 'You are a b.i.t.c.h', 'chutiya']) check('blocked: ' + t, !!unsafeText([t]));
for (const t of ['10 9 8 7 6 5 4 3 2 1 blast off!', '3...2...1...', 'Pip has 1000 sparks', 'The class went to Assam', 'Vinc and Loopa are friends.', 'I went home. In the rain I sang.', 'Get 100 200 300 points', 'Shiitake soup', 'Snap! The branch broke']) check('allowed: ' + t, !unsafeText([t]), unsafeText([t]) ?? '');
console.log(bad ? `${bad} of ${n} checks failed` : `Studio: all ${n} checks passed`);
process.exit(bad ? 1 : 0);
