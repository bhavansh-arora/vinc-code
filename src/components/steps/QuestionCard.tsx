'use client';
/** One question: tap a square, choose the missing line, or say what gets printed. After the answer the program really runs. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlayback } from '@/components/play/GameParts';
import { sfx, speak } from '@/components/play/fx';
import { parseBlocks, runOnBoard, type BoardRun } from '@/lib/blocks';
import { checkScript } from '@/lib/vincscript';
import type { PublicQuestion } from '@/lib/steps-kit';
import type { CharId } from '@/lib/crew';
import StepBoard, { type Cell } from './StepBoard';
import StepCode, { CodeLine } from './StepCode';
import { useRecorded } from './useRecorded';

export interface Verdict { right: boolean; answer: number | [number, number]; why: string }
export function runFor(lang: PublicQuestion['lang'], map: string[], code: string): BoardRun | null {
  try { return lang === 'blocks' ? runOnBoard(map, parseBlocks(code)) : checkScript({ kind: 'script', maps: [map] }, code).runs[0] ?? null; } catch { return null; }
}

export default function QuestionCard({ q, ask, tutor, onDone, button, autoFocus }: {
  q: PublicQuestion; /** Sends the answer and gets the verdict; null when it could not be sent. */
  ask: (answer: number | [number, number]) => Promise<Verdict | null>; tutor: CharId; onDone: (right: boolean) => void; button: string; autoFocus?: boolean;
}) {
  const [cell, setCell] = useState<Cell | null>(null), [opt, setOpt] = useState<number | null>(null);
  const [phase, setPhase] = useState<'ask' | 'wait' | 'run' | 'told'>('ask');
  const [verdict, setVerdict] = useState<Verdict | null>(null), [failed, setFailed] = useState(false);
  const pb = usePlayback(), go = useRef<HTMLButtonElement>(null), box = useRef<HTMLDivElement>(null);
  const voice = useRecorded(q.ask, tutor);
  const map = q.kind === 'choice' ? null : q.map;
  const ready = q.kind === 'tap' ? !!cell : opt !== null;
  useEffect(() => { if (autoFocus) box.current?.focus(); }, [autoFocus]);
  useEffect(() => { if (phase === 'told') go.current?.focus(); }, [phase]);

  async function check() {
    if (!ready || phase !== 'ask') return;
    setPhase('wait'); setFailed(false); sfx('pop');
    const v = await ask(q.kind === 'tap' ? [cell!.r, cell!.c] : opt!);
    if (!v) { setPhase('ask'); setFailed(true); return; }
    setVerdict(v);
    // Run the program that was asked about. For a missing line, run it with the student's own choice.
    const code = q.kind === 'gap' ? q.code.replace('___', q.options[opt!]) : q.code, run = map ? runFor(q.lang, map, code) : null;
    if (run) { setPhase('run'); await pb.play([run]); await new Promise(r => setTimeout(r, 250)); }
    setPhase('told'); sfx(v.right ? 'win' : 'lose');
  }
  const step = pb.trace[pb.frame], truth = useMemo(() => (verdict && phase === 'told' && Array.isArray(verdict.answer) ? { r: verdict.answer[0], c: verdict.answer[1] } : null), [verdict, phase]);
  const told = phase === 'told' && verdict;
  return (
    <div className={'dl-q' + (map ? '' : ' noboard')} ref={box} tabIndex={-1}>
      <div className="dl-ask"><h3>{q.ask}</h3>{voice && <button type="button" className="gm-round small" onClick={() => speak(q.ask, true, tutor)} aria-label="Read it to me">🔊</button>}</div>
      <div className="dl-two">
        {map && <div className="dl-boardbox"><StepBoard map={map} trace={pb.trace} frame={phase === 'run' || phase === 'told' ? pb.frame : -1} picked={cell} truth={truth} label={q.kind === 'tap' ? 'Board. Choose a square.' : 'Board'}
          onPick={q.kind === 'tap' && phase === 'ask' ? c => { setCell(c); sfx('click'); } : undefined} /></div>}
        <StepCode code={q.code} lang={q.lang} active={phase === 'run' ? step?.line ?? null : null} fill={q.kind === 'gap' && opt !== null ? q.options[opt] : null} />
      </div>
      {q.kind !== 'tap' && (
        <div className={'dl-opts' + (q.kind === 'choice' ? ' print' : '')} role="group" aria-label="Choices">
          {q.options.map((o, i) => (
            <button key={i} type="button" disabled={phase !== 'ask'} aria-pressed={opt === i} onClick={() => { setOpt(i); sfx('click'); }}
              className={'dl-opt' + (opt === i ? ' on' : '') + (told && i === verdict.answer ? ' right' : '') + (told && opt === i && !verdict.right ? ' wrong' : '')}>
              {q.kind === 'gap' ? <CodeLine text={o} lang={q.lang} /> : <pre>{o}</pre>}
            </button>
          ))}
        </div>
      )}
      <div className="dl-foot" aria-live="polite">
        {told ? (
          <div className={'dl-verdict ' + (verdict.right ? 'ok' : 'no')}>
            <span aria-hidden="true">{verdict.right ? '🎉' : '💡'}</span>
            <p><b>{verdict.right ? 'Yes! You knew it.' : 'A surprise! Good to know.'}</b> <Tick text={verdict.why} /></p>
            <button ref={go} type="button" className="gm-bigbtn small" onClick={() => onDone(verdict.right)}>{button}</button>
          </div>
        ) : <>
          {failed && <p className="dl-warn">We could not check that. Look at your internet connection and try again.</p>}
          <button type="button" className="gm-bigbtn" disabled={!ready || phase !== 'ask'} onClick={check}>{phase === 'run' ? 'Watch…' : phase === 'wait' ? 'Checking…' : 'Check'}</button>
        </>}
      </div>
    </div>
  );
}
/** `code` marks in a sentence. */
export function Tick({ text }: { text: string }) { return <>{text.split('`').map((p, i) => (i % 2 ? <code key={i} className="py-code">{p}</code> : <span key={i}>{p}</span>))}</>; }
