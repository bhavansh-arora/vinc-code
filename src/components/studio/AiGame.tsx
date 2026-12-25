'use client';
/**
 * Games with an AI. The game knows only the names of its signs; every player brings an AI that recognises them: one they
 * kept on this computer, one they teach now, or cards to press. The camera picture, the drawings, the sound and the
 * trained model stay in this page (or in this browser, when the player keeps the AI). The server only hears which sign came when.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CrewArt from '@/components/CrewArt';
import { Collect, LIMIT, MODES, newId, type Ex, type Grp } from '@/components/ailab/OwnLab';
import { audio, Training } from '@/components/ailab/Parts';
import { glance, mediaAllowed, openMedia, useDevices, usePad } from '@/components/ailab/media';
import { sfx } from '@/components/play/fx';
import type { GameAi, GameData, Rule } from '@/lib/gamekit';
import { SIGNS } from '@/lib/gamekit';
import { KEEP_MOST, listKept, putKept, type Kept, type OwnMode } from '@/lib/ailab/keep';
import { guess, type Guess } from '@/lib/ailab/model';
import { brainOf, Ear, ENOUGH, knows, NOTHING, Steady, type Brain } from '@/lib/ailab/senses';
import { RATE, soundFeatures, soundPicture } from '@/lib/ailab/sound';
import GameRun, { type GameEnd } from './GameRun';

type How = { kind: 'cards' } | { kind: 'ai'; brain: Brain; groups: Grp[]; /** Its number in this browser, when it is kept there. */ kept?: number };
/** The choice for every game, for as long as the page is open: playing again does not mean teaching again. */
const before = new Map<string, How>();
const idOf = (owner: number, ai: GameAi) => owner + '|' + ai.signs.map(s => s.toLowerCase()).join('|');
export interface AiGameProps { data: GameData & { ai: GameAi }; title: string; onEnd: (e: GameEnd) => void; making?: boolean; /** A new number starts the game again. */ round: number; owner: number; /** What a rule does, in words. */ does: (r: Rule) => string }

export default function AiGame({ data, title, onEnd, making, round, owner, does }: AiGameProps) {
  const { ai } = data, id = idOf(owner, ai), [how, setHow] = useState<How | null>(() => before.get(id) ?? null), [teaching, setTeaching] = useState(false), signal = useRef<((sign: number) => void) | null>(null);
  const choose = (h: How | null) => { if (h) before.set(id, h); else before.delete(id); setHow(h); };
  useEffect(() => { setHow(before.get(id) ?? null); }, [id]);
  const send = useCallback((k: number) => { if (k >= 0) signal.current?.(k); }, []);
  const what = useMemo(() => ai.signs.map((_, k) => data.rules.filter(r => r.when === SIGNS[k]).map(does).join(', ')), [ai, data.rules, does]);
  if (!how) return <Setup ai={ai} what={what} title={title} owner={owner} onReady={choose} />;
  // Teaching him more takes time, so the game waits and then starts again.
  if (teaching && how.kind === 'ai') return <Teach mode={how.brain.mode} ai={ai} groups={how.groups} onBack={() => setTeaching(false)} onReady={h => { setTeaching(false); choose(h); }} />;
  const mode = how.kind === 'cards' ? null : how.brain.mode, word = { camera: 'Show your signs to the camera', draw: 'Draw your signs on the board', sound: 'Make your sounds' };
  return (
    <div className="sa">
      <GameRun key={round} data={data} title={title} making={making} onEnd={onEnd} signal={signal} quiet={mode === 'sound'} how={`${mode ? word[mode] : 'Press the cards, or the keys 1 to ' + ai.signs.length}.${ai.only ? '' : ' You can also use the arrow keys.'}`} />
      <Panel key={mode ?? 'cards'} ai={ai} how={how} what={what} send={send} owner={owner} title={title} onChange={choose} onTeach={() => { sfx('pop'); setTeaching(true); }} />
    </div>);
}

const Signs = ({ ai, what }: { ai: GameAi; what: string[] }) => <ul className="sa-signs">{ai.signs.map((s, k) => <li key={k}><b>{s}</b><span>{what[k] || 'nothing yet'}</span></li>)}</ul>;

