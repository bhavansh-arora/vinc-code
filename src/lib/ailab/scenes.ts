/** Invented photos for the missions. Every call with the same seed draws the same picture. */
import { mulberry } from './model';
import type { Scene, Shape } from './picture';

type R = () => number;
const pick = <T,>(r: R, l: T[]) => l[Math.floor(r() * l.length)], rng = (r: R, a: number, b: number) => a + r() * (b - a);
const e = (x: number, y: number, rx: number, ry: number, fill: string, ring?: number): Shape => ({ t: 'e', x, y, rx, ry, fill, ring }), p = (fill: string, ...pts: number[]): Shape => ({ t: 'p', pts, fill }), l = (fill: string, w: number, ...pts: number[]): Shape => ({ t: 'l', pts, w, fill });
const box = (x: number, y: number, w: number, h: number, fill: string) => p(fill, x, y, x + w, y, x + w, y + h, x, y + h);
/** Moves, scales and sometimes mirrors a drawing around the middle of the page. */
function place(shapes: Shape[], r: R, o: { min?: number; max?: number; dx?: number; dy?: number; flip?: boolean } = {}): Shape[] {
  const k = rng(r, o.min ?? 0.84, o.max ?? 1.04), dx = rng(r, -1, 1) * (o.dx ?? 9), dy = rng(r, -1, 1) * (o.dy ?? 3), f = o.flip !== false && r() < 0.5 ? -1 : 1, X = (x: number) => 50 + (x - 50) * k * f + dx, Y = (y: number) => 88 + (y - 88) * k + dy;
  return shapes.map(s => (s.t === 'e' ? { ...s, x: X(s.x), y: Y(s.y), rx: s.rx * k, ry: s.ry * k, ring: s.ring && s.ring * k } : { ...s, pts: s.pts.map((v, i) => (i % 2 ? Y(v) : X(v))), ...(s.t === 'l' ? { w: s.w * k } : {}) } as Shape));
}
const SKIN = ['#8D5A34', '#6B4226', '#B57B4C', '#A0683C', '#C9935F', '#5A3620'], HAIR = '#1E1512', UNIFORM: [string, string][] = [['#F4F4F0', '#2F4A78'], ['#A9CBEA', '#3B3F55'], ['#F7E9C8', '#7A3B2E'], ['#E6EDE4', '#2E6B4F']], BAG = ['#C0392B', '#2C7A7B', '#D98E04', '#6B4FA0'];
const gate = (r: R): Shape[] => { const w = pick(r, ['#EBDCC0', '#E2D3BC', '#EFE4CF', '#DDD3C4']), g = pick(r, ['#B9A587', '#AFA08A', '#C2B092']), x = rng(r, 4, 16); return [box(0, 0, 100, 100, w), box(0, 84, 100, 16, g), box(x, 10, 5, 74, '#8C7A62'), box(100 - x - 5, 10, 5, 74, '#8C7A62')]; };

