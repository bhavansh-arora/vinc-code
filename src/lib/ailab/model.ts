/** A small, real classifier (softmax regression). It trains in the browser in a moment, and the same data always gives the same model. */
export interface Model { k: number; dim: number; w: Float64Array; b: Float64Array }
export interface Example { x: Float32Array; y: number }
export interface Guess { best: number; sure: number; all: number[] }

export function mulberry(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const softmax = (z: number[]) => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b, 0); return e.map(v => v / t); };
const scores = (m: Model, x: Float32Array) => Array.from({ length: m.k }, (_, c) => { let s = m.b[c]; for (let i = 0; i < m.dim; i++) s += m.w[c * m.dim + i] * x[i]; return s; });
export function guess(m: Model, x: Float32Array): Guess { const p = softmax(scores(m, x)), best = p.indexOf(Math.max(...p)); return { best, sure: p[best], all: p }; }
export const accuracy = (m: Model, ex: Example[]) => (ex.length ? ex.filter(e => guess(m, e.x).best === e.y).length / ex.length : 0);

/** Full-batch gradient descent. `curve` holds the share of examples that are right after each tenth of the training. */
export function train(ex: Example[], k: number, rounds = 160): { model: Model; curve: number[] } {
  const dim = ex[0].x.length, m: Model = { k, dim, w: new Float64Array(k * dim), b: new Float64Array(k) }, curve: number[] = [accuracy(m, ex)], rate = 2.4, keep = 1 - rate * 0.0015;
  const g = new Float64Array(k * dim), gb = new Float64Array(k), vw = new Float64Array(k * dim), vb = new Float64Array(k);
  for (let r = 1; r <= rounds; r++) {
    g.fill(0); gb.fill(0);
    for (const e of ex) { const p = softmax(scores(m, e.x)); for (let c = 0; c < k; c++) { const d = (p[c] - (e.y === c ? 1 : 0)) / ex.length; gb[c] += d; for (let i = 0; i < dim; i++) g[c * dim + i] += d * e.x[i]; } }
    for (let i = 0; i < g.length; i++) { vw[i] = 0.8 * vw[i] - rate * g[i]; m.w[i] = m.w[i] * keep + vw[i]; }
    for (let c = 0; c < k; c++) { vb[c] = 0.8 * vb[c] - rate * 0.3 * gb[c]; m.b[c] += vb[c]; }
    if (r % (rounds / 10) === 0) curve.push(accuracy(m, ex));
  }
  return { model: m, curve };
}