/* ---------- before the game ---------- */
function Setup({ ai, what, title, owner, onReady }: { ai: GameAi; what: string[]; title: string; owner: number; onReady: (h: How) => void }) {
  const [kept, setKept] = useState<Kept[]>([]), [teach, setTeach] = useState<OwnMode | null>(null), has = useDevices();
  useEffect(() => { mediaAllowed(); }, []);
  useEffect(() => { let on = true; listKept(owner).then(l => { if (on) setKept(l.filter(k => knows(k, ai.signs))); }).catch(() => { /* this browser keeps nothing */ }); return () => { on = false; }; }, [owner, ai.signs]);
  if (teach) return <Teach key={teach} mode={teach} ai={ai} groups={null} onBack={() => setTeach(null)} onMode={setTeach} onReady={onReady} has={has} />;
  // Nobody gets stuck without a camera or microphone: drawings and cards are always there, and come first when it is missing.
  const it = ai.mode === 'sound' ? 'microphone' : 'camera', modes: OwnMode[] = ai.mode === 'draw' ? ['draw'] : has[ai.mode] ? [ai.mode, 'draw'] : ['draw'];
  return (
    <div className="sa-setup"><div className="sa-box">
      <div className="sa-head"><CrewArt id="vinc" label="" /><div><h2>Vinc helps you play</h2><p>In “{title}”, {ai.mode === 'camera' ? 'Vinc watches you' : ai.mode === 'draw' ? 'Vinc looks at your drawings' : 'Vinc listens to you'}. He must know these signs:</p></div></div>
      <Signs ai={ai} what={what} />
      <div className="sa-ways">
        {kept.map(k => <button key={k.id} type="button" className="sa-way" onClick={() => { sfx('pop'); onReady({ kind: 'ai', brain: brainOf(k, ai.signs), groups: k.groups.map(g => ({ name: g.name, list: g.list.map(e => ({ ...e, id: newId() })) })), kept: k.id }); }}><span aria-hidden="true">🧠</span><b>Use “{k.name}”</b><small>You trained him. He is on this computer.</small></button>)}
        {!has[ai.mode] && <p className="sa-none" role="status">No {it} on this computer? No problem. You can play this game too:</p>}
        {modes.map(id => { const m = MODES.find(x => x.id === id)!; return <button key={id} type="button" className="sa-way" onClick={() => { sfx('pop'); setTeach(id); }}><span aria-hidden="true">{m.icon}</span><b>{modes.length > 1 || id !== ai.mode ? `Teach Vinc with ${m.need}` : 'Teach Vinc now'}</b><small>{ENOUGH} {m.need} for each sign. It takes about two minutes.{id !== ai.mode ? ` No ${it} needed.` : ''}</small></button>; })}
        <button type="button" className="sa-way" onClick={() => { sfx('pop'); onReady({ kind: 'cards' }); }}><span aria-hidden="true">🃏</span><b>Play with cards</b><small>No {ai.mode === 'sound' ? 'microphone' : ai.mode === 'draw' ? 'drawing' : 'camera'} needed. You press the signs yourself.</small></button>
      </div>
      <p className="sa-safe"><span aria-hidden="true">🔒</span> Photos, drawings and sounds never leave this computer. Nobody else can see or hear them.</p>
    </div></div>);
}

function Teach({ mode, ai, groups: old, onBack, onMode, onReady, has }: { has?: Record<OwnMode, boolean>; mode: OwnMode; ai: GameAi; groups: Grp[] | null; onBack: () => void; onMode?: (m: OwnMode) => void; onReady: (h: How) => void }) {
  const [groups, setGroups] = useState<Grp[]>(() => old ?? [...ai.signs, ...(mode === 'camera' && !ai.signs.some(s => s.toLowerCase() === NOTHING.toLowerCase()) ? [NOTHING] : [])].map(name => ({ name, list: [] }))), [err, setErr] = useState(''), [busy, setBusy] = useState<{ brain: Brain; curve: number[] } | null>(null);
  const add = (k: number, ex: Omit<Ex, 'id'>[]) => setGroups(gs => gs.map((g, i) => (i === k ? { ...g, list: [...g.list, ...ex.map(e => ({ ...e, id: newId() }))].slice(0, LIMIT) } : g)));
  const few = groups.filter(g => g.list.length < ENOUGH), any = groups.some(g => g.list.length), m = MODES.find(x => x.id === mode)!;
  const go = () => { sfx('pop'); const { curve, ...brain } = brainOf({ name: 'Vinc', mode, groups }, ai.signs); setBusy({ brain, curve }); };
  return (
    <div className="sa-setup"><div className="sa-box wide">
      <div className="spread"><h2>Teach Vinc</h2><div className="row">{onMode && MODES.filter(x => x.id !== mode && has?.[x.id] !== false).map(x => <button key={x.id} type="button" className="btn small quiet" onClick={() => { if (!any || confirm('Start again with ' + x.need + '?')) onMode(x.id); }}>{x.icon} With {x.need}</button>)}<button type="button" className="btn small" onClick={onBack}>← Back</button></div></div>
      <p>Give him {ENOUGH} or more {m.need} for each sign.{groups.some(g => g.name === NOTHING) ? ' For “Nothing”, show him the room and you, without a sign. Then he does not see signs everywhere.' : ' Make every one a little different.'}</p>
      {err && <div className="alert error spread" role="alert"><span>{err}{mode === 'draw' ? '' : ' You can play this game without it.'}</span><span className="row">{onMode && mode !== 'draw' && <button type="button" className="btn small" onClick={() => onMode('draw')}>✏️ Use drawings</button>}<button type="button" className="btn small" onClick={() => onReady({ kind: 'cards' })}>🃏 Play with cards</button></span></div>}
      <Collect fixed mode={mode} groups={groups} add={add} rename={() => {}} remove={() => {}} drop={(k, id) => setGroups(gs => gs.map((g, i) => (i === k ? { ...g, list: g.list.filter(e => e.id !== id) } : g)))} live={null} fail={setErr} />
      {busy ? <Training curve={busy.curve} onEnd={() => { sfx('spark'); onReady({ kind: 'ai', brain: busy.brain, groups }); }} />
        : <div className="row"><button type="button" className="btn primary al-go" disabled={few.length > 0} onClick={go}>🧠 Train Vinc and play</button><span className="small">{few.length ? `Still to come: ${few.map(g => `${ENOUGH - g.list.length} for ${g.name}`).join(', ')}.` : 'Ready.'}</span></div>}
    </div></div>);
}

