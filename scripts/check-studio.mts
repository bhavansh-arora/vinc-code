/**
 * Proves that every Vinc Studio idea and demo creation works: levels are solved by their own program, games are won by
 * a small robot player, and the same moves always give the same result. Also tests the cleaning and safety rules.
 */
const { IDEAS } = await import('../src/data/studioIdeas');
const { DEMO_WORK } = await import('../src/lib/demo-studio');
import type { GameData, GameState, MoveLog } from '../src/lib/gamekit';
const { HERO_STEP, SLOTS, press, replay, startGame, tick } = await import('../src/lib/gamekit');
import type { GameDraft, LevelData } from '../src/lib/studio';
const { cleanData, cleanGame, cleanLevel, levelResult, notReady, unsafeText } = await import('../src/lib/studio');

let bad = 0, n = 0;
const check = (name: string, ok: boolean, extra = '') => { n++; if (!ok) { bad++; console.error('✗', name, extra); } };
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];

/** Walks to the nearest useful square and keeps `far` squares away from anyone who hurts. */
function bot(g: GameData, far: number): MoveLog | null {
  const s = startGame(g), log: MoveLog = [];
  const kind = (slot: string) => { const r = g.rules.filter(x => x.when === slot).map(x => x.do); return r.includes('hurt') || r.includes('lose') || r.includes('minus') ? 'foe' : r.length ? 'friend' : 'none'; };
  while (s.status === 'play') {
    if (s.t - s.moved >= HERO_STEP - 1) {
      const d = think(g, s, kind, far);
      if (d !== null) { press(s, d); press(s, -1); log.push([s.t, d], [s.t, -1]); }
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
    const g = w.data as GameDraft, log = [2, 1, 3, 0].map(f => bot(g, f)).find(Boolean);
    check(w.name + ': can be won', !!log);
    if (log) { const a = replay(g, log), b = replay(cleanGame({ ...g, win: log }), log); check(w.name + ': same moves, same result', a.won && a.score === b.score && a.lives === b.lives); check(w.name + ': ready', !notReady('game', w.title, cleanGame({ ...g, win: log })).length); console.log(`  ${w.title}: won in ${Math.round(a.ticks / 20)} s, ${a.score} points, ${a.lives} of ${g.lives} lives`); }
    check(w.name + ': doing nothing does not count as playing it', w.title === 'Run from Glitch' || !replay(g, []).won);
  }
}
function sort(x: unknown): unknown { return Array.isArray(x) ? x.map(sort) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, sort(v)])) : x; }

// Rubbish in, safe data out.
for (const junk of [null, 5, 'x', [], { maps: [['>>>>>>>>>>>>>>>>>>', '<script>']], map: ['HHH', 'DD', 'abc'], scenes: [{ actors: [{ who: 'evil' }, null, { who: 'vinc', x: 'NaN', size: 1e9 }] }], rules: [{ when: 'x' }, { when: 'item', do: 'points', n: 1e12 }], foes: [{}], solution: {} }]) {
  for (const k of ['level', 'story', 'game'] as const) { let ok = true; try { const a = cleanData(k, junk); ok = JSON.stringify(cleanData(k, a)) === JSON.stringify(a); } catch { ok = false; } check(`junk ${k}`, ok); }
}
const lv = cleanLevel({ maps: [['>>', '^']] }); check('one Vinc only', lv.maps[0].join('').replace(/[^>^v<]/g, '').length === 1);
check('a level with a block that is not offered fails', !levelResult({ ...cleanLevel({ maps: [['>*.', '...', '...']] }), palette: ['turnLeft'] }, 'step()').passed);
check('slots', SLOTS.length === 3);
for (const t of ['call me 9876543210', 'a@b.com', 'www.x.com', 'see vinc.in now', '98765 43210', 'my insta is cool', 'You are a b.i.t.c.h', 'chutiya']) check('blocked: ' + t, !!unsafeText([t]));
for (const t of ['10 9 8 7 6 5 4 3 2 1 blast off!', '3...2...1...', 'Pip has 1000 sparks', 'The class went to Assam', 'Vinc and Loopa are friends.', 'I went home. In the rain I sang.', 'Get 100 200 300 points', 'Shiitake soup', 'Snap! The branch broke']) check('allowed: ' + t, !unsafeText([t]), unsafeText([t]) ?? '');
console.log(bad ? `${bad} of ${n} checks failed` : `Studio: all ${n} checks passed`);
process.exit(bad ? 1 : 0);
