/** A tiny, real nearest-neighbour model for the mango labs. It runs in the browser and always gives the same result. */
export interface Mango { kind: 'A' | 'L'; ripe: boolean; yellow: number; soft: number }
function pool(seed: number, n: number, kind: 'A' | 'L'): Mango[] {
  let s = seed; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const near = (c: number, w: number) => Math.max(0, Math.min(10, c + (rnd() + rnd() - 1) * w));
  return Array.from({ length: n }, (_, i) => {
    const ripe = i % 2 === 0;
    // Alphonso turn yellow when they ripen. Langra stay green, so only softness gives them away.
    return kind === 'A' ? { kind, ripe, yellow: near(ripe ? 8 : 3.2, 3), soft: near(ripe ? 6.6 : 3.2, 4) } : { kind, ripe, yellow: near(ripe ? 2.4 : 1.6, 2.4), soft: near(ripe ? 6.9 : 3, 4) };
  });
}
const TRAIN = { A: pool(11, 40, 'A'), L: pool(29, 40, 'L') }, TEST = { A: pool(303, 40, 'A'), L: pool(707, 40, 'L') };
export const sample = (a: number, l: number, badLabels = false): Mango[] => [
  ...TRAIN.A.slice(0, a),
  // The careless labeller calls every green mango unripe.
  ...TRAIN.L.slice(0, l).map(m => (badLabels ? { ...m, ripe: false } : m))
];
export function guess(train: Mango[], m: { yellow: number; soft: number }, k = 5): boolean {
  const near = train.map(t => ({ ripe: t.ripe, d: (t.yellow - m.yellow) ** 2 + (t.soft - m.soft) ** 2 })).sort((x, y) => x.d - y.d).slice(0, k);
  return near.filter(t => t.ripe).length * 2 > near.length;
}
export function scores(train: Mango[]) {
  const right = (list: Mango[]) => (train.length ? Math.round(list.filter(m => guess(train, m) === m.ripe).length / list.length * 100) : 0);
  const a = right(TEST.A), l = right(TEST.L);
  return { a, l, avg: Math.round((a + l) / 2) };
}
