/**
 * Proves the extra steps of every level (predict, build, change) and every daily practice question.
 * Board programs run in the game's own engines; Python runs with python3 and the lesson harness.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const S = await import('../src/lib/steps');
const { PY_STEPS } = await import('../src/data/steps/python');
const { BOARD_CHANGES } = await import('../src/data/steps/boards');
const { ALL_STEP_LEVELS, conceptOf, CONCEPT_LIST } = await import('../src/data/steps/concepts');
const { BRIDGE } = await import('../src/data/bridge');
const { playLevel } = await import('../src/data/play');
const { checkScript, countLines } = await import('../src/lib/vincscript');
const { checkBlocks, parseBlocks, blocksToText } = await import('../src/lib/blocks');
const { hasDashes } = { hasDashes: (t: string) => /\u2014/.test(t) };
const show = process.argv.includes('--show');

let bad = 0;
/** Levels before jump is taught. */
const EARLY = /^(3-L|4-L[1-6]$|br-[1-5]$|adv-1-|adv-2-[1-5]$)/;
const fail = (id: string, msg: string) => { bad++; console.log('✗', id, msg); };
const py: { id: string; code: string; check: unknown; pass: boolean }[] = [], ask: { id: string; code: string; inputs: unknown[]; want: string; others: string[] }[] = [];
const count = { predict: 0, order: 0, change: 0, practice: 0 };
const cells = (m: string[]) => new Set(m.map(r => r.length)).size === 1 && m.join('').replace(/[^\^>v<]/g, '').length === 1;

