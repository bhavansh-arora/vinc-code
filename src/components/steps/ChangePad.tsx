'use client';
/** Start from the program that solved the level and change it for something new. Stuck? The same change can be built from ready lines. */
import { useRef, useState } from 'react';
import CodeEditor, { type EditorApi } from '@/components/play/CodeEditor';
import JuniorStrip from '@/components/play/JuniorStrip';
import { usePlayback } from '@/components/play/GameParts';
import { sfx } from '@/components/play/fx';
import { blocksToText, flatten, parseBlocks, type Block, type BlockName } from '@/lib/blocks';
import type { ChangeStep, OrderStep } from '@/lib/steps-kit';
import StepBoard from './StepBoard';
import OrderPad from './OrderPad';
import { Tick } from './QuestionCard';
import { runStep, type StepRun } from './runStep';

const SNIPS = ['step()', 'jump()', 'turn_left()', 'turn_right()'];
const safe = (t: string): Block[] => { try { return parseBlocks(t); } catch { return []; } };

export default function ChangePad({ id, step, start, palette, onTry, demo, plain }: { id: string; step: ChangeStep; start: string; palette?: BlockName[]; onTry: (code: string, passed: boolean, helped: boolean) => void; /** Projector mode: the teacher can go on editing after a run that works, and there is no help link. */ demo?: boolean; /** No help link, because there is no prepared one. */ plain?: boolean }) {
  const [code, setCode] = useState(start), [blocks, setBlocks] = useState<Block[]>(() => (step.lang === 'blocks' ? safe(start) : []));
  const [phase, setPhase] = useState<'edit' | 'run' | 'done'>('edit'), [res, setRes] = useState<StepRun | null>(null), [tries, setTries] = useState(0), [same, setSame] = useState(false);
  const [help, setHelp] = useState<OrderStep | null>(null), [view, setView] = useState(0);
  const pb = usePlayback(), ed = useRef<EditorApi>(null);
  const text = step.lang === 'blocks' ? blocksToText(blocks) : code, flat = flatten(blocks);
  const touch = () => { pb.stop(); setRes(null); if (phase === 'done' && !demo) return; setPhase('edit'); };
  const locked = demo ? phase === 'run' : phase !== 'edit';
  async function run() {
    if (phase === 'run') { pb.stop(); setPhase('edit'); return; }
    sfx('pop'); setRes(null); setPhase('run');
    const r = await runStep(step, text); setRes(r);
    if (r.runs.length) { const p = await pb.play(r.runs); if (!p.ok && r.passed) return; }
    setTries(t => t + 1); setPhase(r.passed ? 'done' : 'edit'); sfx(r.passed ? 'win' : 'lose');
    if (r.passed) setSame(text.trim() === start.trim());
    onTry(text, r.passed, false);
  }
  async function getHelp() {
    try { const r = await fetch(`/api/play/steps?id=${encodeURIComponent(id)}&help=1`); const j = await r.json(); if (j.scaffold) { setHelp(j.scaffold); sfx('click'); } } catch { /* the button stays */ }
  }
  const line = phase === 'run' ? pb.trace[pb.frame]?.line ?? null : null, bad = res && !res.passed && phase === 'edit' ? res.runs[pb.board]?.line ?? res.line : null;
  const board = phase === 'edit' && !res ? view : pb.board;
  const say = !demo && <p className="dl-say">✏️ <span><Tick text={step.say} /></span></p>;
  if (help) return <div className="dl-change">{say}<p className="dl-small">Here are the lines you need. Put them in order.</p><OrderPad step={help} onTry={(c, ok) => onTry(c, ok, true)} />
    <button type="button" className="dl-link" onClick={() => setHelp(null)}>← Back to my own program</button></div>;
  return (
    <div className="dl-change">
      {say}
      <div className={step.lang === 'blocks' || !step.maps.length ? 'dl-stackup' : 'dl-two'}>
        {step.maps.length > 0 && <div className="dl-boardbox"><StepBoard map={step.maps[board] ?? step.maps[0]} trace={phase === 'edit' && !res ? [] : pb.trace} frame={phase === 'edit' && !res ? -1 : pb.frame} />
          {step.maps.length > 1 && <p className="dl-boards">{step.maps.map((_, i) => <button key={i} type="button" className={i === board ? 'on' : ''} disabled={phase === 'run'} onClick={() => { touch(); setView(i); }}>Board {i + 1}{res?.runs[i] ? (res.runs[i].ok ? ' ✓' : ' ✗') : ''}</button>)}</p>}</div>}
        {step.lang === 'blocks' ? (
          <JuniorStrip value={blocks} onChange={v => { setBlocks(v); touch(); }} palette={palette ?? ['step', 'turnLeft', 'turnRight']} activeId={line ? flat[line - 1]?.id : null} errorId={bad ? flat[bad - 1]?.id : null}
            disabled={locked} minSlots={demo ? 4 : 6} onPlay={run} playLabel={phase === 'run' ? 'Stop' : 'Play'} />
        ) : (
          <div className="dl-edit">
            {step.maps.length > 0 && <div className="dl-snips">{SNIPS.map(s => <button key={s} type="button" className="ga-snip" disabled={locked} onClick={() => { ed.current?.insert(s); sfx('click'); }}>{s}</button>)}</div>}
            <CodeEditor ref={ed} value={code} onChange={v => { setCode(v); touch(); }} onRun={run} activeLine={line} errorLine={bad} disabled={locked} />
          </div>
        )}
      </div>
      {res?.out !== null && res?.out !== undefined && !(demo && res.passed && !res.out) && <pre className="dl-out" aria-label="What the program printed">{res.out || '(nothing printed)'}</pre>}
      <div className="dl-foot" aria-live="polite">
        {res && !res.passed && phase === 'edit' && <p className="dl-warn">{res.message}</p>}
        {phase === 'done' && demo && <p className="dl-yes">✓ It works{step.maps.length > 1 ? ' on every board' : ''}!</p>}
        {phase === 'done' && same && !demo && !plain && <p className="dl-small">Your program was so clever that it already worked here too!</p>}
        {(demo || phase !== 'done') && <div className="gm-row center">
          {step.lang !== 'blocks' && <button type="button" className="gm-bigbtn" onClick={run}>{phase === 'run' ? '■ Stop' : '▶ Run it'}</button>}
          {!demo && !plain && tries >= 1 && phase === 'edit' && <button type="button" className="dl-link" onClick={getHelp}>Too hard? Build it from ready lines</button>}
        </div>}
      </div>
    </div>
  );
}