export function walker(seed: number): Scene {
  const r = mulberry(seed * 7919 + 1), s = pick(r, SKIN), [top, low] = pick(r, UNIFORM), a = rng(r, 5, 11), arm = rng(r, -7, 7), long = r() < 0.5;
  return { what: 'a student walking', bg: gate(r), shapes: place([
    box(31, 40, 11, 21, pick(r, BAG)), l(low, 8, 48, 62, 48 - a, 86), l(low, 8, 53, 62, 53 + a, 86), l('#1E1512', 5, 46 - a, 88, 53 - a, 88), l('#1E1512', 5, 51 + a, 88, 59 + a, 88),
    p(top, 41, 36, 60, 36, 62, 66, 40, 66), l(s, 5, 56, 40, 60 + arm, 60), ...(long ? [e(47, 27, 11, 13, HAIR)] : []), e(51, 24, 9.5, 10.5, s), p(HAIR, 41, 23, 43, 13, 52, 11, 61, 15, 60, 20, 50, 18)], r) };
}
export function wheeler(seed: number): Scene {
  const r = mulberry(seed * 6007 + 2), s = pick(r, SKIN), [top, low] = pick(r, UNIFORM), long = r() < 0.5, c = pick(r, ['#30343F', '#4A4E5C', '#3A4E63']);
  return { what: 'a student in a wheelchair', bg: gate(r), shapes: place([
    l(c, 4, 31, 38, 34, 66), l(c, 4, 34, 66, 62, 66), l(c, 3, 62, 66, 68, 84), l(c, 3, 28, 38, 33, 38), box(33, 40, 4, 24, pick(r, BAG)),
    p(top, 37, 36, 53, 36, 55, 64, 37, 64), l(low, 9, 44, 63, 64, 64), l(low, 7, 64, 64, 68, 82), l('#1E1512', 5, 67, 84, 75, 84), l(s, 5, 48, 42, 58, 55), ...(long ? [e(41, 27, 11, 13, HAIR)] : []), e(45, 24, 9.5, 10.5, s), p(HAIR, 35, 23, 37, 13, 46, 11, 55, 15, 54, 20, 44, 18),
    e(43, 71, 17, 17, c, 3.4), e(43, 71, 3, 3, c), l(c, 1.2, 43, 55, 43, 87), l(c, 1.2, 27, 71, 59, 71), e(66, 83, 5, 5, c, 2.4)], r) };
}
export function notStudent(seed: number): Scene {
  const r = mulberry(seed * 5003 + 3), kind = Math.floor(seed) % 3, c = pick(r, ['#30343F', '#B03A2E', '#2C6E63', '#4A4E5C']);
  if (kind === 0) return { what: 'a bicycle', bg: gate(r), shapes: place([e(28, 70, 17, 17, '#30343F', 3.4), e(72, 70, 17, 17, '#30343F', 3.4), l('#30343F', 1.2, 28, 54, 28, 86), l('#30343F', 1.2, 12, 70, 44, 70), l('#30343F', 1.2, 72, 54, 72, 86), l('#30343F', 1.2, 56, 70, 88, 70), l(c, 4, 28, 70, 42, 47, 64, 47, 49, 70, 28, 70), l(c, 4, 42, 47, 49, 70), l(c, 4, 72, 70, 62, 39), l('#30343F', 4, 58, 38, 69, 36), l('#30343F', 5, 36, 43, 47, 43)], r) };
  if (kind === 1) { const c = pick(r, ['#30343F', '#4A4E5C', '#3A4E63']), b = pick(r, ['#C99A5B', '#B98745', '#D1A86E']); return { what: 'a loaded hand cart', bg: gate(r), shapes: place([
    l(c, 4, 26, 32, 33, 66), l(c, 4, 33, 66, 74, 66), l(c, 3, 70, 66, 70, 84), box(34, 42, 30, 23, b), box(37, 24, 21, 17, pick(r, ['#D7B27C', '#BF8F52', '#E3C79A'])), box(47, 42, 4, 23, '#E8D3A8'),
    e(44, 71, 17, 17, c, 3.4), e(44, 71, 3, 3, c), l(c, 1.2, 44, 55, 44, 87), l(c, 1.2, 28, 71, 60, 71), e(70, 83, 5, 5, c, 2.4)], r) }; }
  const f = pick(r, ['#C98B4A', '#8A5A33', '#E3CDA5', '#4B3A30']);
  return { what: 'a dog', bg: gate(r), shapes: place([l(f, 6, 36, 68, 34, 87), l(f, 6, 44, 68, 45, 87), l(f, 6, 62, 68, 61, 87), l(f, 6, 69, 68, 71, 87), e(52, 63, 23, 10, f), l(f, 5, 31, 60, 19, 46), e(76, 50, 10, 9, f), l(f, 8, 82, 53, 90, 54), p('#2A1D14', 68, 42, 74, 38, 73, 53), e(79, 48, 1.8, 1.8, '#1A1410')], r) };
}

