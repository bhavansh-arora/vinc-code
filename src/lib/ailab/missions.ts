/** Turns the missions into photos, sounds and numbers. Training examples and test examples never share a seed. */
import type { LabelMission, MixMission, Source, Test } from '@/data/ailab';
import { guess, train, type Example, type Guess, type Model } from './model';
import { pictureFeatures, scenePixels, type Scene } from './picture';
import * as S from './scenes';
import { readySound, READY, soundFeatures, soundPicture, type ReadySound } from './sound';

const TEST_FROM = 1000;
const place = (i: number): S.Place => (i % 2 ? 'sky' : 'room');
export const isSound = (from: Source): from is ReadySound => from in READY;
export function sceneOf(from: Source, i: number): Scene {
  switch (from) {
    case 'dry': return S.dry(i); case 'wet': return S.wet(i);
    case 'kite-sky': return S.kite(i, 'sky'); case 'kite-room': return S.kite(i, 'room'); case 'kite': return S.kite(i, place(i));
    case 'balloon-sky': return S.balloon(i, 'sky'); case 'balloon-room': return S.balloon(i, 'room'); case 'balloon': return S.balloon(i, place(i));
    case 'walker': return S.walker(i); case 'wheeler': return S.wheeler(i);
    case 'not-student': return S.notStudent(i * 3 + (i % 2));
    default: return S.other(i);
  }
}
export interface Item { key: string; from: Source; seed: number; group: number }
export const item = (from: Source, seed: number, group: number): Item => ({ key: `${from}-${seed}`, from, seed, group });
const cache = new Map<string, Float32Array>(), pics = new Map<string, Float32Array>();
export function soundPic(it: Item) { let p = pics.get(it.key); if (!p) pics.set(it.key, p = soundPicture(readySound(it.from as ReadySound, it.seed))); return p; }
export function features(it: Item): Float32Array { let x = cache.get(it.key); if (!x) cache.set(it.key, x = isSound(it.from) ? soundFeatures(soundPic(it)) : pictureFeatures(scenePixels(sceneOf(it.from, it.seed)))); return x; }

export interface Result { test: Test; score: number; sure: number; items: { it: Item; g: Guess }[] }
export function runTest(model: Model, t: Test): Result {
  const items = Array.from({ length: t.n }, (_, i) => { const it = item(t.from, TEST_FROM + i, t.group); return { it, g: guess(model, features(it)) }; });
  return { test: t, items, score: Math.round(items.filter(x => x.g.best === t.group).length / t.n * 100), sure: Math.round(items.reduce((s, x) => s + x.g.sure, 0) / t.n * 100) };
}
export const overall = (r: Result[]) => Math.round(r.reduce((s, x) => s + x.items.filter(i => i.g.best === x.test.group).length, 0) / r.reduce((s, x) => s + x.test.n, 0) * 100);

/** The examples of a labelling mission, in a mixed but fixed order, with the labels they start with (-1: none yet). */
export function labelItems(m: LabelMission): { items: Item[]; start: number[] } {
  const all = m.each.flatMap(e => Array.from({ length: e.n }, (_, i) => item(e.from, i + 1, e.group))), mixed = all.map((it, i) => ({ it, o: (i * 7 + 3) % all.length })).sort((a, b) => a.o - b.o).map(x => x.it);
  const left = m.each.map(() => m.wrong / m.each.length);
  return { items: mixed, start: mixed.map(it => (!m.wrong ? -1 : left[it.group]-- > 0 ? 1 - it.group : it.group)) };
}
export const mixItems = (m: MixMission, counts: Record<string, number>): Item[] => m.rows.flatMap(r => Array.from({ length: counts[r.id] }, (_, i) => item(r.from, i + 1, r.group)));
export function learn(items: Item[], labels: number[], groups: number) { const ex: Example[] = items.map((it, i) => ({ x: features(it), y: labels[i] })); return train(ex, groups); }
