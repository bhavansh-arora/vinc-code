'use client';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { sfx } from '@/components/play/fx';
import { MISSIONS, missionById, type LabelMission, type Mission as M, type MixMission } from '@/data/ailab';
import { features, isSound, labelItems, learn, mixItems, overall, runTest, sceneOf, soundPic, type Item, type Result } from '@/lib/ailab/missions';
import { guess, type Model } from '@/lib/ailab/model';
import { scenePixels, whereLooked } from '@/lib/ailab/picture';
import { readySound, type ReadySound } from '@/lib/ailab/sound';
import { Meter, Photo, playPcm, Quiz, saveDone, Say, SoundPic, Squares, Tag, Training } from './Parts';

const hear = (it: Item) => playPcm(readySound(it.from as ReadySound, it.seed));

/** One example close up: the photo, the squares the model gets, and where it looked. */
function Closer({ it, model, m, close }: { it: Item; model: Model; m: M; close: () => void }) {
  const g = guess(model, features(it)), sound = isSound(it.from), scene = sound ? null : sceneOf(it.from, it.seed), px = useMemo(() => (scene ? scenePixels(scene) : null), [it.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="al-closer" role="group" aria-label="A closer look"><div className="spread"><b>A closer look</b><button type="button" className="btn small quiet" onClick={close}>Close</button></div>
      <div className="al-views">{scene && px ? <><figure><Photo scene={scene} /><figcaption>The photo</figcaption></figure><figure><Squares px={px} label="The photo as 32 by 32 squares" /><figcaption>What Vinc gets: 32 × 32 squares</figcaption></figure>
        <figure><Photo scene={scene} looked={whereLooked(model, features(it), g.best)} label="The parts that decided his answer" /><figcaption>What decided his answer</figcaption></figure></> : <figure><SoundPic pic={soundPic(it)} label="Sound picture" /><figcaption>The sound picture</figcaption></figure>}</div>
      <div className="stack" style={{ gap: 6 }}>{m.groups.slice(0, g.all.length).map((x, i) => <Meter key={x.name} label={`${x.icon} ${x.name}`} value={Math.round(g.all[i] * 100)} />)}</div>
      {sound && <div><button type="button" className="btn small" onClick={() => hear(it)}>▶ Play</button></div>}
    </div>);
}
function Results({ title, res, m, model, goal }: { title: string; res: Result[]; m: M; model: Model; goal?: number }) {
  const [look, setLook] = useState<Item | null>(null);
  return (
    <section className="card stack" style={{ gap: 14 }} aria-label={title}><div className="spread"><h2>{title}</h2><b className="al-big">{overall(res)}% right</b></div>
      {res.map(r => (
        <div key={r.test.id} className="stack" style={{ gap: 8 }}>{goal !== undefined && res.length > 1 && <Meter label={r.test.label} value={r.score} goal={goal} />}
          <div className={'al-grid small' + (r.test.n <= 5 && isSound(r.test.from) ? ' few' : '')}>{r.items.slice(0, 10).map(({ it, g }) => (
            <button type="button" key={it.key} className={'al-shot' + (look?.key === it.key ? ' on' : '')} onClick={() => { setLook(it); sfx('click'); }} aria-label={`${isSound(it.from) ? 'A sound' : sceneOf(it.from, it.seed).what}. Vinc says ${m.groups[g.best].name}, ${Math.round(g.sure * 100)}% sure: ${g.best === r.test.group ? 'right' : 'wrong'}. Look closer.`}>
              {isSound(it.from) ? <SoundPic pic={soundPic(it)} label="" /> : <Photo scene={sceneOf(it.from, it.seed)} label="" />}<Tag g={m.groups[g.best]} ok={g.best === r.test.group} /></button>))}</div>
          {look?.from === r.test.from && <Closer key={look.key} it={look} model={model} m={m} close={() => setLook(null)} />}
        </div>))}
      {!look && <p className="small muted">Tap one to see what Vinc saw.</p>}
    </section>);
}

type Step = { model: Model; curve: number[]; res: Result[]; easy: Result[] };
export default function Mission({ id, done, save }: { id: string; done: boolean; save: boolean }) {
  const m = missionById(id)!, next = MISSIONS.find(x => x.n === m.n + 1), first = useMemo(() => (m.kind === 'label' ? labelItems(m) : null), [m]);
  const [labels, setLabels] = useState<number[]>(first?.start ?? []), [counts, setCounts] = useState<Record<string, number>>(m.kind === 'mix' ? Object.fromEntries(m.rows.map(r => [r.id, r.start])) : {});
  const [busy, setBusy] = useState<Step | 'work' | null>(null), [out, setOut] = useState<Step | null>(null), [stale, setStale] = useState(false), [seen, setSeen] = useState(false), [tried, setTried] = useState(0), [won, setWon] = useState(false), [ok, setOk] = useState(done);
  const below = useRef<HTMLDivElement>(null), order = useMemo(() => [0, 1, 2, 3].sort((a, b) => ((a * 5 + m.n * 3) % 7) - ((b * 5 + m.n * 3) % 7)), [m]);
  // Every group that had photos needs at least one, or there is nothing to learn from.
  const empty = m.kind === 'mix' ? m.groups.find((_, g) => { const rs = m.rows.filter(r => r.group === g); return rs.some(r => r.start) && !rs.some(r => counts[r.id]); }) : undefined;
  const ready = m.kind === 'mix' ? !empty : labels.every(l => l >= 0), items = first?.items ?? [];
  const start = () => {
    setBusy('work'); sfx('pop');
    // Let the button repaint first: the numbers take a moment on a slow phone.
    setTimeout(() => {
      const it = m.kind === 'mix' ? mixItems(m, counts) : items, groups = m.kind === 'mix' ? Math.max(...it.map(x => x.group)) + 1 : m.groups.length, r = learn(it, m.kind === 'mix' ? it.map(x => x.group) : labels, groups);
      setBusy({ ...r, res: (m.kind === 'mix' ? m.hard : m.tests).map(t => runTest(r.model, t)), easy: m.kind === 'mix' ? m.easy.map(t => runTest(r.model, t)) : [] });
    }, 60);
  };
  const finish = () => {
    if (!busy || busy === 'work') return; const s = busy; setOut(s); setBusy(null); setStale(false); setTried(t => t + 1);
    const good = s.res.every(r => r.score >= m.goal) && (m.kind === 'label' || s.easy.every(r => r.test.n < 5 || r.score >= m.goal)), show = m.kind === 'label' || seen;
    if (show && good && !won) { setWon(true); sfx('win'); } else sfx(show ? (good ? 'spark' : 'bump') : 'spark');
    setTimeout(() => below.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }), 60);
  };
  const right = () => { if (!ok) { setOk(true); if (save) saveDone(id); } };
  const good = !!out && out.res.every(r => r.score >= m.goal) && out.easy.every(r => r.test.n < 5 || r.score >= m.goal), open = m.kind === 'label' || seen;
  const trainer = <div className="stack" style={{ gap: 10 }}>{busy ? (busy === 'work' ? <div className="al-train" role="status"><b>Getting the numbers ready…</b></div> : <Training curve={busy.curve} onEnd={finish} />)
    : <div className="row"><button type="button" className="btn primary al-go" disabled={!ready || (!!out && !stale)} onClick={start}>{tried ? '🧠 Train him again' : '🧠 Train Vinc'}</button><span className="small muted">{empty ? `He needs at least one photo for “${empty.name}”.` : !ready ? `${labels.filter(l => l < 0).length} to label` : out && !stale ? 'Change something first, then train again.' : ''}</span></div>}</div>;
  return (
    <div className="stack">
      {m.kind === 'label' ? <LabelBoard m={m} items={items} labels={labels} lock={!!busy || (m.wrong > 0 && !tried)} set={(i, g) => { if (labels[i] === g) return; setLabels(l => l.map((x, j) => (j === i ? g : x))); setStale(true); sfx('drop'); }} foot={trainer} note={tried ? (won ? null : m.fix) : m.first} />
        : <MixBoard m={m} counts={counts} open={seen} lock={!!busy} set={(r, n) => { setCounts(c => ({ ...c, [r]: n })); setStale(true); }} foot={trainer} />}
      <div ref={below} className="stack al-below">
        {out && !busy && <>
          {m.kind === 'mix' && !seen && <><Results title={m.easyTitle} res={out.easy} m={m} model={out.model} /><Say who="hoot" kind="show"><b>{m.easySay}</b><p><button type="button" className="btn primary small" onClick={() => { setSeen(true); sfx('bump'); }}>{m.reveal}</button></p></Say></>}
          {open && <><Results title={m.kind === 'mix' ? m.hardTitle : 'Things he has never met'} res={out.res} m={m} model={out.model} goal={m.goal} />
            {good ? <Say kind="good"><b>{tried > 1 ? 'Now he gets it!' : 'He learned it from you!'}</b><p>{m.idea}</p></Say>
              : m.kind === 'mix' ? <Say who="hoot" kind="hint"><b>{tried === 1 ? m.problem : 'Better, but look at the lowest score.'}</b>{tried === 1 && id === 'unknown' && <p>He was {out.res[0].sure}% sure on average.</p>}<p>{m.fix}</p></Say>
                : <Say who="hoot" kind="hint"><b>{m.wrong ? 'He copies what the labels say.' : 'Not every group is safe yet.'}</b><p>{m.fix}</p></Say>}</>}
        </>}
        {(won || done) && <>
          <Quiz check={m.check} order={order} done={done} onRight={right} />
          {ok && <section className="al-finish"><div className="al-star" aria-hidden="true">★</div><div className="stack" style={{ gap: 8 }}><h2>Mission {m.n} done</h2><p><b>Remember:</b> {m.idea}</p><p><b>In the real world:</b> {m.life}</p><p><b>Talk about it:</b> {m.talk}</p>
            <div className="row">{next ? <Link className="btn primary" href={`/ai-lab/${next.id}`}>Next: {next.title}</Link> : <a className="btn primary" href="/ai-lab/own">Build my own AI</a>}<Link className="btn" href="/ai-lab">All missions</Link></div></div></section>}
        </>}
      </div>
    </div>);
}