for (const l of BRIDGE) {
  const r = checkScript(l.check, l.solution);
  if (!r.passed) fail(l.id, 'solution fails: ' + (r.error ?? r.missing));
  if (l.starter && !l.starter.includes('___') && checkScript(l.check, l.starter).passed) fail(l.id, 'starter already passes');
  if (l.mode === 'fill') {
    const gaps = l.blanks!.code.split('___').length - 1; if (gaps !== l.blanks!.choices.length) fail(l.id, 'gaps and choices do not match');
    const all = l.blanks!.choices.reduce<string[][]>((acc, c) => acc.flatMap(a => c.map(x => [...a, x])), [[]]).map(a => { let i = 0; return l.blanks!.code.replace(/___/g, () => a[i++]); });
    if (all.filter(c => checkScript(l.check, c).passed).length !== 1) fail(l.id, 'exactly one way to fill the gaps must work');
  }
  void countLines;
}
for (const id of ALL_STEP_LEVELS) {
  const src = S.stepLevel(id)!, c = conceptOf(id);
  if (!c) fail(id, 'has no concept');
  const p = S.predictOf(id);
  if (!p) fail(id, 'has no predict step');
  else {
    count.predict++;
    if (p.pub.kind === 'tap') {
      const [r, cc] = p.answer as [number, number], [r0, c0] = S.startCell(p.pub.map);
      if (!cells(p.pub.map)) fail(id, 'predict board is not right');
      if (show) console.log('predict', id, p.pub.code.replace(/\n/g, ' | '), '→', r, cc, r === r0 && cc === c0 ? '(stays)' : '', p.why);
      if (p.pub.code.trim() === src.solution.trim()) fail(id, 'the predict step shows the answer');
    }
  }
  if (EARLY.test(id)) {
    const seen = [p?.pub, S.orderOf(id)?.pool, S.changeOf(id), ...S.practiceKeys(id).map(k => S.practiceQuestion(k)?.pub)];
    if (seen.some(x => /jump/.test(JSON.stringify(x ?? '')))) fail(id, 'uses jump before it is taught');
  }
  const o = S.orderOf(id);
  if (o) {
    count.order++;
    if (o.maps.some(m => !cells(m))) fail(id, 'order board is not right');
    const code = o.solution;
    if (o.lang === 'python') py.push({ id: id + ' order', code, check: o.check, pass: true });
    else if (!S.checkStep(id, 'order', code, false)) fail(id, 'the order solution fails');
    if (o.pool.length !== o.count + o.extra) fail(id, 'wrong number of lines');
    if (show) console.log('order', id, o.count, '+', o.extra, JSON.stringify(o.pool.filter(l => !code.split('\n').includes(l))));
  } else if (show) console.log('order', id, 'none');
  const ch = S.changeOf(id);
  if (ch) {
    count.change++;
    if (hasDashes(ch.say)) fail(id, 'long dash in text');
    if (ch.maps.some(m => !cells(m))) fail(id, 'change board is not right');
    if (ch.lang === 'python') { py.push({ id: id + ' change', code: ch.solution, check: ch.check, pass: true }, { id: id + ' change (old program)', code: src.solution, check: ch.check, pass: false }); }
    else {
      const run = (code: string) => ch.lang === 'blocks' ? checkBlocks({ kind: 'blocks', maps: ch.maps, require: ch.require as never }, parseBlocks(code)) : checkScript({ kind: 'script', maps: ch.maps, require: ch.require as never }, code);
      const r = run(ch.solution); if (!r.passed) fail(id, 'change solution fails: ' + (r.error ?? '') + r.missing);
      if (run(src.solution).passed) fail(id, 'the old program already solves the change');
      const have = playLevel(id); if (have?.kind === 'junior') { const pal = have.lesson.palette as string[]; (ch.solution.match(/step|turnLeft|turnRight|jump|repeat/g) ?? []).forEach(b => { if (!pal.includes(b)) fail(id, `change needs ${b}, which is not among the blocks of this level`); }); }
      if (ch.lang === 'blocks' && blocksToText(parseBlocks(ch.solution)) !== ch.solution.trim()) fail(id, 'change solution is not tidy');
    }
  } else if (id !== '8-L7' || BOARD_CHANGES[id]) fail(id, 'has no change step');
  const keys = S.practiceKeys(id);
  if (!keys.length) { if (show) console.log('practice', id, 'none'); }
  const seen = new Set<string>();
  for (const k of keys) {
    const a = S.practiceQuestion(k); if (!a) { fail(k, 'no question'); continue; }
    count.practice++;
    if (a.pub.kind === 'gap') {
      const ok = a.pub.options.filter(x => S.runBoard(a.pub.lang, (a.pub as { map: string[] }).map, a.pub.code.replace('___', x))?.ok);
      if (ok.length !== 1 || ok[0] !== a.pub.options[a.answer as number]) fail(k, 'choices that work: ' + ok.join());
      if (new Set(a.pub.options).size !== a.pub.options.length) fail(k, 'same choice twice');
    }
    seen.add(a.pub.code + ('map' in a.pub ? a.pub.map.join('/') : ''));
  }
}
for (const [id, s] of Object.entries(PY_STEPS)) s.q.forEach((q, i) => {
  if (new Set(q[1]).size !== q[1].length || q[1].length < 4) fail(id, `question ${i + 1} needs four different choices`);
  if (hasDashes(q[2])) fail(id, 'long dash in text');
  ask.push({ id: `${id} question ${i + 1}`, code: q[0], inputs: q[3] ?? [], want: q[1][0], others: q[1].slice(1) });
});
for (const c of CONCEPT_LIST) { const n = ALL_STEP_LEVELS.filter(id => conceptOf(id) === c).flatMap(S.practiceKeys).length; if (n < 2) fail(c, `only ${n} practice questions`); else if (show) console.log('concept', c, n); }
const file = path.join(os.tmpdir(), 'vinc-steps.json');
fs.writeFileSync(file, JSON.stringify({ py, ask }));
try { execFileSync('python3', [path.join(import.meta.dirname, 'verify_steps.py'), file], { stdio: 'inherit' }); } catch { bad++; }
console.log(`${ALL_STEP_LEVELS.length} levels: ${count.predict} predict, ${count.order} build, ${count.change} change steps; ${count.practice} practice questions`);
if (bad) { console.log(`\n${bad} problem(s)`); process.exit(1); }
console.log('All steps OK');