/* ---------- beside the game ---------- */
function Panel({ ai, how, what, send, owner, title, onChange, onTeach }: { onTeach: () => void; ai: GameAi; how: How; what: string[]; send: (sign: number) => void; owner: number; title: string; onChange: (h: How | null) => void }) {
  const [note, setNote] = useState(''), [broken, setBroken] = useState('');
  useEffect(() => { setBroken(''); }, [how]);
  const brain = how.kind === 'ai' ? how.brain : null, line = ai.sure / 100;
  const keep = async () => {
    if (how.kind !== 'ai') return; const t = Date.now();
    try {
      if (!how.kept && (await listKept(owner)).length >= KEEP_MOST) { setNote(`You can keep ${KEEP_MOST}. Delete one in the AI Lab first.`); return; }
      const kept = await putKept({ ...(how.kept ? { id: how.kept } : {}), owner, name: title.slice(0, 30) || 'My game', mode: how.brain.mode, groups: how.groups.map(g => ({ name: g.name, list: g.list.map(({ x, img, pcm, pic }) => ({ x, img, pcm, pic })) })), saved: t, opened: t });
      onChange({ ...how, kept }); setNote('Kept on this computer.'); sfx('spark');
    } catch { setNote('This browser could not keep him.'); }
  };
  return (
    <aside className="sa-side" aria-label="Your signs">
      {broken && <p className="sa-err" role="alert">{broken} Go on with the cards.</p>}
      {!brain || broken ? <Cards ai={ai} what={what} send={send} /> : <><Sense key={brain.mode} brain={brain} line={line} send={send} fail={setBroken} />
        <Signs ai={ai} what={what} />
        <div className="sa-acts"><button type="button" className="btn small" onClick={onTeach}>🧠 Teach him more</button>{!('kept' in how && how.kept) && <button type="button" className="btn small" onClick={keep}>💾 Keep him</button>}</div></>}
      <button type="button" className="btn small quiet" onClick={() => onChange(null)}>{brain ? 'Play another way' : 'Teach Vinc instead'}</button>
      {note && <p className="small" role="status">{note}</p>}
    </aside>);
}

function Cards({ ai, what, send }: { ai: GameAi; what: string[]; send: (sign: number) => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { const n = Number(e.key) - 1; if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && Number.isInteger(n) && n >= 0 && n < ai.signs.length) send(n); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [ai.signs.length, send]);
  return <><h3>Your cards</h3><div className="sa-cards">{ai.signs.map((s, k) => <button key={k} type="button" onPointerDown={e => { e.preventDefault(); send(k); }} onClick={e => { if (e.detail === 0) send(k); }}><i aria-hidden="true">{k + 1}</i><b>{s}</b><small>{what[k] || 'nothing yet'}</small></button>)}</div></>;
}

