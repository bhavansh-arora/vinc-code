'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CrewArt from '@/components/CrewArt';
import { sfx } from '@/components/play/fx';
import { MISSIONS, type Group, type Mission } from '@/data/ailab';
import { askLine, endLine, whyLine, type Line } from '@/lib/ailab/voice';
import Listen from './Listen';
import type { Scene, Shape } from '@/lib/ailab/picture';
import { SIDE } from '@/lib/ailab/picture';
import { RATE, SOUND_SHAPE } from '@/lib/ailab/sound';

export const Say = ({ who = 'vinc', kind, line, children }: { who?: 'vinc' | 'glitch' | 'hoot' | 'pip'; kind: 'good' | 'hint' | 'show'; line?: Line; children: React.ReactNode }) =>
  <div className={'lc-say ' + kind} role="status"><CrewArt id={who} className="lc-friend" /><div>{children}{line && <Listen line={line} />}</div></div>;

const draw = (s: Shape, i: number) => s.t === 'p' ? <polygon key={i} points={s.pts.join(' ')} fill={s.fill} />
  : s.t === 'l' ? <polyline key={i} points={s.pts.join(' ')} fill="none" stroke={s.fill} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />
    : s.ring ? <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx - s.ring / 2} ry={s.ry - s.ring / 2} fill="none" stroke={s.fill} strokeWidth={s.ring} /> : <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} fill={s.fill} />;
