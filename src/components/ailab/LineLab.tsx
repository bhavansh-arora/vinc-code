'use client';
import { useState } from 'react';
import { sfx } from '@/components/play/fx';
import type { LineMission } from '@/data/ailab';
import { learn, mixItems, overall, ringAt, runTest, sceneOf, type Item, type Result } from '@/lib/ailab/missions';
import type { Model } from '@/lib/ailab/model';
import { helpLines } from '@/lib/ailab/voice';
import { Closer, useDone } from './Mission';
import { Ending, Photo, Say, Training } from './Parts';

/** The student moves the line: from which sureness does the bell ring? */
export default function LineLab({ m, done, save }: { m: LineMission; done: boolean; save: boolean }) {
  const [busy, setBusy] = useState<{ model: Model; curve: number[]; res: Result[] } | null>(null), [out, setOut] = useState<typeof busy>(null), [open, setOpen] = useState(false), [line, setLine] = useState(m.start), [said, setSaid] = useState<{ line: number; missed: number; falsely: number } | null>(null), [look, setLook] = useState<Item | null>(null), [won, setWon] = useState(false), [ok, right] = useDone(m.id, done, save);
  const train = () => { sfx('pop'); const it = mixItems(m, Object.fromEntries(m.rows.map(r => [r.id, r.start]))), r = learn(it, it.map(x => x.group), m.groups.length); setBusy({ ...r, res: m.tests.map(t => runTest(r.model, t)) }); };
  const now = out ? ringAt(out.res, m.watch, line) : null, all = (hit: boolean) => m.tests.filter(t => (t.group === m.watch) === hit).reduce((s, t) => s + t.n, 0), help = helpLines(m);
  const good = !!said && !said.missed && said.falsely <= m.most;
  const use = () => { if (!now) return; setSaid({ line, missed: now.missed, falsely: now.falsely }); if (!now.missed && now.falsely <= m.most) { if (!won) sfx('win'); setWon(true); } else sfx('bump'); };
  return (
    <div className="stack">
      <section className="card stack" style={{ gap: 14 }} aria-label="His examples"><div className="spread"><h2>His examples</h2><span className="small muted">{m.rows.reduce((s, r) => s + r.start, 0)} photos</span></div>
        <p className="al-note">{m.first}</p>
        {m.rows.map(r => <div key={r.id} className="al-row"><div className="spread"><b>{r.label}</b><span className="small muted">{r.start} photos</span></div><div className="al-strip big">{Array.from({ length: r.start }, (_, i) => <Photo key={i} scene={sceneOf(r.from, i + 1)} label="" />)}</div></div>)}
        {busy ? <Training curve={busy.curve} onEnd={() => { setOut(busy); setBusy(null); sfx('spark'); }} /> : <div className="row"><button type="button" className="btn primary al-go" disabled={!!out} onClick={train}>🧠 Train Vinc</button>{out && <span className="small muted">Trained. Now it is about the bell.</span>}</div>}
      </section>
      {out && !open && <Say who="hoot" kind="show" line={help[0]}><b>First test: {overall(out.res)}% right.</b><p>{m.easySay}</p><p><button type="button" className="btn primary small" onClick={() => { setOpen(true); sfx('bump'); }}>{m.reveal}</button></p></Say>}
      {out && open && now && <>
        <section className="card stack" style={{ gap: 16 }} aria-label="One night"><h2>One night: {m.tests.reduce((s, t) => s + t.n, 0)} photos</h2>
          <div className="al-line"><label htmlFor="al-line">{m.ask}</label><div><input id="al-line" type="range" min={5} max={95} step={5} value={line} aria-valuetext={`${line}% sure`} onChange={e => { setLine(Number(e.target.value)); sfx('click'); }} /><output htmlFor="al-line">{line}%</output></div><div className="al-ends small muted" aria-hidden="true"><span>rings often</span><span>rings only when he is very sure</span></div></div>
          <div className="al-counts" role="status"><div className={now.missed ? 'bad' : 'good'}><b>{now.missed}</b><span>{m.missed}<br /><small>of {all(true)}</small></span></div><div className={now.falsely > m.most ? 'bad' : 'good'}><b>{now.falsely}</b><span>{m.falsely}<br /><small>of {all(false)}</small></span></div></div>
          {out.res.map(r => <div key={r.test.id} className="stack" style={{ gap: 8 }}><b>{r.test.label}</b>
            <div className="al-grid small">{r.items.map(({ it, g }) => { const bell = now.rings(g), fine = bell === (r.test.group === m.watch); return (
              <button type="button" key={it.key} className={'al-shot' + (look?.key === it.key ? ' on' : '')} onClick={() => { setLook(it); sfx('click'); }} aria-label={`${sceneOf(it.from, it.seed).what}. ${Math.round(g.all[m.watch] * 100)}% sure of an elephant, ${bell ? m.ring : m.quiet}: ${fine ? 'right' : 'wrong'}. Look closer.`}>
                <Photo scene={sceneOf(it.from, it.seed)} label="" /><span className={'al-tag ' + (fine ? 'ok' : 'no')}><b aria-hidden="true">{fine ? '✓' : '✗'}</b><span aria-hidden="true">{bell ? '🔔' : '💤'}</span> {Math.round(g.all[m.watch] * 100)}%</span></button>); })}</div>
            {look?.from === r.test.from && <Closer key={look.key} it={look} model={out.model} m={m} close={() => setLook(null)} />}</div>)}
          <p className="small muted">The number is how sure he is that it is an elephant. 🔔 He {m.ring}. 💤 He {m.quiet}.</p>
          <div className="row"><button type="button" className="btn primary al-go" disabled={said?.line === line} onClick={use}>🔔 Use {line}% tonight</button></div>
        </section>
        {said && said.line === line && (good ? <Say kind="good"><b>No elephant gets past, and {said.falsely === 1 ? 'only one cow woke' : `only ${said.falsely} cows woke`} the farmers.</b><p>{m.idea}</p></Say> : <Say who="hoot" kind="hint" line={help[said.missed ? 1 : 2]}><b>{said.missed ? `${said.missed} elephant${said.missed === 1 ? '' : 's'} missed.` : `${said.falsely} bells for a cow.`}</b><p>{said.missed ? m.tooLate : m.tooOften}</p></Say>)}
      </>}
      {(won || done) && <Ending m={m} done={done} ok={ok} onRight={right} />}
    </div>);
}
