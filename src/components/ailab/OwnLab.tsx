'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '@/components/play/fx';
import { guess, train, type Guess, type Model } from '@/lib/ailab/model';
import { pictureFeatures, SIDE, whereLooked } from '@/lib/ailab/picture';
import { heard, RATE, soundFeatures, soundPicture } from '@/lib/ailab/sound';
import { dropKept, KEEP_DAYS, KEEP_MOST, listKept, putKept, type Kept, type OwnMode } from '@/lib/ailab/keep';
import { audio, Heat, Meter, playPcm, saveDone, Say, SoundPic, Training } from './Parts';

type Mode = OwnMode;
/** An example. Closing the page forgets it, unless the student keeps the AI on this computer. */
interface Ex { id: number; x: Float32Array; img?: string; pcm?: Float32Array; pic?: Float32Array }
interface Grp { name: string; list: Ex[] }
const MODES: { id: Mode; icon: string; name: string; what: string; names: string[]; need: string }[] = [
  { id: 'camera', icon: '📷', name: 'Photos', what: 'Use a camera, or pictures from this computer.', names: ['Thumb up', 'Thumb down'], need: 'photos' },
  { id: 'draw', icon: '✏️', name: 'Drawings', what: 'Draw with a finger or the mouse. No camera needed.', names: ['Sun', 'House'], need: 'drawings' },
  { id: 'sound', icon: '🎤', name: 'Sounds', what: 'Clap, whistle, or say a word.', names: ['Clap', 'Whistle'], need: 'sounds' }
];
const MIN = 5, MAX = 30, MORE = ['Group 3', 'Group 4'];
let nextId = 1;
/** Fits any picture into a square, and gives back the numbers and a small preview. */
function look(src: CanvasImageSource, w: number, h: number, mirror = false): { x: Float32Array; img: string } {
  const c = document.createElement('canvas'), s = Math.min(w, h), g = c.getContext('2d', { willReadFrequently: true })!; c.width = c.height = 96;
  g.imageSmoothingQuality = 'high'; if (mirror) { g.translate(96, 0); g.scale(-1, 1); } g.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 96, 96);
  const d = g.getImageData(0, 0, 96, 96).data, px = new Float32Array(SIDE * SIDE * 3);
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) for (let k = 0; k < 3; k++) px[(Math.floor(y / 3) * SIDE + Math.floor(x / 3)) * 3 + k] += d[(y * 96 + x) * 4 + k] / 255 / 9;
  return { x: pictureFeatures(px), img: c.toDataURL('image/jpeg', 0.8) };
}

