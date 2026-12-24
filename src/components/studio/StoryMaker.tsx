'use client';
import { useRef, useState } from 'react';
import CrewArt from '@/components/CrewArt';
import Ambient from '@/components/play/Ambient';
import Cutscene, { PROPS, isProp } from '@/components/play/Cutscene';
import { sfx } from '@/components/play/fx';
import { crewMember, type CharId } from '@/lib/crew';
import { ACTS, CAPTION, CHARS, ENTERS, FX, PROP_LIST, S_ACTORS, S_SCENES, THEMES, toStory, type SScene, type StoryData } from '@/lib/studio';
import type { Actor, Prop } from '@/data/stories';
import { Choice, Maker, TextField, ThemePicker, useDraft, type MakerProps } from './parts';

const PROP_NAME: Record<Prop, string> = { rocket: 'Rocket', part: 'Rocket part', crate: 'Crate', spark: 'Spark', chest: 'Treasure chest', map: 'Map' };
export const nameOf = (w: Actor['who']) => (isProp(w) ? PROP_NAME[w] : crewMember(w as CharId).name);
export const ActorArt = ({ who }: { who: Actor['who'] }) => (isProp(who) ? PROPS[who]() : <CrewArt id={who as CharId} label="" still />);

/** One still scene, as it looks in the story. */
export function Still({ s, children }: { s: SScene; children?: React.ReactNode }) {
  return (
    <div className={'cs-stage st-still gm-theme-' + s.bg}>
      <Ambient theme={s.bg} layer="bg" /><div className={'cs-ground g-' + s.bg} />
      {children ?? s.actors.map((a, k) => <div key={k} className="st-actor" style={spot(a)}><div className="cs-art" style={a.flip ? { transform: 'scaleX(-1)' } : undefined}><ActorArt who={a.who} /></div></div>)}
    </div>
  );
}
const spot = (a: Actor): React.CSSProperties => { const z = a.size ?? 120; return { left: a.x + '%', bottom: (a.y ?? 6) + 19 + '%', width: z / 9.6 + 'cqw', height: (a.who === 'rocket' ? z * 1.4 : z) / 9.6 + 'cqw' }; };

