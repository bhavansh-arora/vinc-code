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
/** `blue` and `orange` are plain table cloths. */
export type Place = 'sky' | 'room' | 'blue' | 'orange';
const back = (w: Place, r: R): Shape[] => (w === 'blue' ? [box(0, 0, 100, 100, pick(r, ['#8FC9F2', '#7DBDEC', '#9ED2F5']))] : w === 'orange' ? [box(0, 0, 100, 100, pick(r, ['#F2C48A', '#EDB878', '#F4CD9C']))] : w === 'sky' ? [box(0, 0, 100, 100, pick(r, ['#8FC9F2', '#7DBDEC', '#9ED2F5'])), ...[0, 1].map(() => e(rng(r, 8, 92), rng(r, 10, 88), rng(r, 10, 16), rng(r, 4, 6), '#F4FAFF'))] : [box(0, 0, 100, 100, pick(r, ['#F2C48A', '#EDB878', '#F4CD9C'])), box(0, 80, 100, 20, pick(r, ['#8A5A36', '#7C4F2E'])), box(rng(r, 4, 14), rng(r, 10, 22), 15, 20, '#B98350')]);
const WHERE: Record<Place, string> = { sky: 'in the sky', room: 'in a room', blue: 'on a blue cloth', orange: 'on an orange cloth' };
export function kite(seed: number, where: Place): Scene {
  const r = mulberry(seed * 4001 + 4), c = pick(r, BRIGHT), d = pick(r, BRIGHT.filter(x => x !== c)), t = rng(r, -8, 8);
  return { what: `a kite ${WHERE[where]}`, bg: back(where, r), shapes: place([p(c, 50 + t, 12, 71, 38, 50 - t, 70, 29, 38), p(d, 50 + t, 12, 71, 38, 50, 38), l('#3A2A20', 1.6, 50 - t, 70, 46, 79, 53, 87, 48, 95), p(d, 42, 77, 50, 80, 42, 84), p(d, 58, 85, 50, 88, 58, 92)], r, { dx: 11, dy: 6 }) };
}
export function balloon(seed: number, where: Place): Scene {
  const r = mulberry(seed * 3001 + 5), c = pick(r, BRIGHT);
  return { what: `a balloon ${WHERE[where]}`, bg: back(where, r), shapes: place([l('#3A2A20', 1.6, 50, 66, 47, 78, 52, 88, 49, 96), e(50, 40, rng(r, 18, 22), rng(r, 23, 27), c), p(c, 46, 70, 54, 70, 50, 63), e(43, 30, 4, 6, '#FFFFFF')], r, { dx: 11, dy: 6 }) };
}
export function other(seed: number, k = seed % 4, where?: Place): Scene {
  const r = mulberry(seed * 2003 + 6), half: Place = r() < 0.5 ? 'sky' : 'room', w = where ?? half, c = pick(r, BRIGHT);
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

/* ---------- cats and dogs ---------- */
const FUR = ['#C98B4A', '#6E4A30', '#E3CDA5', '#4B3F3A', '#A9A29A', '#D9A866'];
const wall = (r: R): Shape[] => [box(0, 0, 100, 100, pick(r, ['#CFE3DC', '#E7DCC8', '#D5DCE8', '#EBD3CC', '#DDE3C9'])), box(0, 82, 100, 18, pick(r, ['#A58B6C', '#8FA08C', '#9A8FA3', '#B79C80']))];
export function cat(seed: number): Scene {
  const r = mulberry(seed * 1511 + 9), f = pick(r, FUR), d = pick(r, FUR.filter(x => x !== f)), t = rng(r, -3, 3);
  return { what: 'a cat', bg: wall(r), shapes: place([p(f, 26, 46, 28 + t, 14, 48, 31), p(f, 74, 46, 72 + t, 14, 52, 31), p('#E7A9A0', 31, 38, 32 + t, 22, 42, 32), p('#E7A9A0', 69, 38, 68 + t, 22, 58, 32), e(50, 54, 27, 24, f), ...(r() < 0.5 ? [e(50, 65, 13, 10, d)] : []),
    e(39, 50, 4.6, 5.4, '#C9D94B'), e(61, 50, 4.6, 5.4, '#C9D94B'), e(39, 50, 1.5, 4.6, '#14100D'), e(61, 50, 1.5, 4.6, '#14100D'), p('#B4574F', 46, 60, 54, 60, 50, 65), l('#2B211B', 1.2, 42, 65, 16, 60), l('#2B211B', 1.2, 42, 67, 17, 70), l('#2B211B', 1.2, 58, 65, 84, 60), l('#2B211B', 1.2, 58, 67, 83, 70)], r, { min: 0.72, max: 1.06, dx: 10, dy: 7 }) };
}
export function dog(seed: number): Scene {
  const r = mulberry(seed * 1709 + 10), f = pick(r, FUR), d = pick(r, FUR.filter(x => x !== f)), t = rng(r, -3, 3);
  return { what: 'a dog', bg: wall(r), shapes: place([e(50, 50, 24, 26, f), e(26 + t, 50, 9, 21, d), e(74 + t, 50, 9, 21, d), e(50, 66, 15, 13, r() < 0.5 ? '#F0E4CF' : f), e(41, 46, 3.6, 4, '#14100D'), e(59, 46, 3.6, 4, '#14100D'), e(50, 60, 6, 4.4, '#14100D'), l('#14100D', 1.6, 50, 64, 50, 70), ...(r() < 0.6 ? [e(50, 77, 5, 7, '#D9727A')] : [])], r, { min: 0.72, max: 1.06, dx: 10, dy: 7 }) };
}

/* ---------- a field at night ---------- */
const field = (r: R): Shape[] => { const x = rng(r, 10, 90), g = pick(r, ['#26332B', '#2B3A2E', '#222E2C']); return [box(0, 0, 100, 100, pick(r, ['#2A3550', '#25304A', '#303B57'])), e(x, rng(r, 10, 18), 5, 5, '#E9E6CF'), e(rng(r, 0, 30), 62, 18, 13, '#1D2925'), e(rng(r, 70, 100), 62, 20, 15, '#1D2925'), box(0, 68, 100, 32, g)]; };
/** Sugar cane in front of the animal. How much it hides is different in every photo. */
const cane = (r: R): Shape[] => { const n = Math.floor(rng(r, 0, 7)), from = rng(r, 0, 60); return Array.from({ length: n }, (_, i) => { const x = from + i * rng(r, 4, 7), h = rng(r, 34, 62); return l(pick(r, ['#3C5A3A', '#47673F', '#34503A']), 3.4, x, 96, x + rng(r, -4, 4), h); }); };
export function elephant(seed: number): Scene {
  const r = mulberry(seed * 2203 + 11), c = pick(r, ['#5F6470', '#6B6F79', '#555B69']), d = '#474C59', w = rng(r, -5, 5);
  return { what: 'an elephant at night', bg: field(r), shapes: [...place([box(28, 58, 9, 30, d), box(58, 58, 9, 30, d), box(36, 60, 9, 28, c), box(50, 60, 9, 28, c), e(46, 49, 25, 19, c), e(74, 42, 13, 13, c), e(66, 44, 8, 12, d), l(c, 7, 83, 46, 88, 62, 85 + w, 80), l('#E6E0CF', 2.6, 80, 53, 90, 57), e(78, 39, 1.4, 1.4, '#14100D'), l(d, 2, 21, 48, 17, 66)], r, { min: 0.62, max: 1.05, dx: 12, dy: 4 }), ...cane(r)] };
}
export function cow(seed: number): Scene {
  const r = mulberry(seed * 2309 + 12), c = pick(r, ['#5C5148', '#6E665E', '#4C4540', '#7A7268']), d = '#3E3833', up = r() < 0.5 ? 0 : 14;
  return { what: 'a cow at night', bg: field(r), shapes: [...place([l(d, 5, 32, 62, 32, 88), l(d, 5, 62, 62, 62, 88), l(c, 5, 38, 62, 38, 88), l(c, 5, 56, 62, 56, 88), box(27, 47, 41, 18, c), e(28, 56, 6, 9, c), e(67, 55, 6, 9, c), p(c, 64, 48, 76, 38 + up, 82, 44 + up, 68, 62), e(80, 44 + up, 8, 6, c), l('#CFC6B4', 2, 76, 38 + up, 73, 30 + up), l('#CFC6B4', 2, 81, 38 + up, 85, 30 + up), l(d, 2, 23, 50, 20, 74), l(d, 3.4, 73, 41 + up, 68, 43 + up), e(86.5, 46 + up, 3.4, 3.6, '#B79A8B'), e(80, 42.5 + up, 1.3, 1.3, '#14100D'), e(45, 55, 7, 5, d)], r, { min: 0.62, max: 1.05, dx: 12, dy: 4 }), ...cane(r)] };
}
