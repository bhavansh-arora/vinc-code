'use client';
import { useMemo, useState } from 'react';
import { sfx } from '@/components/play/fx';
import type { SortMission } from '@/data/ailab';
import { sceneOf, sortBoxes, sortItems } from '@/lib/ailab/missions';
import type { LookAt } from '@/lib/ailab/sort';
import { helpLines } from '@/lib/ailab/voice';
import Listen from './Listen';
import { useDone } from './Mission';
import { Ending, Photo, Say } from './Parts';

const LOOK: { id: LookAt; icon: string; name: string }[] = [{ id: 'colour', icon: '🎨', name: 'Colours' }, { id: 'shape', icon: '📐', name: 'Shapes and edges' }];
/** No labels: Vinc puts photos together that look alike, and the student finds out what "alike" means. */
export default function SortLab({ m, done, save }: { m: SortMission; done: boolean; save: boolean }) {
  const items = useMemo(() => sortItems(m), [m]), help = helpLines(m), [at, setAt] = useState<LookAt>('colour'), [k, setK] = useState(2), [out, setOut] = useState<(ReturnType<typeof sortBoxes> & { at: LookAt; k: number }) | null>(null), [names, setNames] = useState<Record<number, number>>({}), [ok, right] = useDone(m.id, done, save);
  const same = out?.at === at && out.k === k, solved = !!out && out.pure && out.whole, kind = (b: number) => items[out!.box.indexOf(b)].group, named = solved && Array.from({ length: out.k }, (_, b) => b).every(b => names[b] === kind(b));
  const go = () => { const r = sortBoxes(items, at, k); setOut({ ...r, at, k }); setNames({}); sfx(r.pure && r.whole ? 'win' : 'spark'); };
  const give = (b: number, g: number) => { setNames(n => ({ ...n, [b]: g })); sfx(kind(b) === g ? 'spark' : 'bump'); };
  const pic = (i: number) => <Photo key={items[i].key} scene={sceneOf(items[i].from, items[i].seed)} />;
  return (
    <div className="stack">
      <section className="card stack" style={{ gap: 14 }} aria-label="The photos"><div className="spread"><h2>The box</h2><span className="small muted">{items.length} photos, no labels</span></div>
        <div className="al-note"><p>{m.first}</p><Listen line={help[0]} /></div>
        {!out && <div className="al-boxes one"><div className="al-box">{items.map((_, i) => pic(i))}</div></div>}
        <div className="al-sortby"><fieldset><legend>He looks at</legend>{LOOK.map(x => <button type="button" key={x.id} aria-pressed={at === x.id} onClick={() => { setAt(x.id); sfx('click'); }}><span aria-hidden="true">{x.icon}</span> {x.name}</button>)}</fieldset>
          <fieldset><legend>Boxes</legend>{[2, 3, 4].map(n => <button type="button" key={n} aria-pressed={k === n} aria-label={`${n} boxes`} onClick={() => { setK(n); sfx('click'); }}>{n}</button>)}</fieldset>
          <button type="button" className="btn primary al-go" disabled={same} onClick={go}>🧺 {out ? 'Sort again' : 'Let him sort'}</button></div>
        {out && <><div className="al-boxes" role="status" aria-label={`Sorted into ${out.k} boxes`}>{Array.from({ length: out.k }, (_, b) => (
          <div key={b} className={'al-boxed' + (solved && names[b] === kind(b) ? ' ok' : '')}><b>{solved && names[b] === kind(b) ? `${m.groups[names[b]].icon} ${m.groups[names[b]].name}` : `Box ${b + 1}`}</b><div className="al-box">{items.map((_, i) => (out.box[i] === b ? pic(i) : null))}</div>
            {solved && names[b] !== kind(b) && <div className="al-pick" role="group" aria-label={`Name for box ${b + 1}`}>{m.groups.map((g, i) => <button type="button" key={g.name} title={g.name} aria-label={g.name} aria-pressed={names[b] === i} onClick={() => give(b, i)}>{g.icon}</button>)}</div>}</div>))}</div>
          {!same && <p className="small muted">You changed something. Press “Sort again”.</p>}</>}
      </section>
      {out && same && (solved ? (named ? <Say kind="good"><b>Now the boxes have names, and the names came from you.</b><p>{m.idea}</p></Say> : <Say who="hoot" kind="show" line={help[4]}><b>{m.name}</b></Say>)
        : <Say who="hoot" kind="hint" line={help[out.at === 'colour' ? 1 : out.whole ? 2 : 3]}><b>{out.at === 'colour' ? 'Look at the cloths under the toys.' : out.whole ? 'Two kinds share a box.' : 'One kind is in two boxes.'}</b><p>{out.at === 'colour' ? m.byColour : out.whole ? m.tooFew : m.tooMany}</p></Say>)}
      {(named || done) && <Ending m={m} done={done} ok={ok} onRight={right} />}
    </div>);
}