export default function StoryMaker(props: MakerProps<StoryData>) {
  const d = useDraft('story', props.start, props.demo), { data, change } = d;
  const [step, setStep] = useState<0 | 1 | 2>(0), [at, setAt] = useState(0), [sel, setSel] = useState<number | null>(0), [playing, setPlaying] = useState(false);
  const n = Math.min(at, data.scenes.length - 1), s = data.scenes[n], a = sel !== null ? s.actors[sel] : undefined;
  const stage = useRef<HTMLDivElement>(null), drag = useRef<{ i: number; x: number; y: number; ax: number; ay: number } | null>(null);

  const scene = (patch: Partial<SScene>) => change(x => ({ ...x, scenes: x.scenes.map((o, i) => (i === n ? { ...o, ...patch } : o)) }));
  const actor = (i: number, patch: Partial<Actor>) => change(x => ({ ...x, scenes: x.scenes.map((o, k) => (k === n ? { ...o, actors: o.actors.map((q, j) => (j === i ? { ...q, ...patch } : q)) } : o)) }));
  const lim = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));
  const move = (i: number, x: number, y: number) => actor(i, { x: lim(x, 4, 96), y: lim(y, -8, 60) });

  const add = (who: Actor['who']) => {
    if (s.actors.length >= S_ACTORS) { sfx('bump'); return; }
    const taken = s.actors.map(o => o.x), x = [50, 25, 75, 38, 62].find(v => !taken.some(t => Math.abs(t - v) < 10)) ?? 50;
    scene({ actors: [...s.actors, { who, x, y: 4, size: isProp(who) ? 90 : 150 }] }); setSel(s.actors.length); sfx('pop');
  };
  const scenes = (list: SScene[], go: number) => { change(x => ({ ...x, scenes: list })); setAt(go); setSel(null); sfx('pop'); };
  const L = data.scenes;

  return (
    <Maker kind="story" d={d} props={props} steps={['Make', 'Watch it']} step={step} setStep={v => { setStep(v); setPlaying(v === 1); }} theme={s.bg}>
      {step === 1 ? (
        <div className="st-share"><section className="st-card"><h2>{d.title || 'Your story'}</h2><p>How does it feel? You can go back and change anything.</p>
          <div className="gm-row center"><button type="button" className="gm-bigbtn" onClick={() => setPlaying(true)}>▶ Watch again</button><button type="button" className="gm-bigbtn small" onClick={() => { setStep(2); void d.push(); }}>Next: share ▶</button></div></section>
          {playing && <Cutscene story={toStory(d.title || 'My story', data)} quiet onClose={() => setPlaying(false)} />}</div>
      ) : (
        <div className="st-make">
          <section className="st-left">
            <div ref={stage} className="st-stagebox"
              onPointerMove={e => { const g = drag.current, b = stage.current?.getBoundingClientRect(); if (g && b) move(g.i, g.ax + (e.clientX - g.x) / b.width * 100, g.ay - (e.clientY - g.y) / b.height * 100); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
              <Still s={s}>{s.actors.map((o, i) => (
                <button key={i} type="button" className={'st-actor' + (sel === i ? ' on' : '')} style={spot(o)} aria-label={`${nameOf(o.who)}. Drag to move, or use the arrow keys.`} aria-pressed={sel === i}
                  onPointerDown={e => { e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); setSel(i); drag.current = { i, x: e.clientX, y: e.clientY, ax: o.x, ay: o.y ?? 4 }; }}
                  onFocus={() => setSel(i)}
                  onKeyDown={e => { const k = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, 3], ArrowDown: [0, -3] }[e.key]; if (k) { e.preventDefault(); move(i, o.x + k[0], (o.y ?? 4) + k[1]); } }}>
                  <span className="cs-art" style={o.flip ? { transform: 'scaleX(-1)' } : undefined}><ActorArt who={o.who} /></span>
                </button>))}
              </Still>
              <div className="cs-caption st-cap">{s.speaker && <b>{crewMember(s.speaker).name}</b>}<p>{s.caption || <i>Write what happens below…</i>}</p></div>
            </div>
            <ol className="st-film" aria-label="Scenes">
              {L.map((x, i) => <li key={i}><button type="button" className={i === n ? 'on' : ''} aria-label={`Scene ${i + 1}`} aria-pressed={i === n} onClick={() => { setAt(i); setSel(null); sfx('click'); }}><Still s={x} /><b>{i + 1}</b></button></li>)}
              {L.length < S_SCENES && <li><button type="button" className="st-add" onClick={() => scenes([...L.slice(0, n + 1), { bg: s.bg, caption: '', actors: s.actors.map(o => ({ ...o })) }, ...L.slice(n + 1)], n + 1)}>+<span>New scene</span></button></li>}
            </ol>
            <div className="st-size">
              <button type="button" disabled={n === 0} onClick={() => { const c = [...L]; [c[n - 1], c[n]] = [c[n], c[n - 1]]; scenes(c, n - 1); }}>◀ Move earlier</button>
              <button type="button" disabled={n === L.length - 1} onClick={() => { const c = [...L]; [c[n + 1], c[n]] = [c[n], c[n + 1]]; scenes(c, n + 1); }}>Move later ▶</button>
              <button type="button" disabled={L.length === 1} onClick={() => scenes(L.filter((_, i) => i !== n), Math.max(0, n - 1))}>🗑 Delete scene</button>
            </div>
          </section>
          <section className="st-right">
            <TextField label={`Scene ${n + 1}: what happens?`} value={s.caption} max={CAPTION} rows={3} placeholder="One or two short sentences." onChange={caption => scene({ caption })} />
            <Choice label="Who is speaking?" value={s.speaker ?? ''} options={[{ id: '', name: 'The storyteller' }, ...CHARS.map(c => ({ id: c as string, name: crewMember(c).name }))]} onChange={v => scene({ speaker: (v || undefined) as CharId | undefined })} />
            <fieldset className="st-field"><legend>Add someone or something ({s.actors.length} of {S_ACTORS})</legend>
              <div className="st-chars">{[...CHARS, ...PROP_LIST].map(c => <button key={c} type="button" disabled={s.actors.length >= S_ACTORS} aria-label={`Add ${nameOf(c)}`} title={nameOf(c)} onClick={() => add(c)}><ActorArt who={c} /></button>)}</div></fieldset>
            {a && sel !== null && <fieldset className="st-field st-sel"><legend>{nameOf(a.who)}</legend>
              <div className="st-two"><Choice label="How it arrives" value={a.enter ?? ''} options={ENTERS} onChange={v => actor(sel, { enter: v || undefined })} /><Choice label="What it does" value={a.act ?? ''} options={ACTS} onChange={v => actor(sel, { act: v || undefined })} /></div>
              <label className="st-range"><span>Size</span><input type="range" min={40} max={260} step={10} value={a.size ?? 120} onChange={e => actor(sel, { size: Number(e.target.value) })} /></label>
              <div className="st-pills"><button type="button" aria-pressed={!!a.flip} className={a.flip ? 'on' : ''} onClick={() => { actor(sel, { flip: !a.flip }); sfx('turn'); }}>↔ Turn around</button><button type="button" onClick={() => { scene({ actors: s.actors.filter((_, i) => i !== sel) }); setSel(null); sfx('pop'); }}>🗑 Take out</button></div>
            </fieldset>}
            <ThemePicker label="Where are we?" value={s.bg} onChange={bg => scene({ bg })} />
            <div className="st-two"><Choice label="Special effect" value={s.fx ?? ''} options={FX} onChange={v => scene({ fx: (v || undefined) as SScene['fx'] })} />
              <Choice label="Music for the whole story" value={data.music} options={[{ id: 'story', name: 'Story theme' }, ...THEMES.map(t => ({ id: t.id as string, name: t.name }))]} onChange={music => change({ music })} /></div>
          </section>
        </div>
      )}
    </Maker>
  );
}
