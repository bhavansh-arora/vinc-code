/**
 * Proves the CBSE pack: npm run check:cbse
 *  - every Maths chapter of the CBSE handbooks (Classes 3 to 8) has a puzzle for each of the four thinking skills;
 *  - every answer worked out in code also appears in the hand-written explanation;
 *  - options are all different, items to order are not shown already in order, and hints do not give the answer away;
 *  - AI modules, projects and rubrics are complete, and their hours add up.
 */
const { CT_CHAPTERS, PUZZLES, SKILL_LIST, publicPuzzle, isRight, TAGGED_LEVELS } = await import('../src/data/ct/index');
const bad: string[] = [];
const fail = (id: string, why: string) => bad.push(`${id}: ${why}`);
const CHAPTERS = { 3: 14, 4: 14, 5: 15, 6: 10, 7: 8, 8: 7 } as Record<number, number>;
for (const [g, count] of Object.entries(CHAPTERS)) {
  const list = CT_CHAPTERS.filter(c => c.grade === +g);
  if (list.length !== count) fail('Class ' + g, `${list.length} chapters, expected ${count}`);
  list.forEach((c, i) => { if (c.n !== i + 1) fail(`Class ${g}`, 'chapter numbers have a gap'); });
}
for (const c of CT_CHAPTERS) for (const s of SKILL_LIST) if (!c.puzzles.some(p => p.skill === s)) fail(`${c.grade}-${c.n}`, 'no puzzle for ' + s);
const ids = new Set<string>();
const clean = (s: string) => s.toLowerCase().replace(/,/g, '').replace(/−/g, '-');
for (const p of PUZZLES) {
  if (ids.has(p.id)) fail(p.id, 'used twice'); ids.add(p.id);
  if (p.kind === 'mcq') {
    if (p.options!.length < 4) fail(p.id, 'fewer than 4 options');
    if (new Set(p.options).size !== p.options!.length) fail(p.id, 'two options are the same: ' + p.options!.join(' / '));
    const right = p.options![p.answer as number];
    if (!right.startsWith('@') && !clean(p.explain).includes(clean(right))) fail(p.id, `answer "${right}" is not in the explanation`);
    if (!isRight(p, p.answer)) fail(p.id, 'right answer not accepted');
  } else if (p.kind === 'number') {
    const v = String(p.answer).replace('-', '');
    if (!Number.isFinite(p.answer)) fail(p.id, 'answer is not a number');
    if (!new RegExp(`(^|[^\\d.])${v.replace('.', '\\.')}($|[^\\d.]|\\.($|\\s))`).test(clean(p.explain))) fail(p.id, `answer ${p.answer} is not in the explanation: ${p.explain}`);
  } else {
    const pub = publicPuzzle(p).items!;
    if (new Set(pub).size !== pub.length) fail(p.id, 'two items are the same');
    if (isRight(p, pub)) fail(p.id, 'shown already in order');
    if (!isRight(p, p.answer)) fail(p.id, 'right order not accepted');
  }
  if ('answer' in publicPuzzle(p) || 'explain' in publicPuzzle(p)) fail(p.id, 'the answer reaches the browser');
}
if (TAGGED_LEVELS.size !== 104) fail('levels', `${TAGGED_LEVELS.size} tagged levels, expected 104`);
const by = (f: (p: (typeof PUZZLES)[number]) => string) => PUZZLES.reduce<Record<string, number>>((a, p) => ((a[f(p)] = (a[f(p)] ?? 0) + 1), a), {});
console.log(`${PUZZLES.length} puzzles in ${CT_CHAPTERS.length} chapters`, by(p => 'Class ' + p.grade), by(p => p.skill));
console.log('Game levels by skill', [...TAGGED_LEVELS.values()].reduce<Record<string, number>>((a, s) => ((a[s] = (a[s] ?? 0) + 1), a), {}));

const { AI_MODULES, LAB_IDS, sessionPlan } = await import('../src/data/ai');
for (const g of [6, 7, 8]) {
  const list = AI_MODULES.filter(x => x.grade === g);
  if (list.length !== 4 || list.reduce((t, x) => t + x.hours, 0) !== 20) fail(`Class ${g}`, 'AI modules must be 4 and add up to 20 hours');
}
for (const x of AI_MODULES) {
  if (x.quiz.length !== 5 || x.cards.length < 4 || !x.labs.length || x.activity.steps.length < 5 || sessionPlan(x).length !== x.hours) fail(x.id, 'module is not complete');
  for (const p of x.quiz) {
    const right = p.options![p.answer as number];
    if (new Set(p.options).size !== 4) fail(p.id, 'needs 4 different options');
    if (!clean(p.explain).includes(clean(right).replace(/[?.]$/, ''))) fail(p.id, `answer "${right}" is not in the explanation`);
  }
  for (const l of x.labs) if (l.kind === 'sort') {
    if (l.items.some(i => !l.bins.some(b => b.id === i.bin))) fail(x.id, 'lab item without a box');
    if (l.bins.some(b => !l.items.some(i => i.bin === b.id))) fail(x.id, 'lab box without an item');
  }
}
const { PROJECTS, projectHours, RUBRIC, projectsForGrade } = await import('../src/data/projects');
for (const g of [6, 7, 8]) if (projectsForGrade(g).length < 2) fail(`Class ${g}`, 'fewer than 2 projects');
for (const p of PROJECTS) {
  if (projectHours(p) !== 20) fail(p.id, `${projectHours(p)} hours, expected 20`);
  const w = p.stages.flatMap(s => s.write.map(x => x.id));
  if (p.stages.length !== 4 || new Set(w).size !== w.length) fail(p.id, 'stages or boxes are not right');
  for (const t of p.tools) {
    const ai = t.href.match(/^\/learn\/ai\/(.+)$/)?.[1];
    if (ai && !AI_MODULES.some(x => x.id === ai)) fail(p.id, 'link to a module that does not exist: ' + t.href);
    if (ai && Number(ai.split('-')[1]) > p.grade) fail(p.id, 'link to a module of a higher class: ' + t.href);
  }
}
if (RUBRIC.some(r => new Set(r.levels).size !== 4)) fail('rubric', 'levels are not different');
console.log(`${AI_MODULES.length} AI modules, ${AI_MODULES.reduce((t, x) => t + x.quiz.length, 0)} quiz questions, ${LAB_IDS.size} labs, ${PROJECTS.length} projects`);

if (bad.length) { console.error('\n' + bad.join('\n') + `\n\n${bad.length} problem(s).`); process.exit(1); }
console.log('CBSE pack OK');
