'use client';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import CrewArt from '@/components/CrewArt';
import Ambient from '@/components/play/Ambient';
import { PROPS } from '@/components/play/Cutscene';
import { useMusic } from '@/components/play/music';
import { sfx } from '@/components/play/fx';
import { FOE_STEP, HERO_STEP, MAX_LOG, SIGN_MOVE, SLOTS, TICK_MS, press, startGame, tick, type GameData, type GameState, type MoveLog } from '@/lib/gamekit';

export interface GameEnd { won: boolean; score: number; lives: number; log: MoveLog; why: string }

/** The parts of the map that never move. */
export const Floor = memo(function Floor({ map, theme }: { map: string[]; theme: string }) {
  return <>{map.map((row, r) => [...row].map((ch, c) => <span key={r + ',' + c} className={'sg-tile' + ((r + c) % 2 ? ' odd' : '') + (ch === '#' ? ' wall w-' + theme : '')} style={{ left: `calc(${c} * var(--t))`, top: `calc(${r} * var(--t))` }} />))}</>;
});
export const Door = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 58 V26 Q30 -4 52 26 V58Z" fill={open ? '#2B1A10' : '#A4643A'} stroke="#3A2416" strokeWidth="5" />{open ? <><path d="M8 58 V26 Q14 16 22 12 V58Z" fill="#C2814E" stroke="#3A2416" strokeWidth="4" /><circle cx="38" cy="36" r="9" fill="#FFE06A" opacity=".55" /></> : <><path d="M30 12 V58" stroke="#3A2416" strokeWidth="3" /><circle cx="38" cy="38" r="4" fill="#F0B44C" /></>}</svg>
);

const KEYS: Record<string, number> = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };

/**
 * Plays a student-made game in real time: arrow keys or WASD, or the on-screen pad. It pauses by itself when the tab is
 * hidden. Every move is recorded, so the server can play it again. A sign that an AI recognised comes in through `signal`.
 */
