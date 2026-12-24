/** What the model sees: a picture of 32 by 32 coloured squares, turned into edges and colours. */
export const SIDE = 32;
const CELL = 8, BINS = 8;
/** `px` holds red, green and blue (0 to 1) for each square, row by row. */
export function pictureFeatures(px: Float32Array, colour = 1): Float32Array {
  const g = new Float32Array(SIDE * SIDE); for (let i = 0; i < g.length; i++) g[i] = 0.3 * px[i * 3] + 0.59 * px[i * 3 + 1] + 0.11 * px[i * 3 + 2];
  const n = SIDE / CELL, hog = new Float32Array(n * n * BINS), col = new Float32Array(n * n * 3);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const c = Math.floor(y / CELL) * n + Math.floor(x / CELL); for (let k = 0; k < 3; k++) col[c * 3 + k] += px[(y * SIDE + x) * 3 + k] / (CELL * CELL);
    if (!x || !y || x === SIDE - 1 || y === SIDE - 1) continue;
    const dx = g[y * SIDE + x + 1] - g[y * SIDE + x - 1], dy = g[(y + 1) * SIDE + x] - g[(y - 1) * SIDE + x], m = Math.hypot(dx, dy); if (m < 0.04) continue;
    const a = ((Math.atan2(dy, dx) + Math.PI) % Math.PI) / Math.PI * BINS, lo = Math.floor(a) % BINS, f = a - Math.floor(a);
    // Share every edge between the four nearest cells, so a small shift changes little.
    const fx = (x + 0.5) / CELL - 0.5, fy = (y + 0.5) / CELL - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy);
    for (const [cx, cy, w] of [[x0, y0, (1 - fx + x0) * (1 - fy + y0)], [x0 + 1, y0, (fx - x0) * (1 - fy + y0)], [x0, y0 + 1, (1 - fx + x0) * (fy - y0)], [x0 + 1, y0 + 1, (fx - x0) * (fy - y0)]]) {
      if (cx < 0 || cy < 0 || cx >= n || cy >= n) continue; const at = (cy * n + cx) * BINS; hog[at + lo] += m * w * (1 - f); hog[at + (lo + 1) % BINS] += m * w * f;
    }
  }
  const out = new Float32Array(hog.length + col.length), hs = Math.sqrt(hog.reduce((t, v) => t + v * v, 0)) + 1e-3, half = out.length;
  for (let i = 0; i < hog.length; i++) out[i] = Math.min(0.35, hog[i] / hs) * 3;
  for (let i = hog.length; i < half; i++) out[i] = (col[i - hog.length] - 0.5) * 0.55 * colour;
  return out;
}

/* ---------- drawn scenes: shown as pictures on the page, and turned into squares for the model ---------- */
export type Shape = { t: 'e'; x: number; y: number; rx: number; ry: number; fill: string; ring?: number } | { t: 'p'; pts: number[]; fill: string } | { t: 'l'; pts: number[]; w: number; fill: string };
export interface Scene { bg: Shape[]; shapes: Shape[]; what: string }
const rgb = new Map<string, [number, number, number]>();
const colourOf = (h: string) => { let c = rgb.get(h); if (!c) rgb.set(h, c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]); return c; };
function hits(s: Shape, x: number, y: number): boolean {
  if (s.t === 'e') { const d = ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2; return d <= 1 && (!s.ring || ((x - s.x) / (s.rx - s.ring)) ** 2 + ((y - s.y) / (s.ry - s.ring)) ** 2 >= 1); }
  if (s.t === 'p') { let inside = false; for (let i = 0, j = s.pts.length - 2; i < s.pts.length; j = i, i += 2) { const [xi, yi, xj, yj] = [s.pts[i], s.pts[i + 1], s.pts[j], s.pts[j + 1]]; if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } return inside; }
  for (let i = 0; i + 3 < s.pts.length; i += 2) { const [a, b, c, d] = s.pts.slice(i, i + 4), l = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)); if (Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) <= s.w / 2) return true; }
  return false;
}
/** Scenes are drawn on a 100 by 100 page. Four samples a square keep the edges smooth. */
export function scenePixels(s: Scene): Float32Array {
  const all = [...s.bg, ...s.shapes].map(q => { if (q.t === 'e') return { q, a: q.x - q.rx, b: q.x + q.rx, c: q.y - q.ry, d: q.y + q.ry }; const xs = q.pts.filter((_, i) => !(i % 2)), ys = q.pts.filter((_, i) => i % 2), m = q.t === 'l' ? q.w / 2 : 0; return { q, a: Math.min(...xs) - m, b: Math.max(...xs) + m, c: Math.min(...ys) - m, d: Math.max(...ys) + m }; }), out = new Float32Array(SIDE * SIDE * 3), u = 100 / SIDE;
  for (let r = 0; r < SIDE; r++) for (let c = 0; c < SIDE; c++) for (const [dx, dy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
    const x = (c + dx) * u, y = (r + dy) * u; let i = all.length - 1; while (i >= 0) { const o = all[i]; if (x >= o.a && x <= o.b && y >= o.c && y <= o.d && hits(o.q, x, y)) break; i--; }
    const p = i < 0 ? [1, 1, 1] : colourOf(all[i].q.fill); for (let k = 0; k < 3; k++) out[(r * SIDE + c) * 3 + k] += p[k] / 4;
  }
  return out;
}

/** Which of the 4 by 4 parts of the picture pushed the model towards its answer (0 to 1, the strongest part is 1). */
export function whereLooked(m: { k: number; dim: number; w: Float64Array }, x: Float32Array, best: number): number[] {
  const n = SIDE / CELL, out = new Array<number>(n * n).fill(0), edges = n * n * BINS;
  for (let i = 0; i < x.length; i++) { let rest = 0; for (let c = 0; c < m.k; c++) if (c !== best) rest += m.w[c * m.dim + i] / (m.k - 1); out[i < edges ? Math.floor(i / BINS) : Math.floor((i - edges) / 3)] += (m.w[best * m.dim + i] - rest) * x[i]; }
  const top = Math.max(...out, 1e-6); return out.map(v => Math.max(0, v / top));
}