/** Watches, listens or looks at drawings all the time, and says what it thinks. `fail` puts the cards in its place, so the game goes on. */
function Sense({ brain, line, send, fail }: { brain: Brain; line: number; send: (sign: number) => void; fail: (words: string) => void }) {
  const [seen, setSeen] = useState<Guess | null>(null), [on, setOn] = useState(false), [level, setLevel] = useState(0), video = useRef<HTMLVideoElement>(null), latest = useRef({ brain, line, send }); latest.current = { brain, line, send };
  const { mode } = brain, wait = useRef<ReturnType<typeof setTimeout> | null>(null), pad = usePad({ down: () => { if (wait.current) clearTimeout(wait.current); }, up: () => { wait.current = setTimeout(() => { judge(pad.drawn().x); pad.wipe(); }, 650); } });
  /** One finished drawing or sound: he decides at once. */
  const judge = (x: Float32Array) => { const { brain, line, send } = latest.current, g = guess(brain.model, x); setSeen(g); if (g.sure >= line) send(brain.signs[g.best]); };
  const decide = useRef(judge); decide.current = judge;
  const { wipe } = pad;
  useEffect(() => { setSeen(null); }, [brain]);
  useEffect(() => {
    let live = true, stream: MediaStream | null = null, timer: ReturnType<typeof setInterval> | null = null, off = () => {};
    if (mode === 'draw') { wipe(); setOn(true); return () => { if (wait.current) clearTimeout(wait.current); }; }
    void (async () => {
      const r = await openMedia(mode, true); if ('words' in r) { if (live) fail(r.words); return; } stream = r.stream; if (!live) { stream.getTracks().forEach(t => t.stop()); return; }
      // Pulled out, or switched off in the browser.
      stream.getTracks().forEach(t => t.addEventListener('ended', () => { if (live) fail(`The ${mode === 'sound' ? 'microphone' : 'camera'} was switched off.`); }));
      if (mode === 'camera') {
        const v = video.current!, c = document.createElement('canvas'); v.srcObject = stream; await v.play().catch(() => {}); let steady = new Steady(latest.current.line), of = latest.current.brain;
        timer = setInterval(() => { const { brain, line, send } = latest.current; if (document.hidden || !v.videoWidth) return; if (brain !== of) { of = brain; steady = new Steady(line); } const g = guess(brain.model, glance(v, v.videoWidth, v.videoHeight, c)); setSeen(g); const k = steady.see(g); if (k !== null) send(brain.signs[k]); }, 110);
      } else {
        try {
          const a = audio(); await a.audioWorklet.addModule('/ear.js'); if (!live) return;
          const from = a.createMediaStreamSource(stream), node = new AudioWorkletNode(a, 'vinc-ear', { numberOfOutputs: 0 }), ear = new Ear(a.sampleRate); let shown = 0;
          node.port.onmessage = async e => {
            const pcm = ear.hear(e.data as Float32Array); if (performance.now() - shown > 90) { shown = performance.now(); setLevel(Math.min(1, ear.level * 3)); } if (!pcm) return;
            const o = new OfflineAudioContext(1, Math.ceil(pcm.length / a.sampleRate * RATE), RATE), b = o.createBuffer(1, pcm.length, a.sampleRate), s = o.createBufferSource(); b.getChannelData(0).set(pcm); s.buffer = b; s.connect(o.destination); s.start();
            const out = (await o.startRendering()).getChannelData(0); if (live) decide.current(soundFeatures(soundPicture(out)));
          };
          from.connect(node); off = () => { node.port.onmessage = null; from.disconnect(); node.disconnect(); };
        } catch { if (live) fail('This browser cannot listen while you play.'); return; }
      }
      if (live) setOn(true);
    })();
    return () => { live = false; if (timer) clearInterval(timer); off(); stream?.getTracks().forEach(t => t.stop()); };
  }, [mode, wipe, fail]);
  const sure = seen ? Math.round(seen.sure * 100) : 0, ok = !!seen && seen.sure >= line;
  return (
    <div className="sa-sense">
      {mode === 'camera' && <div className="al-cam"><video ref={video} muted playsInline aria-label="Camera" />{!on && <span>Starting the camera…</span>}</div>}
      {mode === 'draw' && <canvas {...pad.board} />}
      {mode === 'sound' && <div className="sa-ear"><span aria-hidden="true">🎤</span><div className="bar" role="img" aria-label="How loud it is"><span style={{ width: level * 100 + '%' }} /></div><small>The game is quiet, so that he can hear you.</small></div>}
      <div className={'sa-seen' + (ok ? ' ok' : '')}><small>{mode === 'camera' ? 'I see' : mode === 'draw' ? 'You drew' : 'I heard'}</small><b>{!seen ? '…' : ok ? brain.groups[seen.best] : 'Not sure'}</b><div className="sa-sure" role="img" aria-label={`${sure}% sure`}><span style={{ width: sure + '%' }} /><i style={{ left: line * 100 + '%' }} /></div><small>{seen ? `${sure}% sure` : mode === 'draw' ? 'Draw, then wait a moment.' : ' '}</small></div>
    </div>);
}
