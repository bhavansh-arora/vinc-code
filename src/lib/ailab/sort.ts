/** Sorting without labels (k-means): put things that look alike together. The same photos always give the same groups. */
import { mulberry } from './model';
import { SIDE } from './picture';

export type LookAt = 'colour' | 'shape';
const EDGES = (SIDE / 8) ** 2 * 8;
/** Keeps only the numbers he may look at: the edges (shape) or the colours. */
export const only = (x: Float32Array, at: LookAt) => (at === 'shape' ? x.slice(0, EDGES) : x.slice(EDGES));
const far = (a: Float32Array, b: Float32Array) => { let d = 0; for (let i = 0; i < a.length; i++) d += (a[i] - b[i]) ** 2; return d; };
/** Returns the group of each example. Tries 24 different starts and keeps the tidiest result. Groups are numbered in the order they first appear. */
export function sortAlike(xs: Float32Array[], k: number): number[] {
  let best: number[] = [], low = Infinity;
  for (let go = 0; go < 24; go++) {
    const r = mulberry(go * 101 + 7), mid = [xs[Math.floor(r() * xs.length)]]; let at: number[] = [];
    // Start the next group at a photo that is far from the groups so far.
    while (mid.length < k) { const d = xs.map(x => Math.min(...mid.map(m => far(x, m)))), t = d.reduce((a, b) => a + b, 0); let p = r() * t, i = 0; while (i < d.length - 1 && (p -= d[i]) > 0) i++; mid.push(xs[i]); }
    for (let round = 0; round < 30; round++) {
      const next = xs.map(x => { const d = mid.map(m => far(x, m)); return d.indexOf(Math.min(...d)); });
      if (at.length && next.every((g, i) => g === at[i])) break; at = next;
      for (let g = 0; g < k; g++) { const own = xs.filter((_, i) => at[i] === g); if (own.length) mid[g] = own[0].map((_, j) => own.reduce((s, x) => s + x[j], 0) / own.length); }
    }
    const cost = xs.reduce((s, x, i) => s + far(x, mid[at[i]]), 0); if (cost < low - 1e-9) { low = cost; best = at; }
  }
  const order: number[] = []; for (const g of best) if (!order.includes(g)) order.push(g);
  return best.map(g => order.indexOf(g));
}
