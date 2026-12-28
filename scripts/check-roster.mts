/** Proves that pasted lists of teachers and students are read the right way, and that every school colour stays readable. */
const { readRoster } = await import('../src/lib/roster');
const { contrast, hex, letters, palette } = await import('../src/lib/brand');
const have = [{ id: 1, grade: 3, name: '3-A' }, { id: 2, grade: 4, name: 'A' }, { id: 3, grade: 5, name: '5 Rose' }, { id: 4, grade: 6, name: '6-B' }];
let bad = 0, n = 0;
const read = (t: string) => readRoster(t, have).map(l => l.problem ? `${l.name}!` : `${l.name}:${l.classes.map(c => c.label + (c.id ? '' : '*')).join('+')}`).join(' | ');
const is = (t: string, want: string) => { n++; const got = read(t); if (got !== want) { bad++; console.log('FAIL', JSON.stringify(t), '\n  got ', got, '\n  want', want); } };
is('Meera Iyer, 3-A, 4-A\nRohan Das 6B', 'Meera Iyer:3-A+4-A | Rohan Das:6-B');
is('Name, Class\nMeera Iyer, 3-A, 4-A', 'Meera Iyer:3-A+4-A');
is('S.No\tTeacher Name\tClass\n1\tFarah Khan\t7\tA\n2\tManoj Pillai\tClass VIII A, 8-B', 'Farah Khan:7-A* | Manoj Pillai:8-A*+8-B*');
is('Name,Class,Section\nNila Das,4,D\nKid Two,3,A', 'Nila Das:4-D* | Kid Two:3-A');
is('Roll No,Class,Section,Student Name,Father\'s Name,Phone\n12,3,A,Aarav Kumar,Raj Kumar,9876543210\n4,6,B,Zoya,Imran 5,98', 'Aarav Kumar:3-A | Zoya:6-B');
is('First Name\tLast Name\tGrade\nAsha\tRao\t6-B', 'Asha Rao:6-B');
is('Student Name\nAarav\n\nDiya', 'Aarav: | Diya:');
is('1\tAarav Kumar\t3\tA\n2. Om Prakash 8 - B\nVik, IV A', 'Aarav Kumar:3-A | Om Prakash:8-B* | Vik:4-A');
is('Dr. Anil K\tClass V Rose and VI-B\nTara, 6\nJohn D\'Souza, 3rd A', 'Dr. Anil K:5 Rose+6-B | Tara:6-B | John D\'Souza:3-A');
is('सीता शर्मा, 3-A', 'सीता शर्मा:3-A');
is('S. Rao, 9-A\nNeha, 7\nXi, abc\nA, 3-A\n<b>Ann</b>, 3-A', 'S. Rao! | Neha! | Xi! | A! | bAnn/b:3-A');
const low: Record<string, number> = {}, see = (k: string, v: number, min: number) => { n++; if (v < min) { bad++; low[k] = Math.min(low[k] ?? 99, v); } };
for (let r = 0; r < 256; r += 17) for (let g = 0; g < 256; g += 17) for (let b = 0; b < 256; b += 17) {
  const c = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase(), p = palette(c, c);
  see('menu', contrast(p.side.bg, p.side.on), 4.5); see('button', contrast(p.btn.bg, p.btn.on), 4.5);
  for (const m of ['light', 'dark'] as const) { const t = p[m]; for (const k of ['ink', 'ink2', 'muted', 'link'] as const) for (const on of ['paper', 'card', 'paper2'] as const) see(`${m} ${k} on ${on}`, contrast(t[k], t[on]), 4.5); see(m + ' bar', contrast(t.fill, t.card), 2.8); see(m + ' mark', contrast(t.hot, t.card), 3); }
}
n++; if (hex('#14f') !== '#1144FF' || hex('red') || hex('#12345') || hex('#12345678;x') || letters('Delhi Public School') !== 'DPS') { bad++; console.log('FAIL codes and letters'); }
if (Object.keys(low).length) console.log('FAIL contrast', low);
console.log(`${n - bad}/${n} checks passed`); process.exit(bad ? 1 : 0);
