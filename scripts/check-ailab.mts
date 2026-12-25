/** Trains every mission of the AI Lab the way a student would, and checks that each one teaches what it promises. */
const { MISSIONS, missionById, OWN } = await import('../src/data/ailab'), L = await import('../src/lib/ailab/missions'), A = await import('../src/lib/ailab/sound'), M = await import('../src/lib/ailab/model'), P = await import('../src/lib/ailab/picture');
let bad = 0; const need = (ok: boolean, what: string) => { if (!ok) { bad++; console.log('FAIL', what); } };
const only = process.argv[2];
for (const m of MISSIONS.filter(x => !only || x.id === only)) {
  const t0 = Date.now(), text = JSON.stringify(m); need(!/[\u2013\u2014]/.test(text), `${m.id}: long dash in the text`); need(m.check.wrong.length === 3, `${m.id}: three wrong answers`); need(new Set([m.check.right, ...m.check.wrong]).size === 4, `${m.id}: answers repeat`);
  if (m.kind === 'label') {
    const { items, start } = L.labelItems(m), truth = items.map(i => i.group), score = (l: number[]) => m.tests.map(t => L.runTest(L.learn(items, l, m.groups.length).model, t).score), good = score(truth);
    need(Math.min(...good) >= m.goal, `${m.id}: right labels reach only ${good}`);
    if (m.wrong) { const s = score(start); need(start.filter((l, i) => l !== truth[i]).length === m.wrong, `${m.id}: number of wrong labels`); need(Math.min(...s) <= 80, `${m.id}: wrong labels do no harm: ${s}`); const one = truth.map((t, i) => (i === start.findIndex((l, k) => l !== truth[k]) ? 1 - t : t)); console.log(m.id, 'one wrong left', score(one).join('/')); console.log(m.id, 'start', s.join('/')); }
    else { const flip = truth.map(t => (t + 1) % m.groups.length); need(Math.max(...score(flip)) < 30, `${m.id}: swapped labels should fail`); need(start.every(l => l === -1), `${m.id}: labels must start empty`); }
    console.log(m.id, 'right labels', good.join('/'), Date.now() - t0, 'ms');
  } else if (m.kind === 'line') {
    const it = L.mixItems(m, Object.fromEntries(m.rows.map(r => [r.id, r.start]))), res = m.tests.map(t => L.runTest(L.learn(it, it.map(i => i.group), m.groups.length).model, t)), at = (line: number) => L.ringAt(res, m.watch, line), first = at(m.start), good = Array.from({ length: 19 }, (_, i) => 5 + i * 5).filter(x => !at(x).missed && at(x).falsely <= m.most), n = m.tests.reduce((s, t) => s + t.n, 0), wrong = first.missed + first.falsely;
    need(first.missed >= 2, `${m.id}: nothing missed at the start`); need(m.easySay.startsWith(`${n - wrong} of ${n} photos right, that is ${Math.round((n - wrong) / n * 100)}%`) && wrong === 3, `${m.id}: the text does not fit the first report: ${n - wrong} of ${n}`); need(good.length >= 3, `${m.id}: too few good places for the line: ${good}`); need(!at(5).missed && at(5).falsely > m.most, `${m.id}: ringing always costs nothing`);
    console.log(m.id, [90, 50, 30, 20, 10, 5].map(x => `${x}%: ${at(x).missed} missed, ${at(x).falsely} false`).join(' | '), '| good', good.join(' '), Date.now() - t0, 'ms');
  } else if (m.kind === 'sort') {
    const it = L.sortItems(m), kinds = m.groups.length, go = (at: 'colour' | 'shape', k: number) => L.sortBoxes(it, at, k), pass = (at: 'colour' | 'shape', k: number) => { const r = go(at, k); return r.pure && r.whole; };
    need(pass('shape', kinds), `${m.id}: shapes do not sort the toys`); for (const k of [2, 3, 4]) { need(!pass('colour', k), `${m.id}: colours already sort the toys`); if (k !== kinds) need(!pass('shape', k), `${m.id}: the number of boxes does not matter`); }
    const c = go('colour', 2), cloth = (i: number) => it[i].seed % 2; need([0, 1].every(b => new Set(c.box.flatMap((x, i) => (x === b ? [cloth(i)] : []))).size === 1), `${m.id}: colours should sort the cloths`); need(!go('shape', 2).pure && go('shape', 2).whole, `${m.id}: two boxes keep each kind together`); need(go('shape', 4).pure, `${m.id}: four boxes are still pure`);
    console.log(m.id, 'OK', Date.now() - t0, 'ms');
  } else {
    const start = Object.fromEntries(m.rows.map(r => [r.id, r.start])), run = (c: Record<string, number>) => { const it = L.mixItems(m, c), { model } = L.learn(it, it.map(i => i.group), m.groups.length); return { easy: m.easy.map(t => L.runTest(model, t)), hard: m.hard.map(t => L.runTest(model, t)) }; };
    const a = run(start); need(L.overall(a.easy) >= 90, `${m.id}: the first report should look good, got ${L.overall(a.easy)}`); need(Math.min(...a.hard.map(r => r.score)) <= (m.id === 'exam' ? 75 : 40), `${m.id}: no surprise: ${a.hard.map(r => r.score)}`);
    const better = { ...start, ...({ sky: { kr: 4, bs: 4 }, unknown: { o: 8 }, gate: { w: 6, c: 6 }, exam: { c: 12, d: 12 }, noise: { nb: 4, nc: 4 } } as Record<string, Record<string, number>>)[m.id] }, b = run(better); need(Math.min(...b.hard.map(r => r.score), ...b.easy.map(r => (r.test.n > 5 ? r.score : 100))) >= m.goal, `${m.id}: the fix reaches only ${b.hard.map(r => r.score)}`);
    if (m.budget) { const g = m.budget; need(m.rows.filter(r => r.group === g.group).reduce((s, r) => s + better[r.id], 0) <= g.max, `${m.id}: the fix is over budget`); }
    console.log(m.id, 'start', L.overall(a.easy), '|', a.hard.map(r => `${r.score} (${r.sure}% sure)`).join(' / '), '| fixed', b.hard.map(r => r.score).join(' / '), Date.now() - t0, 'ms');
  }
}
if (!only) {
  need(!missionById('nope') && MISSIONS.every((m, i) => m.n === i + 1 && missionById(m.id) === m && m.id !== OWN.id), 'mission numbers');
  need(MISSIONS.length === 10, 'ten missions (texts on the landing page, the demo and the README say ten)');
  need(A.heard(A.readySound('clap', 1)) && !A.heard(new Float32Array(16000).fill(0.001)), 'silence is not a sound');
  const white = P.pictureFeatures(new Float32Array(32 * 32 * 3).fill(1)); need(white.every(Number.isFinite), 'an empty picture must not break the numbers');
  const same = M.train([{ x: white, y: 0 }, { x: white, y: 1 }], 2); need(Math.abs(M.guess(same.model, white).sure - 0.5) < 0.01, 'two equal pictures: half and half');
}
// Signs in Vinc Studio games: the ear finds each sound in a noisy room, and a sign counts once.
if (!only) {
  const S = await import('../src/lib/ailab/senses'), names = ['Clap', 'Whistle', 'Drum'], kinds = ['clap', 'whistle', 'drum'] as const, ex = (k: number, seed: number) => { const pcm = A.readySound(kinds[k], seed); return { pcm, x: A.soundFeatures(A.soundPicture(pcm)) }; };
  const kept = { name: 'Band', mode: 'sound' as const, groups: names.map((name, k) => ({ name, list: Array.from({ length: 6 }, (_, i) => ex(k, i + 1)) })) }, signs = [' whistle', 'Clap'], brain = S.brainOf(kept, signs);
  need(brain.signs.join() === '1,0,-1', 'signs are found by name'); need(S.knows(kept, signs) && !S.knows(kept, ['Clap', 'Bell']) && !S.knows({ groups: kept.groups.map(g => ({ ...g, list: g.list.slice(0, 4) })) }, signs), 'which AI knows a game');
  need(S.signsOf({ groups: [...kept.groups, { name: ' nothing', list: kept.groups[0].list }] }).join() === names.join() && !S.signsOf({ groups: [{ name: '', list: kept.groups[0].list }, kept.groups[1]] }).length, 'which groups can be signs');
  const order = Array.from({ length: 24 }, (_, i) => (i * 5 + Math.floor(i / 3)) % 3);
  for (const [room, least] of [[0.004, 23], [0.02, 21]]) {
    const r = M.mulberry(9), gap = A.RATE * 0.6, all: number[] = []; for (const [i, k] of order.entries()) { for (let n = 0; n < gap; n++) all.push(0); all.push(...A.readySound(kinds[k], 100 + i)); } for (let n = 0; n < gap * 2; n++) all.push(0);
    const pcm = Float32Array.from(all, v => v + (r() * 2 - 1) * room), ear = new S.Ear(A.RATE), said: number[] = []; let late = 0;
    for (let at = 0; at + 170 <= pcm.length; at += 170) { const got = ear.hear(pcm.slice(at, at + 170)); if (got) { said.push(M.guess(brain.model, A.soundFeatures(A.soundPicture(got))).best); late = Math.max(late, got.length / A.RATE); } }
    const right = said.filter((s, i) => s === order[i]).length; console.log(`ear, room ${room}: ${said.length} sounds of ${order.length}, ${right} right`); need(said.length === order.length && right >= least && late < 1.1, `the ear in a room of ${room}: heard ${said.length}, right ${right}`);
  }
  const hum = new S.Ear(A.RATE); let alarms = 0; for (let i = 0; i < 1200; i++) if (hum.hear(Float32Array.from({ length: 170 }, (_, n) => Math.sin(n / 3) * 0.12))) alarms++; need(alarms <= 2, `a steady hum is not a sound every second: ${alarms}`);
  const st = new S.Steady(0.7), look = (best: number, sure: number, n: number) => Array.from({ length: n }, () => st.see({ best, sure, all: [] })).filter(v => v !== null);
  need(look(0, 0.9, 10).join() === '0' && look(1, 0.9, 2).length === 0 && look(0, 0.9, 10).length === 0 && look(0, 0.5, 4).length === 0 && look(0, 0.9, 4).join() === '0' && look(1, 0.95, 3).join() === '1', 'a sign counts once, and again after something else');
}
console.log(bad ? `${bad} problems` : 'AI Lab OK'); process.exit(bad ? 1 : 0);
