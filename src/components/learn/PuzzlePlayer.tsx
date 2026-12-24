'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CrewArt from '@/components/CrewArt';
import type { CharId } from '@/lib/crew';
import { SKILL_INFO, type Skill } from '@/data/ct/kit';
import type { PublicPuzzle } from '@/data/ct';
import { PUZZLE_VOICE } from '@/lib/voice';
import { hasRecording, sfx, speak, stopSpeaking } from '@/components/play/fx';
import PuzzleShow, { OptionText } from './PuzzleShow';

export type Done = Record<string, { stars: number; tries: number; solved: boolean }>;
interface Reply { right: boolean; stars: number; tries: number; shown: boolean; hint?: string; explain?: string; answer?: string; error?: string }
const FRIEND: Record<Skill, CharId> = PUZZLE_VOICE;
const YAY = ['Beep! That is it!', 'You cracked it!', 'Brilliant thinking!', 'Spot on!', 'Vinc is dancing!'];

/** Plays a set of puzzles one by one. The server checks every answer; the right answers are never in this page. */
export default function PuzzlePlayer({ puzzles, start, quiz = false, back, next }: {
  puzzles: PublicPuzzle[]; start: Done; quiz?: boolean; back?: { href: string; label: string }; next?: { href: string; label: string };
}) {
  const firstOpen = puzzles.findIndex(p => !start[p.id]?.solved);
  const [i, setI] = useState(firstOpen < 0 ? 0 : firstOpen);
  const [done, setDone] = useState<Done>(start);
  const [finished, setFinished] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const [num, setNum] = useState('');
  const [order, setOrder] = useState<number[]>([]);
  const [reply, setReply] = useState<Reply | null>(null);
  const [busy, setBusy] = useState(false);
  const [voiced, setVoiced] = useState(false);
  const head = useRef<HTMLDivElement>(null), moved = useRef(false);
  const p = puzzles[i], info = SKILL_INFO[p.skill], over = !!reply?.shown;

  useEffect(() => { if (moved.current) head.current?.focus({ preventScroll: true }); }, [i, finished]);
  // Read aloud only with a recorded voice, never the device's robotic one.
  useEffect(() => { let on = true; setVoiced(false); hasRecording(p.prompt, FRIEND[p.skill]).then(v => { if (on) setVoiced(v); }); return () => { on = false; stopSpeaking(); }; }, [p]);
  const go = (k: number) => { moved.current = true; setI(k); setPick(null); setNum(''); setOrder([]); setReply(null); setFinished(false); head.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  const items = p.items ?? [];
  const given = p.kind === 'mcq' ? pick : p.kind === 'number' ? num.trim() : order.map(k => items[k]);
  const ready = p.kind === 'mcq' ? pick !== null : p.kind === 'number' ? num.trim() !== '' && Number.isFinite(Number(num)) : order.length === items.length;

  async function check() {
    if (!ready || busy || over) return;
    setBusy(true);
    try {
      const res = await fetch('/api/learn/answer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id, given, tries: done[p.id]?.solved ? 0 : done[p.id]?.tries ?? 0 }) });
      const r = (await res.json()) as Reply;
      if (r.error) { setReply({ right: false, stars: 0, tries: 0, shown: false, hint: r.error }); return; }
      setReply(r); sfx(r.right ? 'spark' : 'bump');
      setDone(d => ({ ...d, [p.id]: { stars: Math.max(d[p.id]?.stars ?? 0, r.stars), tries: r.tries, solved: d[p.id]?.solved || r.right } }));
    } catch { setReply({ right: false, stars: 0, tries: 0, shown: false, hint: 'The internet dropped for a moment. Try again.' }); } finally { setBusy(false); }
  }
  function onward() {
    if (i + 1 < puzzles.length) go(i + 1);
    else { moved.current = true; setFinished(true); sfx('win'); }
  }

  const stars = puzzles.reduce((t, x) => t + (done[x.id]?.stars ?? 0), 0), solved = puzzles.filter(x => done[x.id]?.solved).length;
  return (
    <section className="card lc-player" aria-label={quiz ? 'Quiz' : 'Thinking puzzles'}>
      <div className="lc-dots" ref={head} tabIndex={-1} aria-label={finished ? 'Finished' : `Puzzle ${i + 1} of ${puzzles.length}`}>
        {puzzles.map((x, k) => <button key={x.id} type="button" onClick={() => go(k)} aria-current={!finished && k === i ? 'step' : undefined} aria-label={`Puzzle ${k + 1}${done[x.id]?.solved ? `, solved with ${done[x.id].stars} stars` : ''}`} className={done[x.id]?.solved ? 'ok' : ''}>{done[x.id]?.solved ? '★' : k + 1}</button>)}
        <span className="lc-count small muted">★ {stars} of {puzzles.length * 3}</span>
      </div>
      {finished ? (
        <div className="lc-finish">
          <CrewArt id="vinc" className="lc-friend big" label="Vinc" />
          <div className="stack" style={{ gap: 10 }}>
            <h2>{solved === puzzles.length ? (stars === puzzles.length * 3 ? 'Perfect! Every star is yours.' : 'All solved!') : `${solved} of ${puzzles.length} solved`}</h2>
            <p>You have {stars} of {puzzles.length * 3} stars.{solved < puzzles.length ? ' Tap a number above to try the open ones again.' : ''}</p>
            <div className="row">{next && <Link className="btn primary" href={next.href}>{next.label}</Link>}{back && <Link className="btn" href={back.href}>{back.label}</Link>}</div>
          </div>
        </div>
      ) : (
        <form className="lc-puzzle" onSubmit={e => { e.preventDefault(); if (over) onward(); else check(); }}>
          {(!quiz || p.challenge || (done[p.id]?.solved && !reply)) && <div className="lc-top">
            {!quiz && <span className="lc-skill"><i style={{ background: info.color }} />{info.icon} {info.name}</span>}
            {p.challenge && <span className="badge warn">Challenge</span>}
            {done[p.id]?.solved && !reply && <span className="badge good">Solved · {'★'.repeat(done[p.id].stars)}</span>}
          </div>}
          <h2 className="lc-prompt">{p.prompt}{voiced && <button type="button" className="btn small quiet lc-read" aria-label="Read it to me" onClick={() => speak(p.prompt, true, FRIEND[p.skill])}>🔊</button>}</h2>
          {p.show && <div className="lc-show"><PuzzleShow show={p.show} /></div>}
          {p.kind === 'mcq' && (
            <div className={'lc-options' + (p.options![0].startsWith('@') ? ' pics' : '')} role="radiogroup" aria-label="Choose one">
              {p.options!.map((o, k) => <button type="button" key={k} role="radio" aria-checked={pick === k} disabled={over} className={'lc-opt' + (pick === k ? ' on' : '') + (over && pick === k ? (reply!.right ? ' right' : ' wrong') : '')} onClick={() => { setPick(k); if (!over) setReply(null); sfx('click'); }}><span className="k">{'ABCD'[k]}</span><OptionText o={o} /></button>)}
            </div>
          )}
          {p.kind === 'number' && <label className="lc-num"><span className="small muted">Your answer</span><input className="input" inputMode="decimal" autoComplete="off" value={num} disabled={over} maxLength={12} onChange={e => { setNum(e.target.value.replace(/[^0-9.\-]/g, '')); setReply(null); }} /></label>}
          {p.kind === 'order' && (
            <div className="lc-order">
              <div><span className="small muted">Tap in the right order</span><div className="lc-pool">{items.map((x, k) => <button type="button" key={k} className="lc-chip" disabled={over || order.includes(k)} onClick={() => { setOrder(o => [...o, k]); setReply(null); sfx('pop'); }}>{x}</button>)}</div></div>
              <div><span className="small muted">Your order (tap to take back)</span><ol className="lc-picked">{items.map((_, k) => { const at = order[k]; return <li key={k}>{at === undefined ? <span className="gap">{k + 1}</span> : <button type="button" className="lc-chip on" disabled={over} onClick={() => { setOrder(o => o.filter(x => x !== at)); setReply(null); sfx('drop'); }}><b>{k + 1}</b> {items[at]}</button>}</li>; })}</ol></div>
            </div>
          )}
          <div aria-live="polite">{reply && (
            <div className={'lc-say ' + (reply.right ? 'good' : over ? 'show' : 'hint')}>
              <CrewArt id={reply.right ? 'vinc' : FRIEND[p.skill]} className="lc-friend" />
              <div><b>{reply.right ? YAY[i % YAY.length] : over ? 'Good try! Here is how it works.' : 'Not yet. Here is a hint:'}</b>
                <p>{over ? reply.explain : reply.hint}</p>
                {!reply.right && over && <p className="small">Answer: {reply.answer?.startsWith('@') ? <OptionText o={reply.answer} /> : <b>{reply.answer}</b>}</p>}
                {reply.right && reply.stars > 0 && <span className="stars" aria-label={`${reply.stars} stars`}>{'★'.repeat(reply.stars)}<span className="off">{'★'.repeat(3 - reply.stars)}</span></span>}</div>
            </div>
          )}</div>
          <div className="spread">
            {i > 0 ? <button type="button" className="btn quiet" onClick={() => go(i - 1)}>← Back</button> : <span />}
            <div className="row">
              {!over && <button type="button" className="btn quiet" onClick={onward}>Skip</button>}
              {over ? <button className="btn primary" autoFocus>{i + 1 < puzzles.length ? 'Next →' : 'Finish'}</button> : <button className="btn primary" disabled={!ready || busy}>{busy ? 'Checking…' : 'Check'}</button>}
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