export function Photo({ scene, looked, label }: { scene: Scene; looked?: number[]; label?: string }) {
  return <svg viewBox="0 0 100 100" className="al-photo" {...(label === undefined ? { role: 'img', 'aria-label': scene.what } : label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>{[...scene.bg, ...scene.shapes].map(draw)}{looked && <Heat v={looked} />}</svg>;
}
/** Dark where the model hardly looked, clear and framed where it looked most. */
export function Heat({ v, size = 100 }: { v: number[]; size?: number }) {
  const n = Math.sqrt(v.length), u = size / n;
  return <>{v.map((x, i) => <rect key={i} x={(i % n) * u} y={Math.floor(i / n) * u} width={u} height={u} fill="#1B130D" opacity={(1 - Math.min(1, x * 1.15)) * 0.78} />)}{v.map((x, i) => (x > 0.55 ? <rect key={'f' + i} x={(i % n) * u + size / 100} y={Math.floor(i / n) * u + size / 100} width={u - size / 50} height={u - size / 50} fill="none" stroke="#FFC24B" strokeWidth={size / 60} /> : null))}</>;
}
/** The 32 by 32 squares the model really gets. */
export function Squares({ px, label }: { px: Float32Array; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current!.getContext('2d')!, d = c.createImageData(SIDE, SIDE); for (let i = 0; i < SIDE * SIDE; i++) { for (let k = 0; k < 3; k++) d.data[i * 4 + k] = px[i * 3 + k] * 255; d.data[i * 4 + 3] = 255; } c.putImageData(d, 0, 0); }, [px]);
  return <canvas ref={ref} width={SIDE} height={SIDE} className="al-photo al-squares" role="img" aria-label={label} />;
}
export function SoundPic({ pic, label }: { pic: Float32Array; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null), { slices, bands } = SOUND_SHAPE;
  useEffect(() => { const c = ref.current!.getContext('2d')!, d = c.createImageData(slices, bands); for (let t = 0; t < slices; t++) for (let b = 0; b < bands; b++) { const v = pic[t * bands + b], i = ((bands - 1 - b) * slices + t) * 4; d.data[i] = 24 + v * 231; d.data[i + 1] = 38 + v * v * 170; d.data[i + 2] = 58 + v * 20; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }, [pic, slices, bands]);
  return <canvas ref={ref} width={slices} height={bands} className="al-photo al-sound" role="img" aria-label={label} />;
}
let ctx: AudioContext | null = null;
export const audio = () => { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); return ctx; };
export function playPcm(pcm: Float32Array) { try { const a = audio(), b = a.createBuffer(1, pcm.length, RATE); b.getChannelData(0).set(pcm); const s = a.createBufferSource(), g = a.createGain(); g.gain.value = 0.6; s.buffer = b; s.connect(g).connect(a.destination); s.start(); } catch { /* no sound on this computer: the picture is enough */ } }

export const Meter = ({ label, value, goal }: { label: string; value: number; goal?: number }) => (
  <div className="al-meter"><span>{label}</span><div className="bar" role="img" aria-label={`${label}: ${value}%`}><span className={goal !== undefined && value < goal ? 'low' : ''} style={{ width: value + '%' }} /></div><b>{value}%</b></div>);

/** Runs the training, then shows how the score on his own examples grew. */
export function Training({ curve, onEnd }: { curve: number[]; onEnd: () => void }) {
  const [at, setAt] = useState(0), end = useRef(onEnd); end.current = onEnd;
  useEffect(() => { const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let i = 0; const id = setInterval(() => { i++; setAt(i); if (i < curve.length) sfx('step'); else { clearInterval(id); end.current(); } }, still ? 20 : 110); return () => clearInterval(id); }, [curve]);
  const n = Math.min(at, curve.length - 1);
  return (
    <div className="al-train" role="status"><CrewArt id="vinc" className="al-spin" /><div className="stack" style={{ gap: 8 }}><b>Vinc is learning… round {n * 16}</b>
      <div className="al-curve" aria-hidden="true">{curve.map((v, i) => <i key={i} style={{ height: (i <= n ? 8 + v * 92 : 4) + '%' }} className={i <= n ? 'on' : ''} />)}</div><span className="small">Right on his own examples: {Math.round(curve[n] * 100)}%</span></div></div>);
}
export const Tag = ({ g, ok }: { g: Group; ok?: boolean }) => <span className={'al-tag' + (ok === undefined ? '' : ok ? ' ok' : ' no')}>{ok !== undefined && <b aria-hidden="true">{ok ? '✓' : '✗'}</b>}<span aria-hidden="true">{g.icon}</span> {ok === undefined ? g.name : g.short ?? g.name}<span className="al-sr">{ok === undefined ? '' : ok ? ', right' : ', wrong'}</span></span>;

/** The question and the last words of a mission. `onRight` gets the number of wrong answers before the right one. */
export function Ending({ m, done, ok, onRight }: { m: Mission; done: boolean; ok: boolean; onRight: (wrong: number) => void }) {
  const next = MISSIONS.find(x => x.n === m.n + 1);
  return <><Quiz m={m} done={done} onRight={onRight} />
    {ok && <section className="al-finish"><div className="al-star" aria-hidden="true">★</div><div className="stack" style={{ gap: 8 }}><h2>Mission {m.n} done</h2><p><b>Remember:</b> {m.idea}</p><p><b>In the real world:</b> {m.life}</p><p><b>Talk about it:</b> {m.talk}</p>
      <div className="row">{next ? <Link className="btn primary" href={`/ai-lab/${next.id}`}>Next: {next.title}</Link> : <a className="btn primary" href="/ai-lab/own">Build my own AI</a>}<Link className="btn" href="/ai-lab">All missions</Link><Listen line={endLine(m)} /></div></div></section>}</>;
}
function Quiz({ m, done, onRight }: { m: Mission; done: boolean; onRight: (wrong: number) => void }) {
  const check = m.check, all = [check.right, ...check.wrong], order = [0, 1, 2, 3].sort((a, b) => ((a * 5 + m.n * 3) % 7) - ((b * 5 + m.n * 3) % 7)), [pick, setPick] = useState<number | null>(done ? 0 : null), [tries, setTries] = useState<number[]>([]);
  const choose = (i: number) => { if (pick === 0) return; setPick(i); if (i === 0) { sfx('win'); onRight(tries.length); } else { sfx('bump'); setTries(t => [...t, i]); } };
  return (
    <section className="card stack" style={{ gap: 12 }} aria-label="One question"><div className="spread"><div className="eyebrow">One question</div><Listen line={askLine(m)} /></div><h2>{check.ask}</h2>
      <div className="al-answers">{order.map(i => <button type="button" key={i} className={'al-answer' + (pick === 0 && i === 0 ? ' right' : tries.includes(i) ? ' wrong' : '')} disabled={pick === 0 || tries.includes(i)} onClick={() => choose(i)}>{all[i]}</button>)}</div>
      {pick === 0 ? <Say who="hoot" kind="good" line={whyLine(m)}><b>Exactly.</b><p>{check.why}</p></Say> : pick !== null ? <Say who="hoot" kind="hint"><b>Not that one.</b><p>Look at your results once more, then try again.</p></Say> : null}
    </section>);
}
/** Tells the server that a mission is done, and how many wrong answers came before the right one. Nothing else is sent. */
export const saveDone = (id: string, wrong = 0) => { fetch('/api/ai-lab', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, wrong }) }).catch(() => {}); };