export default function OwnLab({ done, save, owner }: { done: boolean; save: boolean; /** The account that kept AIs belong to on this computer. */ owner: number }) {
  const [mode, setMode] = useState<Mode | null>(null), [groups, setGroups] = useState<Grp[]>([]), [err, setErr] = useState(''), [busy, setBusy] = useState<{ model: Model; curve: number[] } | null>(null), [model, setModel] = useState<Model | null>(null), [stale, setStale] = useState(false);
  const [last, setLast] = useState<{ ex: Ex; g: Guess } | null>(null), [marks, setMarks] = useState<{ said: number; was: number }[]>([]), [ok, setOk] = useState(done);
  const [kept, setKept] = useState<Kept[]>([]), [mine, setMine] = useState<{ id: number; name: string } | null>(null), [name, setName] = useState(''), [note, setNote] = useState(''), [unsaved, setUnsaved] = useState(false);
  useEffect(() => { let live = true; listKept(owner).then(l => { if (live) setKept(l); }).catch(() => { /* this browser keeps nothing: the lab works without it */ }); return () => { live = false; }; }, [owner]);
  const m = MODES.find(x => x.id === mode), changed = () => { setStale(true); setLast(null); setUnsaved(true); setNote(''); };
  const sure = () => !unsaved || !groups.some(g => g.list.length) || confirm('Start something else? What you did not keep will be forgotten.');
  const pick = (id: Mode) => { if (!sure()) return; setMode(id); setMine(null); setName(''); setNote(''); setUnsaved(false); setGroups(MODES.find(x => x.id === id)!.names.map(name => ({ name, list: [] }))); setModel(null); setBusy(null); setLast(null); setMarks([]); setErr(''); sfx('pop'); };
  const add = (k: number, ex: Omit<Ex, 'id'>[]) => { setGroups(gs => gs.map((g, i) => (i === k ? { ...g, list: [...g.list, ...ex.map(e => ({ ...e, id: nextId++ }))].slice(0, MAX) } : g))); changed(); };
  const few = groups.filter(g => g.list.length < MIN), sizes = groups.map(g => g.list.length), uneven = sizes.length > 0 && Math.max(...sizes) >= Math.min(...sizes) * 2 && Math.min(...sizes) >= MIN;
  const go = () => { sfx('pop'); setBusy(train(groups.flatMap((g, y) => g.list.map(e => ({ x: e.x, y }))), groups.length)); };
  const ask = (e: Omit<Ex, 'id'>) => { if (!model) return; setLast({ ex: { ...e, id: 0 }, g: guess(model, e.x) }); sfx('pop'); };
  const mark = (was: number) => { if (!last) return; const next = [...marks, { said: last.g.best, was }]; setMarks(next); sfx(last.g.best === was ? 'spark' : 'bump'); setLast(null); if (next.length >= 5 && !ok) { setOk(true); sfx('win'); if (save) saveDone('own'); } };
  const keep = async () => {
    const title = name.trim() || groups.map(g => g.name).join(' or '), t = Date.now();
    if (!mine && kept.length >= KEEP_MOST) { setNote(`You can keep ${KEEP_MOST}. Delete one first.`); return; }
    try {
      const id = await putKept({ ...(mine ? { id: mine.id } : {}), owner, name: title.slice(0, 30), mode: mode!, groups: groups.map(g => ({ name: g.name, list: g.list.map(({ x, img, pcm, pic }) => ({ x, img, pcm, pic })) })), saved: t, opened: t });
      setMine({ id, name: title }); setName(title.slice(0, 30)); setKept(await listKept(owner)); setUnsaved(false); setNote('Kept on this computer.'); sfx('spark');
    } catch { setNote('This browser could not keep it. A private window or a full disk can be the reason.'); }
  };
  const openKept = (k: Kept) => {
    if (!sure()) return; const gs = k.groups.map(g => ({ name: g.name, list: g.list.map(e => ({ ...e, id: nextId++ })) })), full = gs.every(g => g.list.length >= MIN);
    setMode(k.mode); setGroups(gs); setMine({ id: k.id!, name: k.name }); setName(k.name); setNote(''); setErr(''); setUnsaved(false); setBusy(null); setLast(null); setMarks([]); setStale(false);
    setModel(full ? train(gs.flatMap((g, y) => g.list.map(e => ({ x: e.x, y }))), gs.length).model : null); sfx('pop'); void putKept({ ...k, opened: Date.now() }).catch(() => {});
  };
  const drop = async (k: Kept) => { if (!confirm(`Delete “${k.name}” from this computer? This cannot be undone.`)) return; try { await dropKept(k.id!); setKept(l => l.filter(x => x.id !== k.id)); if (mine?.id === k.id) { setMine(null); setUnsaved(true); setNote(''); } sfx('click'); } catch { setNote('That did not work. Please try again.'); } };
  const right = marks.filter(x => x.said === x.was).length;
  return (
    <div className="stack">
      {kept.length > 0 && <section className="card stack" style={{ gap: 12 }} aria-label="My AIs on this computer"><div className="spread"><h2>My AIs on this computer</h2><span className="small muted">{kept.length} of {KEEP_MOST}</span></div>
        <ul className="al-kept">{kept.map(k => <li key={k.id} className={mine?.id === k.id ? 'on' : ''}><span className="al-keptpic" aria-hidden="true">{k.groups.map((g, i) => g.list[0]?.img ? <img key={i} src={g.list[0].img} alt="" /> : g.list[0]?.pic ? <SoundPic key={i} pic={g.list[0].pic} label="" /> : <span key={i}>{MODES.find(x => x.id === k.mode)!.icon}</span>)}</span>
          <span><b>{k.name}</b><small className="muted">{k.groups.map(g => `${g.name} ${g.list.length}`).join(', ')}</small></span><span className="row"><button type="button" className="btn small primary" disabled={mine?.id === k.id} onClick={() => openKept(k)} aria-label={`Open ${k.name}`}>{mine?.id === k.id ? 'Open now' : 'Open'}</button><button type="button" className="btn small quiet" onClick={() => drop(k)} aria-label={`Delete ${k.name}`}>Delete</button></span></li>)}</ul></section>}
      <section className="card stack" style={{ gap: 12 }}><div className="eyebrow">1 · Choose</div><h2>What will he learn from?</h2>
        <div className="al-modes">{MODES.map(x => <button type="button" key={x.id} aria-pressed={mode === x.id} onClick={() => mode !== x.id && pick(x.id)}><span aria-hidden="true">{x.icon}</span><b>{x.name}</b><small>{x.what}</small></button>)}</div>
        <p className="al-private"><span aria-hidden="true">🔒</span> <span><b>Nothing leaves this computer.</b> Photos, drawings and sounds are never sent. They are gone when you close the page, unless you press “Keep on this computer”. Take photos of things and hands, not of other people’s faces.</span></p>
        {err && <div className="alert error" role="alert">{err}</div>}
      </section>
      {m && <>
        <section className="card stack" style={{ gap: 14 }}><div className="eyebrow">2 · Collect examples</div><div className="spread"><h2>{MIN} or more {m.need} for each group</h2>{groups.length < 4 && <button type="button" className="btn small" onClick={() => { setGroups(g => [...g, { name: MORE[g.length - 2], list: [] }]); changed(); setModel(null); }}>+ Another group</button>}</div>
          <Collect key={mode} mode={m.id} groups={groups} add={add} fail={setErr}
            rename={(k, name) => { setGroups(gs => gs.map((g, i) => (i === k ? { ...g, name } : g))); setUnsaved(true); setNote(''); }} drop={(k, id) => { setGroups(gs => gs.map((g, i) => (i === k ? { ...g, list: g.list.filter(e => e.id !== id) } : g))); changed(); }}
            remove={k => { setGroups(gs => gs.filter((_, i) => i !== k)); changed(); setModel(null); setMarks([]); }} live={model && !stale && !busy ? ask : null} />
        </section>
        <section className="card stack" style={{ gap: 12 }}><div className="eyebrow">3 · Train</div>
          {busy ? <Training curve={busy.curve} onEnd={() => { setModel(busy.model); setBusy(null); setStale(false); setMarks([]); sfx('spark'); }} />
            : <div className="row"><button type="button" className="btn primary al-go" disabled={few.length > 0 || (!!model && !stale)} onClick={go}>{model ? '🧠 Train him again' : '🧠 Train Vinc'}</button><span className="small muted">{few.length ? `Still to come: ${few.map(g => `${MIN - g.list.length} for ${g.name || 'the group without a name'}`).join(', ')}.` : model && !stale ? 'Trained. Now test him below.' : 'Ready.'}</span></div>}
          {uneven && !busy && <p className="al-note">One group has at least twice as many examples as another. Vinc may start to prefer it.</p>}
        </section>
        {model && !busy && <section className="card stack" style={{ gap: 14 }}><div className="eyebrow">4 · Test</div><div className="spread"><h2>Show him something new</h2>{marks.length > 0 && <span className="badge plain">{right} of {marks.length} right</span>}</div>
          {stale ? <p className="al-note">You changed the examples. Train him again before you test.</p> : <p>Make a new example above and press <b>Ask Vinc</b>. Then tell him what it really was.</p>}
          {last && !stale && <div className="al-ask" role="status">
            <div className="al-preview">{last.ex.img ? <><img src={last.ex.img} alt="Your test" /><svg viewBox="0 0 100 100" aria-hidden="true"><Heat v={whereLooked(model, last.ex.x, last.g.best)} /></svg></> : last.ex.pic ? <SoundPic pic={last.ex.pic} label="Sound picture of your test" /> : null}</div>
            <div className="stack" style={{ gap: 10 }}><h3>I think: {groups[last.g.best].name}, {Math.round(last.g.sure * 100)}% sure</h3>{groups.map((g, i) => <Meter key={i} label={g.name} value={Math.round(last.g.all[i] * 100)} />)}
              <b className="small">What was it really?</b><div className="row">{groups.map((g, i) => <button type="button" key={i} className="btn small" onClick={() => mark(i)}>{g.name}</button>)}</div></div></div>}
          {marks.length > 0 && <div className="table-wrap"><table className="data"><thead><tr><th>Really was</th><th className="num">Tests</th><th className="num">Right</th></tr></thead><tbody>{groups.map((g, i) => { const t = marks.filter(x => x.was === i); return <tr key={i}><td>{g.name}</td><td className="num">{t.length}</td><td className="num">{t.length ? `${Math.round(t.filter(x => x.said === i).length / t.length * 100)}%` : ''}</td></tr>; })}</tbody></table></div>}
          {marks.length < 5 && !ok ? <p className="small muted">{5 - marks.length} more test{marks.length === 4 ? '' : 's'} to finish.</p>
            : <Say who="hoot" kind="show"><b>{ok && marks.length >= 5 ? '★ You built an AI. Now try to break it.' : 'Now try to break it.'}</b><ul className="al-list"><li>Move to another place, or change the background.</li><li>Let a friend try. Does it work as well for them?</li><li>Show him something that belongs to no group.</li></ul><p>Every time it fails, add those examples and train him again. That is what AI teams do all day.</p></Say>}
        </section>}
        {(model || mine) && !busy && <section className="card stack" style={{ gap: 12 }} aria-label="Keep this AI"><div className="eyebrow">5 · Keep</div><h2>{mine ? `“${mine.name}” is kept here` : 'Come back to it another day'}</h2>
          <div className="row"><input className="input" style={{ width: 260 }} maxLength={30} aria-label="Name of my AI" placeholder={groups.map(g => g.name).join(' or ').slice(0, 30)} value={name} onChange={e => { setName(e.target.value); setUnsaved(true); setNote(''); }} />
            <button type="button" className="btn primary" disabled={!!mine && !unsaved} onClick={keep}>💾 {mine ? 'Keep my changes' : 'Keep on this computer'}</button><span className="small" role="status">{note}</span></div>
          <p className="small muted">It stays in this browser, under your login, and is never sent. It will not be on your other computers. If you do not open it for {KEEP_DAYS} days it is deleted. On a shared computer, delete it when you no longer need it.</p></section>}
      </>}
    </div>);
}

