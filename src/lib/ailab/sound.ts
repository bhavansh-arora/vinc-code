/** Sounds for the AI Lab: ready-made ones, and the "sound picture" that the model sees. */
import { mulberry } from './model';
export const RATE = 16000, LONG = 0.9;
const SIZE = 512, STEP = 256, BANDS = 20, SLICES = 14;

/** In-place FFT. */
function fft(re: Float64Array, im: Float64Array) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + len / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
}
const mel = (f: number) => 2595 * Math.log10(1 + f / 700), hz = (m: number) => 700 * (10 ** (m / 2595) - 1);
const EDGES = Array.from({ length: BANDS + 2 }, (_, i) => hz(mel(90) + (mel(7600) - mel(90)) * i / (BANDS + 1)) / RATE * SIZE);
/** Where the sound begins: the first moment that is clearly louder than the quiet before it. */
export function onset(pcm: Float32Array): number {
  let top = 0; for (const v of pcm) top = Math.max(top, Math.abs(v)); const win = 160;
  for (let i = 0; i + win < pcm.length; i += win) { let m = 0; for (let k = 0; k < win; k++) m = Math.max(m, Math.abs(pcm[i + k])); if (m > top * 0.2) return Math.max(0, i - win); }
  return 0;
}
/** The sound picture: time from left to right, low to high notes from bottom to top. Values from 0 to 1. */
export function soundPicture(pcm: Float32Array): Float32Array {
  const out = new Float32Array(SLICES * BANDS), from = onset(pcm), re = new Float64Array(SIZE), im = new Float64Array(SIZE); let top = -99;
  for (let t = 0; t < SLICES; t++) {
    const at = from + Math.floor(t * (RATE * LONG - SIZE) / (SLICES - 1)), pow = new Float64Array(BANDS);
    for (const off of [-STEP / 2, STEP / 2]) {
      for (let i = 0; i < SIZE; i++) { re[i] = (pcm[at + off + i] ?? 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / SIZE)); im[i] = 0; } fft(re, im);
      for (let b = 0; b < BANDS; b++) for (let k = Math.max(1, Math.ceil(EDGES[b])); k <= EDGES[b + 2] && k < SIZE / 2; k++) pow[b] += (re[k] ** 2 + im[k] ** 2) * (k <= EDGES[b + 1] ? (k - EDGES[b]) / (EDGES[b + 1] - EDGES[b]) : (EDGES[b + 2] - k) / (EDGES[b + 2] - EDGES[b + 1]));
    }
    for (let b = 0; b < BANDS; b++) { const v = Math.log10(pow[b] + 1e-7); out[t * BANDS + b] = v; top = Math.max(top, v); }
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, 1 + (out[i] - top) / 4.5);   // the loudest is 1; 45 decibels below is 0
  return out;
}
export const SOUND_SHAPE = { slices: SLICES, bands: BANDS };
export function soundFeatures(pic: Float32Array): Float32Array { const m = pic.reduce((a, b) => a + b, 0) / pic.length, x = pic.map(v => v - m), n = Math.sqrt(x.reduce((t, v) => t + v * v, 0)) + 1e-3; return x.map(v => v / n * 2.2); }
/** Loud enough to be a sound and not just the room? */
export const heard = (pcm: Float32Array) => { let top = 0; for (const v of pcm) top = Math.max(top, Math.abs(v)); return top > 0.03; };

export type ReadySound = 'clap' | 'bell' | 'drum' | 'whistle';
export const READY: Record<ReadySound, { icon: string; name: string }> = { clap: { icon: '👏', name: 'Clap' }, bell: { icon: '🔔', name: 'Bell' }, drum: { icon: '🥁', name: 'Drum' }, whistle: { icon: '😗', name: 'Whistle' } };
export function readySound(kind: ReadySound, seed: number): Float32Array {
  const r = mulberry(seed * 811 + kind.length * 17 + kind.charCodeAt(0)), n = Math.floor(RATE * (LONG + 0.15)), out = new Float32Array(n), start = Math.floor(RATE * (0.02 + r() * 0.07)), vol = 0.45 + r() * 0.4;
  const f = kind === 'bell' ? 700 + r() * 500 : kind === 'drum' ? 90 + r() * 60 : 1300 + r() * 900, long = 0.6 + r() * 0.9, wob = 3 + r() * 4; let low = 0, ph = 0;
  for (let i = start; i < n; i++) {
    const t = (i - start) / RATE; let v = 0;
    if (kind === 'clap') { const w = r() * 2 - 1; low += (w - low) * 0.75; v = (w - low * 0.4) * (Math.exp(-t * 55 * long) + 0.5 * Math.exp(-Math.max(0, t - 0.018) * 70) * (t > 0.018 ? 1 : 0)); }
    else if (kind === 'bell') v = [1, 2.01, 2.99, 4.2].reduce((s, h, k) => s + Math.sin(2 * Math.PI * f * h * t) * Math.exp(-t * (2.4 + k * 2) / long) / (k + 1.2), 0) * 0.55;
    else if (kind === 'drum') { ph += 2 * Math.PI * f * (1 + 1.4 * Math.exp(-t * 28)) / RATE; v = Math.sin(ph) * Math.exp(-t * 11 / long) + (r() * 2 - 1) * 0.25 * Math.exp(-t * 90); }
    else { ph += 2 * Math.PI * (f + 90 * Math.sin(2 * Math.PI * wob * t) + 260 * t) / RATE; v = Math.sin(ph) * Math.min(1, t * 22) * (t < 0.35 * long + 0.15 ? 1 : Math.exp(-(t - 0.35 * long - 0.15) * 30)) + (r() * 2 - 1) * 0.02; }
    out[i] = v * vol;
  }
  for (let i = 0; i < n; i++) out[i] += (r() * 2 - 1) * 0.003;
  return out;
}
/** The same sounds, recorded in a full playground: voices, feet and wind over the whole recording. */
export function noisySound(kind: ReadySound, seed: number): Float32Array {
  const out = readySound(kind, seed), r = mulberry(seed * 977 + kind.length), n = out.length, loud = 0.1 + r() * 0.08, talk = Array.from({ length: 7 }, () => ({ f: 180 + r() * 900, w: 2 + r() * 5, p: r() * 6 })); let low = 0;
  for (let i = 0; i < n; i++) { const t = i / RATE; low += ((r() * 2 - 1) - low) * 0.35; out[i] += loud * (low * 1.3 + talk.reduce((s, v) => s + Math.sin(2 * Math.PI * v.f * t + v.p) * Math.max(0, Math.sin(2 * Math.PI * v.w * t + v.p)), 0) * 0.32); }
  return out;
}
