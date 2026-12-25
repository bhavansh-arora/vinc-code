/** Turns the missions into photos, sounds and numbers. Training examples and test examples never share a seed. */
import type { LabelMission, Mission, Row, SortMission, Source, Test } from '@/data/ailab';
import { guess, train, type Example, type Guess, type Model } from './model';
import { pictureFeatures, scenePixels, type Scene } from './picture';
import * as S from './scenes';
import { only, sortAlike, type LookAt } from './sort';
import { noisySound, readySound, READY, soundFeatures, soundPicture, type ReadySound } from './sound';

const TEST_FROM = 1000;
const place = (i: number): S.Place => (i % 2 ? 'sky' : 'room');
const cloth = (i: number): S.Place => (i % 2 ? 'blue' : 'orange');
export const isSound = (from: Source) => from in READY || from.startsWith('noisy-');
export function sceneOf(from: Source, i: number): Scene {
  switch (from) {
    case 'dry': return S.dry(i); case 'wet': return S.wet(i);
    case 'kite-sky': return S.kite(i, 'sky'); case 'kite-room': return S.kite(i, 'room'); case 'kite': return S.kite(i, place(i));
    case 'balloon-sky': return S.balloon(i, 'sky'); case 'balloon-room': return S.balloon(i, 'room'); case 'balloon': return S.balloon(i, place(i));
    case 'walker': return S.walker(i); case 'wheeler': return S.wheeler(i);
    case 'not-student': return S.notStudent(i * 3 + (i % 2));
    case 'cat': return S.cat(i); case 'dog': return S.dog(i); case 'cow': return S.cow(i); case 'elephant': return S.elephant(i);
    case 'toy-kite': return S.kite(i, cloth(i)); case 'toy-ball': return S.other(i, 1, cloth(i)); case 'toy-umbrella': return S.other(i, 0, cloth(i));
    default: return S.other(i);
  }
}
export interface Item { key: string; from: Source; seed: number; group: number }
export const item = (from: Source, seed: number, group: number): Item => ({ key: `${from}-${seed}`, from, seed, group });
const cache = new Map<string, Float32Array>(), pics = new Map<string, Float32Array>();
/** The sound itself, to play it. */
export const pcmOf = (it: Item) => (it.from.startsWith('noisy-') ? noisySound(it.from.slice(6) as ReadySound, it.seed) : readySound(it.from as ReadySound, it.seed));
export function soundPic(it: Item) { let p = pics.get(it.key); if (!p) pics.set(it.key, p = soundPicture(pcmOf(it))); return p; }
export function features(it: Item): Float32Array { let x = cache.get(it.key); if (!x) cache.set(it.key, x = isSound(it.from) ? soundFeatures(soundPic(it)) : pictureFeatures(scenePixels(sceneOf(it.from, it.seed)))); return x; }

export interface Result { test: Test; score: number; sure: number; items: { it: Item; g: Guess }[] }
export function runTest(model: Model, t: Test): Result {
  const items = Array.from({ length: t.n }, (_, i) => { const it = item(t.from, (t.seen ? 1 : t.at ?? TEST_FROM) + i, t.group); return { it, g: guess(model, features(it)) }; });
  return { test: t, items, score: Math.round(items.filter(x => x.g.best === t.group).length / t.n * 100), sure: Math.round(items.reduce((s, x) => s + x.g.sure, 0) / t.n * 100) };
}
export const overall = (r: Result[]) => Math.round(r.reduce((s, x) => s + x.items.filter(i => i.g.best === x.test.group).length, 0) / r.reduce((s, x) => s + x.test.n, 0) * 100);

/** All the examples of a mission in a mixed but fixed order. */
const mixUp = (each: LabelMission['each']) => { const all = each.flatMap(e => Array.from({ length: e.n }, (_, i) => item(e.from, i + 1, e.group))); return all.map((it, i) => ({ it, o: (i * 7 + 3) % all.length })).sort((a, b) => a.o - b.o).map(x => x.it); };
/** The examples of a labelling mission, with the labels they start with (-1: none yet). */
export function labelItems(m: LabelMission): { items: Item[]; start: number[] } {
  const mixed = mixUp(m.each);
  const left = m.each.map(() => m.wrong / m.each.length);
  return { items: mixed, start: mixed.map(it => (!m.wrong ? -1 : left[it.group]-- > 0 ? 1 - it.group : it.group)) };
}
export const mixItems = (m: { rows: Row[] }, counts: Record<string, number>): Item[] => m.rows.flatMap(r => Array.from({ length: counts[r.id] }, (_, i) => item(r.from, i + 1, r.group)));
export function learn(items: Item[], labels: number[], groups: number) { const ex: Example[] = items.map((it, i) => ({ x: features(it), y: labels[i] })); return train(ex, groups); }

/** Sorting without labels: which box each photo lands in, and whether the boxes make sense to people. */
export const sortItems = (m: SortMission) => mixUp(m.each);
export function sortBoxes(items: Item[], at: LookAt, k: number): { box: number[]; pure: boolean; whole: boolean } {
  const box = sortAlike(items.map(it => only(features(it), at)), k), kinds = (g: number) => new Set(items.filter((_, i) => box[i] === g).map(it => it.group)), boxes = (kind: number) => new Set(box.filter((_, i) => items[i].group === kind));
  return { box, pure: Array.from({ length: k }, (_, g) => g).every(g => kinds(g).size === 1), whole: [...new Set(items.map(i => i.group))].every(kind => boxes(kind).size === 1) };
}
/** The alarm: what happens in each test photo if the bell rings from this sureness (in %). */
export function ringAt(r: Result[], watch: number, line: number): { missed: number; falsely: number; rings: (g: Guess) => boolean } {
  const rings = (g: Guess) => Math.round(g.all[watch] * 100) >= line, count = (hit: boolean, bell: boolean) => r.filter(x => (x.test.group === watch) === hit).reduce((s, x) => s + x.items.filter(i => rings(i.g) === bell).length, 0);
  return { rings, missed: count(true, false), falsely: count(false, true) };
}
export const unitOf = (m: Mission) => ((m.kind === 'label' || m.kind === 'mix') && m.media === 'sound' ? 'sound' : 'photo');