function Collect({ mode, groups, add, rename, drop, remove, live, fail }: { mode: Mode; groups: Grp[]; add: (k: number, e: Omit<Ex, 'id'>[]) => void; rename: (k: number, n: string) => void; drop: (k: number, id: number) => void; remove: (k: number) => void; live: ((e: Omit<Ex, 'id'>) => void) | null; fail: (s: string) => void }) {
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), pad = useRef<HTMLCanvasElement>(null), pen = useRef<[number, number] | null>(null), alive = useRef(true), taking = useRef<ReturnType<typeof setInterval> | null>(null);
  const [on, setOn] = useState(false), [ink, setInk] = useState(false), [rec, setRec] = useState<number | null>(null), [quiet, setQuiet] = useState(false), latest = useRef({ add, groups }); latest.current = { add, groups };
  const stop = () => { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; };
  const wipe = () => { const c = pad.current?.getContext('2d'); if (c) { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 280, 280); } setInk(false); };
  useEffect(() => { alive.current = true; if (mode === 'draw') wipe(); return () => { alive.current = false; stop(); if (taking.current) clearInterval(taking.current); }; }, [mode]);
  const open = async (): Promise<boolean> => {
    if (stream.current) return true; fail('');
    if (!navigator.mediaDevices?.getUserMedia) { fail('This browser does not give web pages a camera or microphone. Choose “Drawings”, or try Chrome.'); return false; }
    try { const s = await navigator.mediaDevices.getUserMedia(mode === 'sound' ? { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } } : { video: { width: { ideal: 480 }, height: { ideal: 480 }, facingMode: 'environment' } }); if (!alive.current) { s.getTracks().forEach(t => t.stop()); return false; } stream.current = s; setOn(true); if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => {}); } return true; }
    catch (e) { const n = (e as Error).name; fail(n === 'NotAllowedError' ? `The browser said no to the ${mode === 'sound' ? 'microphone' : 'camera'}. Ask your teacher to allow it for this page, or choose “Drawings”.` : n === 'NotFoundError' ? `No ${mode === 'sound' ? 'microphone' : 'camera'} found on this computer. ${mode === 'sound' ? 'Choose “Drawings”' : 'Use “Add pictures”, or choose “Drawings”'}.` : `The ${mode === 'sound' ? 'microphone' : 'camera'} did not start. Close other programs that use it and try again.`); return false; }
  };
  const snap = () => { const v = video.current; return v && v.videoWidth ? look(v, v.videoWidth, v.videoHeight) : null; };
  // Holding the button takes a photo four times a second.
  const hold = (k: number) => { const one = () => { const s = snap(); if (s && latest.current.groups[k]?.list.length < MAX) { latest.current.add(k, [s]); sfx('click'); } }; one(); if (taking.current) clearInterval(taking.current); taking.current = setInterval(one, 250); }, release = () => { if (taking.current) { clearInterval(taking.current); taking.current = null; } };
  const files = async (k: number, list: FileList | null) => { if (!list) return; const out: Omit<Ex, 'id'>[] = []; for (const f of [...list].slice(0, MAX)) { try { const b = await createImageBitmap(f); out.push(look(b, b.width, b.height)); b.close(); } catch { fail(`“${f.name}” is not a picture that this browser can open.`); } } if (out.length) { add(k, out); sfx('drop'); } };
  const record = async (then: (e: Omit<Ex, 'id'>) => void, k: number) => {
    if (rec !== null || !(await open())) return; setQuiet(false);
    try {
      const r = new MediaRecorder(stream.current!), parts: Blob[] = []; r.ondataavailable = e => { parts.push(e.data); }; const end = new Promise(res => { r.onstop = res; }); r.start(); setRec(k); await new Promise(res => setTimeout(res, 1400)); r.stop(); await end; if (!alive.current) return;
      const b = await audio().decodeAudioData(await new Blob(parts, { type: r.mimeType }).arrayBuffer()), off = new OfflineAudioContext(1, Math.ceil(b.duration * RATE), RATE), s = off.createBufferSource(); s.buffer = b; s.connect(off.destination); s.start();
      const pcm = (await off.startRendering()).getChannelData(0); if (!alive.current) return; if (!heard(pcm)) { setQuiet(true); return; } const pic = soundPicture(pcm); then({ pcm, pic, x: soundFeatures(pic) });
    } catch { fail('That recording did not work. Please try again.'); } finally { if (alive.current) setRec(null); }
  };
  const at = (e: React.PointerEvent): [number, number] => { const r = pad.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 280, (e.clientY - r.top) / r.height * 280]; };
  const stroke = (e: React.PointerEvent) => { if (!pen.current) return; const c = pad.current!.getContext('2d')!, p = at(e); c.strokeStyle = '#2B1A10'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(...pen.current); c.lineTo(p[0] + 0.01, p[1]); c.stroke(); pen.current = p; setInk(true); };
  const drawn = () => look(pad.current!, 280, 280), full = (k: number) => groups[k].list.length >= MAX;
  const sheets = useMemo(() => groups.map(g => g.list), [groups]);
  return (
    <div className="al-own">
      <div className="stack al-tool" style={{ gap: 10 }}>
        {mode === 'camera' && <><div className="al-cam"><video ref={video} muted playsInline aria-label="Camera" />{!on && <button type="button" className="btn primary" onClick={open}>📷 Start the camera</button>}</div><p className="small muted">{on ? 'Hold a button to take several. Move your hand or the thing a little each time.' : 'No camera? Use “Add pictures”.'}</p>
          {live && <button type="button" className="btn primary al-go" disabled={!on} onClick={() => { const s = snap(); if (s) live(s); }}>Ask Vinc</button>}{live && <label className="btn small al-file">Ask with a picture<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) try { const b = await createImageBitmap(f); live(look(b, b.width, b.height)); } catch { fail('That is not a picture that this browser can open.'); } }} /></label>}</>}
        {mode === 'draw' && <><canvas ref={pad} width={280} height={280} className="al-pad" role="img" aria-label="Drawing board. Draw with your finger or the mouse." onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); pen.current = at(e); stroke(e); }} onPointerMove={stroke} onPointerUp={() => { pen.current = null; }} onPointerCancel={() => { pen.current = null; }} />
          <div className="row"><button type="button" className="btn small quiet" disabled={!ink} onClick={wipe}>Clear</button>{live && <button type="button" className="btn primary al-go" disabled={!ink} onClick={() => { live(drawn()); wipe(); }}>Ask Vinc</button>}</div></>}
        {mode === 'sound' && <><div className={'al-mic' + (rec !== null ? ' on' : '')} role="status"><span aria-hidden="true">🎤</span><b>{rec !== null ? 'Listening… now!' : quiet ? 'I heard nothing. Come closer and try again.' : 'Press record, then make the sound once.'}</b></div>{live && <button type="button" className="btn primary al-go" disabled={rec !== null} onClick={() => record(live, -1)}>Ask Vinc</button>}</>}
      </div>
      <div className="stack" style={{ gap: 12 }}>{groups.map((g, k) => (
        <div key={k} className="al-group"><div className="row"><input className="input" aria-label={`Name of group ${k + 1}`} maxLength={18} value={g.name} onChange={e => rename(k, e.target.value)} />
          {mode === 'camera' && <button type="button" className="btn small" disabled={!on || full(k)} onPointerDown={() => hold(k)} onPointerUp={release} onPointerLeave={release} onPointerCancel={release} onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { const s = snap(); if (s) add(k, [s]); } }}>Take photo</button>}
          {mode === 'camera' && <label className="btn small al-file">Add pictures<input type="file" accept="image/*" multiple disabled={full(k)} onChange={e => { void files(k, e.target.files).then(() => { e.target.value = ''; }); }} /></label>}
          {mode === 'draw' && <button type="button" className="btn small" disabled={!ink || full(k)} onClick={() => { add(k, [drawn()]); wipe(); sfx('drop'); }}>This is {g.name || 'it'}</button>}
          {mode === 'sound' && <button type="button" className="btn small" disabled={rec !== null || full(k)} onClick={() => record(e => { add(k, [e]); sfx('drop'); }, k)}>{rec === k ? 'Listening…' : '● Record'}</button>}
          <span className="small muted">{g.list.length}{full(k) ? ' (full)' : ''}</span>{groups.length > 2 && <button type="button" className="btn small quiet" onClick={() => remove(k)} aria-label={`Remove the group ${g.name}`}>Remove</button>}</div>
          <div className="al-strip">{sheets[k].map((e, i) => <span key={e.id} className="al-ex">{e.img ? <img src={e.img} alt={`Example ${i + 1} of ${g.name}`} /> : e.pic ? <button type="button" className="al-hear" aria-label={`Play example ${i + 1} of ${g.name}`} onClick={() => e.pcm && playPcm(e.pcm)}><SoundPic pic={e.pic} label="" /></button> : null}<button type="button" className="al-x" aria-label={`Remove example ${i + 1} of ${g.name}`} onClick={() => drop(k, e.id)}>×</button></span>)}{!g.list.length && <span className="small muted">No examples yet.</span>}</div></div>))}
      </div>
    </div>);
}
