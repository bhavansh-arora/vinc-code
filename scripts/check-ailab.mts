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
  } else {
    const start = Object.fromEntries(m.rows.map(r => [r.id, r.start])), run = (c: Record<string, number>) => { const it = L.mixItems(m, c), { model } = L.learn(it, it.map(i => i.group), m.groups.length); return { easy: m.easy.map(t => L.runTest(model, t)), hard: m.hard.map(t => L.runTest(model, t)) }; };
    const a = run(start); need(L.overall(a.easy) >= 90, `${m.id}: the first report should look good, got ${L.overall(a.easy)}`); need(Math.min(...a.hard.map(r => r.score)) <= 40, `${m.id}: no surprise: ${a.hard.map(r => r.score)}`);
    const better = { ...start, ...({ sky: { kr: 4, bs: 4 }, unknown: { o: 8 }, gate: { w: 6, c: 6 } } as Record<string, Record<string, number>>)[m.id] }, b = run(better); need(Math.min(...b.hard.map(r => r.score), ...b.easy.map(r => (r.test.n > 5 ? r.score : 100))) >= m.goal, `${m.id}: the fix reaches only ${b.hard.map(r => r.score)}`);
    if (m.budget) { const g = m.budget; need(m.rows.filter(r => r.group === g.group).reduce((s, r) => s + better[r.id], 0) <= g.max, `${m.id}: the fix is over budget`); }
    console.log(m.id, 'start', L.overall(a.easy), '|', a.hard.map(r => `${r.score} (${r.sure}% sure)`).join(' / '), '| fixed', b.hard.map(r => r.score).join(' / '), Date.now() - t0, 'ms');
  }
}
if (!only) {
  need(!missionById('nope') && MISSIONS.every((m, i) => m.n === i + 1 && missionById(m.id) === m && m.id !== OWN.id), 'mission numbers');
  need(A.heard(A.readySound('clap', 1)) && !A.heard(new Float32Array(16000).fill(0.001)), 'silence is not a sound');
  const white = P.pictureFeatures(new Float32Array(32 * 32 * 3).fill(1)); need(white.every(Number.isFinite), 'an empty picture must not break the numbers');
  const same = M.train([{ x: white, y: 0 }, { x: white, y: 1 }], 2); need(Math.abs(M.guess(same.model, white).sure - 0.5) < 0.01, 'two equal pictures: half and half');
}
console.log(bad ? `${bad} problems` : 'AI Lab OK'); process.exit(bad ? 1 : 0);
