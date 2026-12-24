'use client';
import { useState } from 'react';
import { features, item, learn, sceneOf } from '@/lib/ailab/missions';
import { guess } from '@/lib/ailab/model';
import type { Source } from '@/data/ailab';
import { Photo } from './Parts';

const TESTS = ([['kite-room', 0, 1003], ['balloon-sky', 1, 1004], ['kite-room', 0, 1006], ['balloon-sky', 1, 1007], ['kite-room', 0, 1009], ['balloon-sky', 1, 1010]] as [Source, number, number][]).map(([f, g, s]) => item(f, s, g));
const NAMES = ['Kite', 'Balloon'];
/** The landing page's taste of the AI Lab: the same model as in the mission, trained when the button is pressed. */
export default function LabPeek() {
  const [out, setOut] = useState<{ both: boolean; said: number[] } | null>(null);
  const run = (both: boolean) => {
    const rows: [Source, number][] = both ? [['kite-sky', 0], ['kite-room', 0], ['balloon-sky', 1], ['balloon-room', 1]] : [['kite-sky', 0], ['balloon-room', 1]], it = rows.flatMap(([f, g]) => Array.from({ length: both ? 6 : 12 }, (_, i) => item(f, i + 1, g)));
    const { model } = learn(it, it.map(x => x.group), 2); setOut({ both, said: TESTS.map(t => guess(model, features(t)).best) });
  };
  const right = out ? out.said.filter((s, i) => s === TESTS[i].group).length : 0;
  return (
    <div className="lp-peek"><b>Try it: teach Vinc kites and balloons</b>
      <div className="lp-peekbtns"><button type="button" aria-pressed={out?.both === false} onClick={() => run(false)}>24 photos: kites in the sky, balloons in a room</button><button type="button" aria-pressed={out?.both === true} onClick={() => run(true)}>24 photos: both, in both places</button></div>
      <div className="lp-peekgrid">{TESTS.map((t, i) => { const ok = out && out.said[i] === t.group; return <figure key={t.key} className={out ? (ok ? 'ok' : 'no') : ''}><Photo scene={sceneOf(t.from, t.seed)} /><figcaption>{out ? <><span aria-hidden="true">{ok ? '✓' : '✗'}</span> {NAMES[out.said[i]]}</> : '?'}</figcaption></figure>; })}</div>
      <p role="status">{!out ? 'Choose his 24 photos. He learns from them, then names these six new ones.' : out.both ? `${right} of 6 right. Same number of photos, better photos.` : `${right} of 6 right! He never learned what a kite is. He learned “blue behind it means kite”.`}</p></div>);
}
