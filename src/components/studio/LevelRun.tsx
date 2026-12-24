'use client';
import { useCallback, useMemo, useRef, useState } from 'react';
import CrewArt from '@/components/CrewArt';
import Board3D from '@/components/lessons/Board3D';
import Ambient from '@/components/play/Ambient';
import Buddy, { type BuddyEvent } from '@/components/play/Buddy';
import CodeEditor, { type EditorApi } from '@/components/play/CodeEditor';
import { OopsBubble, usePlayback } from '@/components/play/GameParts';
import JuniorStrip from '@/components/play/JuniorStrip';
import { useMusic } from '@/components/play/music';
import { sfx, speak } from '@/components/play/fx';
import { blocksToText, checkBlocks, flatten, parseBlocks, type Block, type BlocksResult } from '@/lib/blocks';
import { checkScript, type ScriptResult } from '@/lib/vincscript';
import type { LevelData } from '@/lib/studio';

const safe = (t: string): Block[] => { try { return parseBlocks(t); } catch { return []; } };
const SNIPS: [string, string][] = [['step(1)', 'step(1)'], ['turn_left()', 'turn_left()'], ['turn_right()', 'turn_right()'], ['jump()', 'jump()'], ['for … range', 'for i in range(3):\n    '], ['while not at_spark()', 'while not at_spark():\n    '], ['if blocked()', 'if blocked():\n    '], ['else', 'else:\n    '], ['def', 'def my_move():\n    ']];

/** Plays a student-made level: picture blocks or typed code, in the same 3D world as the real game. */
export default function LevelRun({ data, code, onCode, onSolved, making }: {
  data: LevelData; code: string; onCode?: (c: string) => void; onSolved: (code: string, size: number) => void;
  /** In the level maker, solving your own level. */
  making?: boolean;
}) {
  const [prog, setProg] = useState<Block[]>(() => (data.mode === 'blocks' ? safe(code) : [])), [text, setText] = useState(data.mode === 'code' ? code : '');
  const [phase, setPhase] = useState<'edit' | 'run' | 'won' | 'lost'>('edit'), [result, setResult] = useState<BlocksResult | ScriptResult | null>(null), [hint, setHint] = useState(false), [view, setView] = useState(0);
  const pb = usePlayback(), ed = useRef<EditorApi>(null);
  const [bev, setBev] = useState<{ kind: BuddyEvent; n: number } | null>(null), react = useCallback((kind: BuddyEvent) => setBev(b => ({ kind, n: (b?.n ?? 0) + 1 })), []);
  useMusic(data.theme);
  const blocks = data.mode === 'blocks', flat = useMemo(() => flatten(prog), [prog]);
  const reset = () => { if (phase !== 'edit') { pb.stop(); setPhase('edit'); } };

  const run = async () => {
    if (phase === 'run') { pb.stop(); setPhase('edit'); return; }
    sfx('pop');
    const src = blocks ? blocksToText(prog) : text;
    const r = blocks ? checkBlocks({ kind: 'blocks', maps: data.maps }, prog) : checkScript({ kind: 'script', maps: data.maps }, text);
    setResult(r);
    if (!r.runs.length) { setPhase('lost'); sfx('lose'); react('error'); return; }
    setPhase('run'); react('start');
    const res = await pb.play(r.runs, react);
    if (!res.ok || !r.passed) {
      // A stopped run is not a failed one.
      if (r.runs[res.board]?.ok && r.missing.length === 0) return;
      setPhase('lost'); sfx('lose'); react('fail'); speak(r.runs[res.board]?.error ?? 'Not yet. Try again!', false, 'glitch'); return;
    }
    await new Promise(x => setTimeout(x, 1000));
    sfx('win'); react('win'); setPhase('won'); onSolved(src, r.blocks);
  };

  const step = pb.trace[pb.frame], errLine = phase === 'lost' ? (result?.runs[pb.board]?.line ?? result?.line ?? null) : null;
  const busy = phase === 'run' || phase === 'lost' || phase === 'won', idx = Math.min(busy ? pb.board : view, data.maps.length - 1);
  const stage = (
    <div className="gm-stage">
      <Ambient theme={data.theme} layer="bg" />
      <Board3D map={data.maps[idx]} trace={busy ? pb.trace : []} frame={busy ? pb.frame : -1} won={!!result?.passed && pb.board === (result?.runs.length ?? 0) - 1} stepMs={pb.stepMs} theme={data.theme} className="gm-board" hint={false} />
      <Ambient theme={data.theme} layer="fg" />
      {phase !== 'lost' && <Buddy who={data.tutor} event={bev} />}
      <div className="gm-goal"><CrewArt id={data.tutor} className="gm-goal-art" label="" /><p>{making ? <><b>Solve your own level.</b> {data.task}</> : data.task || 'Collect every spark.'}</p></div>
      <div className="gm-side">
        {data.hint && <button type="button" className="gm-round" onClick={() => { setHint(!hint); sfx('click'); react('hint'); }} aria-label="Show the hint">💡</button>}
        <button type="button" className="gm-round" onClick={() => { pb.stop(); setProg([]); setText(''); onCode?.(''); setPhase('edit'); setResult(null); sfx('pop'); }} aria-label="Start again">↺</button>
      </div>
      {data.maps.length > 1 && <div className="gm-boards" role="tablist" aria-label="Boards">{data.maps.map((_, i) => <button key={i} type="button" role="tab" aria-selected={i === idx} disabled={phase === 'run'} onClick={() => { reset(); setView(i); }}>Board {i + 1}{result?.runs[i] && busy ? (result.runs[i].ok ? ' ✓' : ' ✗') : ''}</button>)}</div>}
      {hint && data.hint && <div className="gm-hint" role="status"><b>💡 Hint</b> {data.hint}<button type="button" className="gm-x" onClick={() => setHint(false)} aria-label="Close hint">✕</button></div>}
      {phase === 'lost' && result && <OopsBubble text={result.runs[pb.board]?.error ?? result.error ?? result.missing[0] ?? 'Not yet!'} onRetry={() => { pb.stop(); setPhase('edit'); }} />}
    </div>
  );
  if (blocks) return (
    <div className="st-run gj">
      {stage}
      <JuniorStrip value={prog} onChange={v => { setProg(v); onCode?.(blocksToText(v)); reset(); }} palette={data.palette} activeId={phase === 'run' && step?.line ? flat[step.line - 1]?.id : null} errorId={errLine ? flat[errLine - 1]?.id : null}
        disabled={phase === 'run'} minSlots={8} onPlay={run} playLabel={phase === 'run' ? 'Stop' : 'Play'} />
    </div>
  );
  return (
    <div className="st-run ga"><div className="ga-main">
      {stage}
      <section className="ga-panel">
        <div className="ga-snips" aria-label="Insert a command">{SNIPS.map(([l, t]) => <button key={l} type="button" className="ga-snip" disabled={phase === 'run'} onClick={() => { ed.current?.insert(t); sfx('click'); }}>{l}</button>)}</div>
        <CodeEditor ref={ed} value={text} onChange={v => { setText(v); onCode?.(v); reset(); }} onRun={run} activeLine={phase === 'run' ? step?.line ?? null : null} errorLine={errLine} disabled={phase === 'run'} />
        <div className="ga-actions"><button type="button" className="ga-run" onClick={run}>{phase === 'run' ? '■ Stop' : '▶ RUN!'}</button></div>
      </section>
    </div></div>
  );
}