/* ---------- kites, balloons and other things ---------- */
const BRIGHT = ['#D9414E', '#7A4FC0', '#1F8A70', '#E07A1F', '#C2347E'];
export type Place = 'sky' | 'room';
const back = (w: Place, r: R): Shape[] => (w === 'sky' ? [box(0, 0, 100, 100, pick(r, ['#8FC9F2', '#7DBDEC', '#9ED2F5'])), ...[0, 1].map(() => e(rng(r, 8, 92), rng(r, 10, 88), rng(r, 10, 16), rng(r, 4, 6), '#F4FAFF'))] : [box(0, 0, 100, 100, pick(r, ['#F2C48A', '#EDB878', '#F4CD9C'])), box(0, 80, 100, 20, pick(r, ['#8A5A36', '#7C4F2E'])), box(rng(r, 4, 14), rng(r, 10, 22), 15, 20, '#B98350')]);
export function kite(seed: number, where: Place): Scene {
  const r = mulberry(seed * 4001 + 4), c = pick(r, BRIGHT), d = pick(r, BRIGHT.filter(x => x !== c)), t = rng(r, -8, 8);
  return { what: `a kite ${where === 'sky' ? 'in the sky' : 'in a room'}`, bg: back(where, r), shapes: place([p(c, 50 + t, 12, 71, 38, 50 - t, 70, 29, 38), p(d, 50 + t, 12, 71, 38, 50, 38), l('#3A2A20', 1.6, 50 - t, 70, 46, 79, 53, 87, 48, 95), p(d, 42, 77, 50, 80, 42, 84), p(d, 58, 85, 50, 88, 58, 92)], r, { dx: 11, dy: 6 }) };
}
export function balloon(seed: number, where: Place): Scene {
  const r = mulberry(seed * 3001 + 5), c = pick(r, BRIGHT);
  return { what: `a balloon ${where === 'sky' ? 'in the sky' : 'in a room'}`, bg: back(where, r), shapes: place([l('#3A2A20', 1.6, 50, 66, 47, 78, 52, 88, 49, 96), e(50, 40, rng(r, 18, 22), rng(r, 23, 27), c), p(c, 46, 70, 54, 70, 50, 63), e(43, 30, 4, 6, '#FFFFFF')], r, { dx: 11, dy: 6 }) };
}
export function other(seed: number): Scene {
  const r = mulberry(seed * 2003 + 6), k = seed % 4, w: Place = r() < 0.5 ? 'sky' : 'room', c = pick(r, BRIGHT);
  if (k === 0) return { what: 'an umbrella', bg: back(w, r), shapes: place([l('#3A2A20', 3, 50, 44, 50, 84, 46, 89, 41, 86), p(c, 20, 48, 26, 30, 38, 20, 50, 17, 62, 20, 74, 30, 80, 48, 70, 43, 60, 48, 50, 43, 40, 48, 30, 43)], r, { dx: 8 }) };
  if (k === 1) return { what: 'a football', bg: back(w, r), shapes: place([e(50, 56, 22, 22, '#FAFAF5'), p('#2A2623', 50, 46, 59, 53, 56, 63, 44, 63, 41, 53), p('#2A2623', 30, 48, 36, 44, 36, 52), p('#2A2623', 70, 48, 64, 44, 64, 52), p('#2A2623', 44, 77, 56, 77, 50, 71)], r, { dx: 8 }) };
  if (k === 2) return { what: 'a bird', bg: back(w, r), shapes: place([e(50, 54, 20, 9, '#3E4A5A'), e(69, 47, 7, 7, '#3E4A5A'), p('#E39A1C', 75, 46, 84, 48, 75, 50), p('#5D6E84', 42, 52, 58, 52, 40, 26), p('#5D6E84', 33, 52, 17, 46, 19, 60)], r, { dx: 8 }) };
  return { what: 'a school bag', bg: back(w, r), shapes: place([l(c, 5, 40, 34, 44, 22, 56, 22, 60, 34), box(29, 32, 42, 48, c), box(35, 54, 30, 20, '#2F2A3A'), box(33, 42, 34, 4, '#F2E3C0')], r, { dx: 8 }) };
}

/* ---------- the two bins ---------- */
export function dry(seed: number): Scene {
  const r = mulberry(seed * 1009 + 7), k = seed % 3, bg = bench(r), c = pick(r, ['#3D8FD1', '#33A07A', '#D9414E']);
  if (k === 0) return { what: 'a plastic bottle', bg, shapes: place([box(44, 16, 12, 8, c), p('#BFE3F2', 45, 24, 55, 24, 64, 38, 64, 86, 36, 86, 36, 38), box(36, 50, 28, 16, c)], r) };
  if (k === 1) return { what: 'a carton', bg, shapes: place([p('#E9E2D2', 34, 36, 66, 36, 58, 20, 42, 20), box(34, 36, 32, 50, '#F4EEDF'), box(34, 52, 32, 18, c)], r) };
  return { what: 'a drink can', bg, shapes: place([box(35, 34, 30, 50, c), e(50, 34, 15, 4, '#C9CDD2'), e(50, 84, 15, 3, '#9FA5AC'), box(35, 52, 30, 7, '#F4EEDF')], r) };
}
export function wet(seed: number): Scene {
  const r = mulberry(seed * 907 + 8), k = seed % 3, bg = bench(r);
  if (k === 0) return { what: 'a banana peel', bg, shapes: place([l(pick(r, ['#E8C12B', '#D9AE22']), 9, 50, 40, 38, 54, 26, 80), l('#F2D65A', 9, 50, 40, 52, 60, 50, 84), l(pick(r, ['#E8C12B', '#D9AE22']), 9, 50, 40, 64, 54, 76, 79), box(46, 28, 8, 12, '#6B4A1E')], r) };
  if (k === 1) return { what: 'an apple core', bg, shapes: place([p('#F3E6B8', 40, 38, 60, 38, 55, 58, 60, 80, 40, 80, 45, 58), e(50, 36, 17, 8, '#C0392B'), e(50, 82, 16, 7, '#C0392B'), l('#5A3A1C', 3, 50, 30, 54, 19), e(50, 58, 2, 4, '#4A2C14')], r) };
  return { what: 'a leaf', bg, shapes: place([p(pick(r, ['#5C9A3A', '#7BAA3E', '#A8842F']), 24, 74, 30, 48, 48, 32, 76, 28, 72, 54, 54, 74), l('#3E5E22', 2.4, 18, 82, 48, 53, 72, 32), l('#3E5E22', 1.6, 44, 57, 44, 42), l('#3E5E22', 1.6, 50, 51, 64, 52)], r) };
}
const bench = (r: R): Shape[] => [box(0, 0, 100, 100, pick(r, ['#E4E9E4', '#DDE4E8', '#ECE6DC'])), box(0, 78, 100, 22, pick(r, ['#B9A587', '#A9AFB4', '#C2B092']))];
