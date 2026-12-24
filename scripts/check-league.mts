/** Makes three years of weekly challenges for every class, solves each one, and tests the calendar and the points. */
const C = await import('../src/lib/league/challenge'), R = await import('../src/lib/league/rules'), { blocksToPython } = await import('../src/lib/steps-kit'), B = await import('../src/lib/blocks');
let bad = 0; const need = (ok: unknown, what: string) => { if (!ok) { bad++; if (bad < 25) console.log('FAIL', what); } };
const seen = new Map<string, number>(), topics: Record<string, number> = {}; let qs = 0, boards = 0, slow = 0;
for (let g = 3; g <= 8; g++) for (let w = 20; w < 20 + 156; w++) {
  const week = R.weekAt(w), id = `${week} class ${g}`, t0 = performance.now(), c = C.challenge(week, g); slow = Math.max(slow, performance.now() - t0);
  need(c.questions.length === 5 && c.boards.length === 3, `${id}: size`); need(new Set(c.questions.map(q => q.topic)).size === 5, `${id}: topics repeat`);
  for (const q of c.questions) {
    qs++; topics[q.topic] = (topics[q.topic] ?? 0) + 1; const text = q.ask + q.why; need(!/[\u2013\u2014]|undefined|NaN/.test(text), `${id}: text ${text}`);
    if (q.kind === 'mcq') { need(q.options!.length === 4 && new Set(q.options).size === 4, `${id}: options ${q.options}`); need(q.options![q.answer as number] !== undefined, `${id}: answer`); need(q.why.includes(q.options![q.answer as number]), `${id}: the reason does not name the answer: ${q.why} / ${q.options![q.answer as number]}`); }
    else { const code = q.lang === 'blocks' ? q.code! : q.code!.replace(/for i in range\((\d+)\):/g, 'repeat $1:').replace(/turn_left/g, 'turnLeft').replace(/turn_right/g, 'turnRight').replace(/ {4}/g, '  '), run = B.runOnBoard(q.map!, B.parseBlocks(code)), end = run.trace.at(-1)!; need(end.a !== 'bump' && [end.r, end.c].join() === (q.answer as number[]).join(), `${id}: tap answer`); if (g === 3) need(!code.includes('repeat'), `${id}: class 3 must not need repeat`); }
    need(!/jump\(/.test(q.code ?? ''), `${id}: jump`); const k = g + q.ask + JSON.stringify(q.show ?? q.map ?? '') + (q.code ?? ''); seen.set(k, (seen.get(k) ?? 0) + 1);
  }
  c.boards.forEach((b, i) => {
    boards++; need(C.boardPasses(b, b.solution, 'blocks'), `${id} board ${i + 1}: solution`); need(C.boardPasses(b, blocksToPython(b.solution), 'script'), `${id} board ${i + 1}: as code`); need(!C.boardPasses(b, C.boardHint(b, 'blocks'), 'blocks'), `${id} board ${i + 1}: the hint already solves it`);
    need(b.map.length <= 7 && b.map[0].length <= 7 && b.map.length >= 4, `${id}: size of the board`); need(!b.solution.includes('jump'), `${id}: jump`); if (g === 3) need(b.max === null && !b.solution.includes('repeat'), `${id}: class 3 limit`); else if (i === 2) need(b.max && b.solution.includes('repeat') && C.boardLen(b.solution) > b.max, `${id}: board 3 must need a loop`);
  });
}
const twice = [...seen.values()].filter(n => n > 1).length; console.log(`${qs} questions, ${boards} boards, slowest challenge ${slow.toFixed(0)} ms, ${twice} questions come back within three years`, topics); need(twice / seen.size < 0.12, `too many repeats: ${twice}`);
// calendar
need(R.weekOf('2026-06-01') === '2026-06-01' && R.weekOf('2026-06-07') === '2026-06-01' && R.weekOf('2026-06-08') === '2026-06-08' && R.weekOf('2026-05-31') === '2026-05-25', 'weeks start on Monday');
need(R.weekInSeason('2026-06-01') === 1 && R.weekInSeason('2026-07-20') === 8 && R.weekInSeason('2026-07-27') === 1 && R.seasonOf('2026-07-27') === R.seasonOf('2026-07-20') + 1, 'eight weeks a season'); need(R.weeksOfSeason(3).every(w => R.seasonOf(w) === 3), 'weeks of a season');
need(R.daysLeft('2026-06-01', '2026-06-01') === 7 && R.daysLeft('2026-06-01', '2026-06-07') === 1, 'days left');
// points
const full = R.freshMarks().map(() => ({ t: 1, ok: true, done: true })), hard = R.freshMarks().map((_, i) => ({ t: 3, ok: i >= 5, done: true })); need(R.totalPoints(full) === 100, 'a perfect week is 100'); need(R.totalPoints(hard) === 70, `finishing with every answer shown is still worth ${R.totalPoints(hard)}`); need(R.totalPoints(R.freshMarks()) === 0, 'nothing is 0');
need(R.teamScore([100, 100, 100, 100], 5) === 100, 'one of five may be away'); need(R.teamScore([80], 1) === 80 && R.teamScore([80, 60], 2) === 70, 'small teams'); need(R.teamScore(Array(27).fill(90), 30) === 90 && R.teamScore(Array(26).fill(90), 30) < 90, 'one in ten may be away'); need(R.teamScore([], 0) === 0 && R.teamScore([], 20) === 0, 'empty'); need(R.teamScore([50, 50, 50, 50, 100], 5) > R.teamScore([50, 50, 50, 50], 5), 'every student can lift the score');
need(R.seasonTotal([90, 80, 70, 60, 50, 40, 30, null]) === 390, 'best six'); need(R.medalOf(70)?.id === 'gold' && R.medalOf(69)?.id === 'silver' && R.medalOf(29) === null, 'medals');
console.log(bad ? `${bad} problems` : 'League OK'); process.exit(bad ? 1 : 0);
