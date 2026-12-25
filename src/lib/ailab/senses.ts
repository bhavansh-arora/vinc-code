/**
 * Lets a student's own AI (or one taught a minute ago) recognise the signs of a Vinc Studio game while it is played.
 * Everything here runs in the browser; the game only hears "sign 2 was recognised".
 */
import { train, type Guess, type Model } from './model';
import type { Kept, OwnMode } from './keep';

/** Examples each group needs before it can be trained. */
export const ENOUGH = 5;
export interface Brain { name: string; mode: OwnMode; model: Model; groups: string[]; /** For each group: the number of its sign in the game, or -1. */ signs: number[] }

/** An extra group for the camera: what he sees when nobody shows a sign. It never does anything in a game. */
export const NOTHING = 'Nothing';
const plain = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
/** Can this AI play a game with these signs? It may know more, for example "Nothing". */
export const knows = (k: Pick<Kept, 'groups'>, signs: string[]) => k.groups.length >= 2 && k.groups.every(g => g.list.length >= ENOUGH) && signs.every(s => k.groups.some(g => plain(g.name) === plain(s)));
/** The groups that can become signs of a game, or an empty list when this AI is not ready for one. */
export function signsOf(k: Pick<Kept, 'groups'>): string[] {
  const all = k.groups.map(g => g.name.replace(/\s+/g, ' ').trim()), real = all.filter(n => plain(n) !== plain(NOTHING)), use = (real.length >= 2 ? real : all).slice(0, 4);
  return use.length >= 2 && use.every(Boolean) && new Set(all.map(plain)).size === all.length && k.groups.every(g => g.list.length >= ENOUGH) ? use : [];
}
export function brainOf(k: Pick<Kept, 'groups' | 'mode' | 'name'>, signs: string[]): Brain & { curve: number[] } {
  const { model, curve } = train(k.groups.flatMap((g, y) => g.list.map(e => ({ x: e.x, y }))), k.groups.length);
  return { name: k.name, mode: k.mode, groups: k.groups.map(g => g.name), signs: k.groups.map(g => signs.findIndex(s => plain(s) === plain(g.name))), model, curve };
}

/** For the camera: a sign counts when he is sure for a few looks in a row, and again only after something else was seen. */
export class Steady {
  private now = -1; private run = 0; private said = -1;
  constructor(private line: number, private looks = 3) {}
  see(g: Guess): number | null {
    const at = g.sure >= this.line ? g.best : -1;
    if (at === this.now) this.run++; else { this.now = at; this.run = 1; }
    if (this.run < this.looks || at === this.said) return null;
    this.said = at; return at < 0 ? null : at;
  }
}

/** For the microphone: waits for a sound that is clearly louder than the room, and gives it back as one recording. */
export class Ear {
  /** How loud it is now, from 0 to 1. */
  level = 0;
  private room = 0.01; private before: Float32Array[] = []; private got: Float32Array[] | null = null; private size = 0; private top = 0; private low = 1; private quiet = 0; private rest = 0;
  constructor(private rate: number) {}
  /** Give it the sound in small pieces (about a hundredth of a second). */
  hear(piece: Float32Array): Float32Array | null {
    let p = 0; for (const v of piece) p = Math.max(p, Math.abs(v)); this.level = p; const sec = piece.length / this.rate;
    if (!this.got) {
      this.before.push(piece); if (this.before.length * sec > 0.06) this.before.shift();
      if (this.rest > 0) { this.rest -= sec; return null; }
      if (p > Math.max(0.04, this.room * 4)) { this.got = this.before; this.before = []; this.size = this.got.reduce((n, b) => n + b.length, 0); this.top = p; this.low = p; this.quiet = 0; }
      else this.room += (p - this.room) * 0.04;
      return null;
    }
    this.got.push(piece); this.size += piece.length; this.top = Math.max(this.top, p); this.low = Math.min(this.low, p);
    this.quiet = p < Math.max(0.02, this.top * 0.08, this.room * 2) ? this.quiet + sec : 0;
    const long = this.size / this.rate; if (long < 1 && this.quiet < 0.16) return null;
    // It never became quiet: the room is loud, so listen for something louder next time.
    if (this.quiet < 0.16) this.room = Math.max(this.room, this.low);
    // A short sound is over early. The rest is filled with the quiet that came after it, so nobody has to wait a full second.
    const all = new Float32Array(Math.ceil(this.rate * 1.05)), tail = Math.max(1, Math.floor(this.rate * Math.min(this.quiet, 0.12))); let at = 0;
    for (const b of this.got) { if (at >= all.length) break; all.set(b.subarray(0, all.length - at), at); at += b.length; }
    for (let i = at; i < all.length; i++) all[i] = this.quiet >= 0.16 ? all[i - tail] : 0;
    this.got = null; this.rest = 0.12; return all;
  }
}