export default function GameRun({ data, onEnd, title, making, signal, quiet, how }: { data: GameData; onEnd: (e: GameEnd) => void; title: string; making?: boolean; signal?: React.RefObject<((sign: number) => void) | null>; /** No music and no sounds, because the microphone is listening. */ quiet?: boolean; /** How to play, when it is not the usual way. */ how?: string }) {
  const st = useRef<GameState | null>(null); if (!st.current) st.current = startGame(data);
  const log = useRef<MoveLog>([]), held = useRef<number[]>([]);
  const [, draw] = useState(0), [phase, setPhase] = useState<'ready' | 'play' | 'over'>('ready');
  const [pops, setPops] = useState<{ id: number; text: string; r: number; c: number; say?: boolean }[]>([]), popId = useRef(0);
  const ended = useRef(onEnd); ended.current = onEnd;
  useMusic(quiet ? null : data.theme);
  const only = !!data.ai?.only, loud = useRef(!quiet); loud.current = !quiet;

  const input = useCallback((d: number) => { const s = st.current!; if (s.status !== 'play' || log.current.length >= MAX_LOG - 1) return; log.current.push([s.t, d]); press(s, d); }, []);
  useEffect(() => { if (!signal) return; signal.current = k => input(SIGN_MOVE + k); return () => { signal.current = null; }; }, [signal, input]);
  const down = useCallback((d: number) => { if (only) return; held.current = [d, ...held.current.filter(x => x !== d)]; input(d); }, [input, only]);
  const up = useCallback((d: number) => { if (!held.current.includes(d)) return; const was = held.current[0]; held.current = held.current.filter(x => x !== d); if (was === d) input(held.current[0] ?? -1); }, [input]);

  const play = (k: Parameters<typeof sfx>[0]) => { if (loud.current) sfx(k); };
  const start = () => { st.current = startGame(data); log.current = []; held.current = []; setPops([]); setPhase('play'); play('pop'); };

  useEffect(() => {
    if (phase !== 'play') return;
    let raf = 0, last = performance.now(), acc = 0;
    const kd = (e: KeyboardEvent) => { const d = KEYS[e.code]; if (d === undefined || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!e.repeat) down(d); };
    const ku = (e: KeyboardEvent) => { const d = KEYS[e.code]; if (d !== undefined) up(d); };
    const lost = () => { held.current = []; input(-1); };
    const loop = (t: number) => {
      // After a pause (another tab), carry on from where it was instead of rushing to catch up.
      acc += Math.min(200, t - last); last = t;
      const s = st.current!; let moved = false;
      while (acc >= TICK_MS && s.status === 'play') {
        acc -= TICK_MS; tick(data, s); moved = true;
        for (const e of s.events) {
          if (e.k === 'item') play('spark'); else if (e.k === 'hurt') play('bump'); else if (e.k === 'open' || e.k === 'life' || e.k === 'jump') play('jump'); else if (e.k === 'touch' || e.k === 'gone' || e.k === 'freeze') play('pop');
          const text = e.k === 'points' ? `+${e.n}` : e.k === 'minus' ? `−${e.n}` : e.k === 'hurt' ? '−1 ❤️' : e.k === 'life' ? '+1 ❤️' : e.k === 'seconds' ? `+${e.n} s` : e.k === 'open' ? 'The door is open!' : e.k === 'freeze' ? '❄️ Nobody moves!' : e.k === 'sign' ? '🧠 ' + (data.ai?.signs[e.n!] ?? '') : e.k === 'say' ? e.text : '';
          if (text) { const id = ++popId.current, say = e.k === 'say'; setPops(p => [...p.slice(-5), { id, text, /* the name of a sign goes under the hero, so that it does not cover what the sign did */ r: e.k === 'sign' ? Math.min(s.r + 1.7, data.map.length) : s.r, c: s.c, say }]); setTimeout(() => setPops(p => p.filter(x => x.id !== id)), say ? 2200 : 900); }
        }
      }
      if (moved) draw(s.t);
      if (s.status !== 'play') { setPhase('over'); play(s.status === 'won' ? 'win' : 'lose'); const end = { won: s.status === 'won', score: s.score, lives: s.lives, log: log.current.slice(), why: s.why }; setTimeout(() => ended.current(end), 700); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', lost);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', lost); };
  }, [phase, data, down, up, input]);

  const s = st.current, at = (r: number, c: number, ms: number, on: boolean): React.CSSProperties => ({ transform: `translate(calc(${c} * var(--t)), calc(${r} * var(--t)))`, transitionDuration: on ? ms + 'ms' : '0ms' });
  const secs = s.left === null ? null : Math.ceil(s.left * TICK_MS / 1000), pad = (d: number, l: string, sign: string) => (
    <button type="button" className={'sg-key k' + d} aria-label={l} onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); down(d); }} onPointerUp={() => up(d)} onPointerCancel={() => up(d)} onContextMenu={e => e.preventDefault()}>{sign}</button>);
  return (
    <div className="st-run sg" data-status={phase}>
      <Ambient theme={data.theme} layer="bg" />
      <div className="sg-hud">
        <span aria-label={`${s.lives} lives`}>{'❤️'.repeat(Math.max(0, s.lives))}</span><span className="sg-score">⭐ {s.score}</span>
        {s.total > 0 && <span className="sg-left"><i>{PROPS[data.item]()}</i>{s.total - s.items.size} of {s.total}</span>}{secs !== null && <span className={secs <= 10 ? 'low' : ''}>⏱ {secs}</span>}
      </div>
      <div className="sg-wrap"><div className="sg-board" style={{ ['--cols' as string]: data.map[0].length, ['--rows' as string]: data.map.length }}>
        <Floor map={data.map} theme={data.theme} />
        {data.map.map((row, r) => { const c = row.indexOf('D'); return c < 0 ? null : <span key="door" className="sg-thing" style={at(r, c, 0, false)}><Door open={s.doorOpen} /></span>; })}
        {[...s.items].map(k => { const [r, c] = k.split(',').map(Number); return <span key={k} className="sg-thing item" style={at(r, c, 0, false)}><b>{PROPS[data.item]()}</b></span>; })}
        {s.foes.map(f => { const m = data.foes[SLOTS.indexOf(f.slot)]; return f.gone || !m ? null : <span key={f.id} className={'sg-thing sg-who' + (f.cool > s.t ? ' hit' : '') + (s.ice > s.t ? ' ice' : '')} style={at(f.r, f.c, FOE_STEP[m.speed] * TICK_MS, true)}><CrewArt id={m.who} still label="" /></span>; })}
        <span className={'sg-thing sg-who sg-hero' + (s.safe > s.t ? ' safe' : '') + (phase === 'over' ? ' ' + s.status : '')} style={at(s.r, s.c, HERO_STEP * TICK_MS, s.moved > 0 && Math.abs(s.r - s.pr) + Math.abs(s.c - s.pc) <= 2)}><CrewArt id={data.hero} still label="" /></span>
        {pops.map(p => <span key={p.id} className={'sg-pop' + (p.say ? ' say' : '')} style={{ left: `calc(${Math.max(p.say ? 1.5 : 0.5, Math.min(data.map[0].length - (p.say ? 1.5 : 0.5), p.c + 0.5))} * var(--t))`, top: `calc(${Math.max(1, p.r)} * var(--t))` }}>{p.text}</span>)}
        {phase === 'ready' && <div className="sg-start"><h2>{title}</h2><p>{data.goal || 'Collect, dodge and win!'}</p><button type="button" className="gm-bigbtn" onClick={start} autoFocus>▶ Play</button>{(how || !making) && <small>{how ?? 'Move with the arrow keys or the buttons.'}</small>}{making && <small>Win it once, so everyone knows it can be done.</small>}</div>}
      </div></div>
      {!only && <div className="sg-pad" aria-label="Move">{pad(0, 'Up', '▲')}{pad(3, 'Left', '◀')}{pad(1, 'Right', '▶')}{pad(2, 'Down', '▼')}</div>}
    </div>
  );
}
