/** Proves the Teacher kit: a full plan for every lesson, activities, worksheets, and exit answers that can be run with python3. */
import { execFileSync } from 'node:child_process';
const { LESSONS } = await import('../src/data/lessons');
const { ACTIVITIES, activityById } = await import('../src/data/teach/activities');
const { PLANS } = await import('../src/data/teach/plans');
const { PARTS, planFor, worksheetFor, sheetCode } = await import('../src/lib/teach');
const { runOnBoard, parseBlocks } = await import('../src/lib/blocks');
const bad: string[] = [], fail = (w: string, m: string) => bad.push(`${w}: ${m}`);
const plain = (w: string, o: unknown) => { if (/\u2014|\u2013/.test(JSON.stringify(o))) fail(w, 'has a long dash'); };

if (PARTS.reduce((t, p) => t + p.minutes, 0) !== 40) fail('parts', 'do not add up to 40 minutes');
for (const id of Object.keys(PLANS)) if (!LESSONS.some(l => l.id === id)) fail(id, 'plan for a lesson that does not exist');
let q = 0;
for (const l of LESSONS) {
  const p = planFor(l.id); if (!p) { fail(l.id, 'no plan'); continue; }
  const n = p.notes; plain(l.id, n);
  if (!p.activity) { fail(l.id, 'warm-up does not exist: ' + n.warm); continue; }
  if (p.activity.grade > l.grade) fail(l.id, 'warm-up is for a higher class');
  if (!p.predict) fail(l.id, 'no predict question');
  if (n.words.length < 2 || n.exit.some(x => !x) || !n.say || !n.see || !n.talk || !n.twist) fail(l.id, 'something is missing');
  if (/^[A-Z]/.test(n.can) && !/^(Python|Vinc)/.test(n.can)) fail(l.id, '"can" starts with a capital letter');
  if (/\.$/.test(n.can)) fail(l.id, '"can" ends with a full stop');
  const seen = new Set<string>();
  for (let v = 1; v <= 4; v++) {
    const w = worksheetFor(l.id, v); q += w.length;
    if (w.length < 4) fail(l.id, `version ${v} has only ${w.length} questions`);
    if (w.some(x => !x.answer || /undefined/.test(x.answer))) fail(l.id, 'worksheet answer missing');
    if (JSON.stringify(w) !== JSON.stringify(worksheetFor(l.id, v))) fail(l.id, 'worksheet is not the same twice');
    if (w.some(x => JSON.stringify(x.pub).includes('"answer"'))) fail(l.id, 'answer inside a question');
    seen.add(JSON.stringify(w.map(x => x.pub)));
  }
  if (seen.size < 2) fail(l.id, 'all worksheet versions are the same');
  if (new Set([1, 2, 3, 4].map(v => sheetCode(l.id, v))).size !== 4) fail(l.id, 'worksheet codes repeat');
}
if (new Set(ACTIVITIES.map(a => a.id)).size !== ACTIVITIES.length) fail('activities', 'an id is used twice');
for (const a of ACTIVITIES) {
  plain(a.id, a);
  if (a.steps.length < 3 || a.ask.length < 2 || !a.need.length || !a.harder || !a.idea) fail(a.id, 'something is missing');
  if (!Object.values(PLANS).some(p => activityById(p.warm)?.id === a.id)) fail(a.id, 'no lesson uses this activity');
}
/* Exit answers that a computer can check. */
const py: [string, string, string][] = [
  ['5-L8', 'True and False', 'False'], ['6-L2', '(lambda a: a + 1)(4)', '5'], ['6-L4', '"2" + "3"', "'23'"], ['6-L5', '(14 // 4, 14 % 4)', '(3, 2)'], ['6-L6', '1 + 4', '5'], ['6-L7', 'int("10") + 1', '11'], ['6-L8', '5 >= 5', 'True'],
  ['7-L4', '(lambda f: f(f(3)))(lambda n: n + 1)', '5'], ['7-L6', '(lambda h: (h(), h(5)))(lambda n=2: n * 10)', '(20, 50)'], ['7-L7', '2 * (3 + 4)', '14'], ['7-L8', '(lambda a, b: a - b)(3, 10)', '-7'], ['7-L9', 'list(range(1, 4))', '[1, 2, 3]'],
  ['8-L1', '[5, 8, 2][1]', '8'], ['8-L2', 'sum([2, 3, 4])', '9'], ['8-L4', '[i for i in range(4) if i not in range(1, 4)]', '[0]'], ['8-L5', 'sorted([3, 9, 5], reverse=True)[:2]', '[9, 5]'], ['8-L6', '{"a": 1}.get("b", 0)', '0'], ['8-L9', '8 / 10 * 100', '80.0'], ['8-L11', '"bottle" in "plastic bottle"', 'True'], ['8-L12', 'len([]) == 0', 'True']
];
const out = execFileSync('python3', ['-I', '-c', py.map(([, e]) => `print(repr(${e}))`).join('\n')], { encoding: 'utf8' }).trim().split('\n');
py.forEach(([id, e, want], i) => { if (out[i] !== want) fail(id, `${e} is ${out[i]}, not ${want}`); });
const strip = (s: string) => s.replace(/[^0-9A-Za-z[\],-]/g, '');
for (const [id, , want] of py) { const parts = (want.match(/-?\d+(?=\.0$)|-?\d+|True|False/g) ?? []).filter(x => x !== '0' || !['8-L9'].includes(id)); if (!parts.some(x => strip(PLANS[id].exit[1]).toLowerCase().includes(x.toLowerCase()) || /yes|int\(/i.test(PLANS[id].exit[1]))) fail(id, `exit answer "${PLANS[id].exit[1]}" does not say ${want}`); }
/* Board counts. */
const moves = (code: string) => { const wide = '>' + '.'.repeat(14), r = runOnBoard([...Array(14).fill('.'.repeat(15)), wide], parseBlocks(code)); return r.trace.filter(t => t.a === 'step').length + 2 * r.trace.filter(t => t.a === 'jump').length; };
for (const [id, code, want] of [['4-L1', 'repeat 6:\n  step()', 6], ['4-L3', 'repeat 4:\n  step()\n  step()\n  turnLeft()', 8], ['4-L7', 'jump()\njump()', 4], ['4-L8', 'repeat 3:\n  step()\n  jump()', 9], ['4-L10', 'repeat 4:\n  repeat 3:\n    step()\n  turnLeft()', 12]] as [string, string, number][]) {
  const m = moves(code); if (m !== want || !PLANS[id].exit[1].includes(String(want))) fail(id, `the board says ${m}, the exit answer says "${PLANS[id].exit[1]}"`);
}
console.log(`${LESSONS.length} plans, ${ACTIVITIES.length} activities, ${LESSONS.length * 4} worksheets with ${q} questions, ${py.length + 5} exit answers proved`);
if (bad.length) { console.error('\n' + bad.join('\n') + `\n\n${bad.length} problem(s).`); process.exit(1); }
console.log('Teacher kit OK');
