'use client';
/** Put the mixed-up lines in order. Tap a line to add it, tap it in the program to take it out. Lines keep their own indent. */
import { useState } from 'react';
import { usePlayback } from '@/components/play/GameParts';
import { sfx } from '@/components/play/fx';
import type { OrderStep } from '@/lib/steps-kit';
import StepBoard from './StepBoard';
import StepCode, { CodeLine } from './StepCode';
import { runStep, type StepRun } from './runStep';

export default function OrderPad({ step, onTry }: { step: OrderStep; onTry: (code: string, passed: boolean) => void }) {
  const [mine, setMine] = useState<number[]>([]), [at, setAt] = useState(0);
  const [phase, setPhase] = useState<'edit' | 'run' | 'done'>('edit'), [res, setRes] = useState<StepRun | null>(null), [tries, setTries] = useState(0);
  const pb = usePlayback();
  const unit = step.lang === 'blocks' ? 2 : 4, givenLines = step.given ? step.given.split('\n').length : 0;
  const code = [...(step.given ? [step.given] : []), ...mine.map(i => step.pool[i])].join('\n');
  const pad = (l: string) => ({ paddingLeft: `calc(${(l.length - l.trimStart().length) / unit} * var(--pad))` });
  const busy = phase !== 'edit', full = mine.length >= step.count;
  function edit(next: number[], cursor: number) { setMine(next); setAt(Math.max(0, Math.min(cursor, next.length))); setRes(null); pb.stop(); }
  async function run() {
    if (phase === 'run' || !mine.length) return;
    sfx('pop'); setRes(null); setPhase('run');
    const r = await runStep(step, code); setRes(r);
    if (r.runs.length) await pb.play(r.runs);
    setTries(t => t + 1); setPhase(r.passed ? 'done' : 'edit'); sfx(r.passed ? 'win' : 'lose'); onTry(code, r.passed);
  }
  const line = phase === 'run' ? pb.trace[pb.frame]?.line ?? null : null, bad = res && !res.passed && phase === 'edit' ? res.line : null;
  return (
    <div className={'dl-order' + (step.maps.length ? ' withboard' : '')}>
      {step.maps.length > 0 && <div className="dl-boardbox"><StepBoard map={step.maps[pb.board] ?? step.maps[0]} trace={pb.trace} frame={pb.frame} />
        {step.maps.length > 1 && <p className="dl-boards">{step.maps.map((_, i) => <span key={i} className={i === pb.board ? 'on' : ''}>Board {i + 1}</span>)}</p>}</div>}
      <div className={'dl-build ' + (step.lang === 'blocks' ? 'blocks' : 'text')}>
        <div className={'dl-slots ' + (step.lang === 'blocks' ? 'blocks' : 'text')} aria-label="Your program">
          {step.given && <StepCode code={step.given} lang={step.lang} />}
          {Array.from({ length: Math.max(step.count, mine.length) }, (_, i) => {
            const id = mine[i];
            if (id === undefined) return <span key={'e' + i} className={'dl-slot empty' + (i === mine.length && at >= mine.length ? ' next' : '')} aria-hidden="true">{i + 1}</span>;
            const l = step.pool[id], n = givenLines + i + 1;
            return <button key={id} type="button" disabled={busy} style={pad(l)} className={'dl-slot' + (line === n ? ' on' : '') + (bad === n ? ' err' : '') + (at === i && at < mine.length ? ' here' : '')} onClick={() => { edit(mine.filter(x => x !== id), i); sfx('pop'); }} aria-label={`Line ${i + 1}: ${l.trim()}. Tap to take it out.`}><CodeLine text={l} lang={step.lang} /></button>;
          })}
        </div>
        <div className="dl-pool" aria-label="Lines to use">
          {step.pool.map((l, id) => mine.includes(id) ? null : (
            <button key={id} type="button" style={pad(l)} disabled={busy} className="dl-line" onClick={() => { edit([...mine.slice(0, at), id, ...mine.slice(at)], at + 1); sfx('drop'); }} aria-label={`Add ${l.trim()}`}><CodeLine text={l} lang={step.lang} /></button>
          ))}
          {full && step.extra > 0 && phase === 'edit' && <p className="dl-small">{step.extra === 1 ? 'One line does not belong.' : `${step.extra} lines do not belong.`}</p>}
        </div>
      </div>
      {res?.out !== null && res?.out !== undefined && <pre className="dl-out" aria-label="What the program printed">{res.out || '(nothing printed)'}</pre>}
      <div className="dl-foot" aria-live="polite">
        {res && !res.passed && phase === 'edit' && <p className="dl-warn">{res.message}{tries >= 2 && ' Follow the program with a finger, one line at a time.'}</p>}
        {phase !== 'done' && <button type="button" className="gm-bigbtn" onClick={run} disabled={phase === 'run' || mine.length < Math.min(2, step.count)}>{phase === 'run' ? 'Watch…' : '▶ Run it'}</button>}
      </div>
    </div>
  );
}