function LabelBoard({ m, items, labels, lock, set, foot, note }: { m: LabelMission; items: Item[]; labels: number[]; lock: boolean; set: (i: number, g: number) => void; foot: React.ReactNode; note: string | null }) {
  return (
    <section className="card stack" style={{ gap: 14 }} aria-label="His examples"><div className="spread"><h2>His examples</h2><span className="small muted">{items.length} {m.media === 'sound' ? 'sounds' : 'photos'}</span></div>
      {note && <p className="al-note">{note}</p>}
      <ol className={'al-grid' + (m.media === 'sound' ? ' sounds' : items.length > 12 ? ' eight' : '')}>{items.map((it, i) => (
        <li key={it.key} className={'al-card' + (labels[i] >= 0 ? ' set' : '')}>{m.media === 'sound' ? <button type="button" className="al-play" onClick={() => hear(it)} aria-label={`Play sound ${i + 1}`}><SoundPic pic={soundPic(it)} label="" /><span aria-hidden="true">▶</span></button> : <Photo scene={sceneOf(it.from, it.seed)} />}
          <div className="al-pick" role="group" aria-label={`Label for ${m.media === 'sound' ? 'sound' : 'photo'} ${i + 1}`}>{m.groups.map((g, k) => <button type="button" key={g.name} aria-pressed={labels[i] === k} aria-label={g.name} title={g.name} disabled={lock} onClick={() => set(i, k)}>{g.icon}</button>)}</div></li>))}</ol>
      <div className="al-key">{m.groups.map(g => <Tag key={g.name} g={g} />)}</div>{foot}
    </section>);
}
function MixBoard({ m, counts, open, lock, set, foot }: { m: MixMission; counts: Record<string, number>; open: boolean; lock: boolean; set: (row: string, n: number) => void; foot: React.ReactNode }) {
  const used = m.budget ? m.rows.filter(r => r.group === m.budget!.group).reduce((s, r) => s + counts[r.id], 0) : 0, room = m.budget ? m.budget.max - used : 99;
  return (
    <section className="card stack" style={{ gap: 14 }} aria-label="His examples"><div className="spread"><h2>His examples</h2><span className="small muted">{Object.values(counts).reduce((a, b) => a + b, 0)} photos</span></div>
      {m.budget && open && <p className="al-note">{m.budget.label} {room > 0 ? `${room} free.` : 'It is full: take some away before you add others.'}</p>}
      {m.rows.filter(r => open || r.start > 0).map(r => { const n = counts[r.id], canAdd = open && !r.fixed && n < r.max && (r.group !== m.budget?.group || room > 0); return (
        <div key={r.id} className="al-row"><div className="spread"><b>{r.label}</b>{open && !r.fixed ? <div className="al-count"><button type="button" aria-label={`Take one away: ${r.label}`} disabled={lock || !n} onClick={() => { set(r.id, n - 1); sfx('click'); }}>−</button><output aria-label={`Photos: ${r.label}`}>{n}</output><button type="button" aria-label={`Add one: ${r.label}`} disabled={lock || !canAdd} onClick={() => { set(r.id, n + 1); sfx('drop'); }}>+</button></div> : <span className="small muted">{n} photos</span>}</div>
          <div className="al-strip">{n ? Array.from({ length: n }, (_, i) => <Photo key={i} scene={sceneOf(r.from, i + 1)} label="" />) : <span className="small muted">No photos yet.</span>}</div></div>); })}
      {foot}
    </section>);
}
