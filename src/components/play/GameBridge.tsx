'use client';
/** Code Bridge: from picture blocks to typed Python. Match code to pictures, fill in missing words, then type. */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CrewArt from '@/components/CrewArt';
import Board3D from '@/components/lessons/Board3D';
import GameTop from './GameTop';
import Ambient from './Ambient';
import Buddy, { type BuddyEvent } from './Buddy';
import { useMusic } from './music';
import CodeEditor, { type EditorApi } from './CodeEditor';
import { OopsBubble, TutorCard, WinCard, saveRun, sendTry, usePlayback } from './GameParts';
import { localProgress, sfx, hasRecording, speak } from './fx';
import { checkScript, type ScriptResult } from '@/lib/vincscript';
import { lessonXp, playStars, unlockedFrom } from '@/lib/playcore';
import { CodeLine, BlockRow } from '@/components/steps/StepCode';
import { useRecorded } from '@/components/steps/useRecorded';
import Deeper, { DeeperInvite, GemButton, PredictCard, useGems } from '@/components/steps/Deeper';
import type { GameLevel, GameUser } from './types';

type Bridge = Extract<GameLevel, { kind: 'bridge' }>;
const SNIPS: [string, string][] = [['step()', 'step()'], ['jump()', 'jump()'], ['turn_left()', 'turn_left()'], ['turn_right()', 'turn_right()'], ['for … range', 'for i in range(4):\n    ']];
const MODE = { match: 'Match the pictures', fill: 'Fill the gaps', type: 'Write the code' } as const;

export default function GameBridge({ level, user, saved }: { level: Bridge; user: GameUser | null; saved: { code: string | null; stars: number } | null }) {
  const student = user?.role === 'student', staff = !!user && user.role !== 'student' && user.role !== 'parent';
  const lines0 = (c: string | null | undefined) => (c ?? '').split('\n').filter(l => l.trim());
  const pictures = level.pictures ?? [], gaps = level.blanks?.choices.length ?? 0;
  const [tiles, setTiles] = useState<string[]>(() => (level.mode === 'match' ? lines0(saved?.code) : []));
  const [fills, setFills] = useState<(string | null)[]>(() => Array(gaps).fill(null)), [gapAt, setGapAt] = useState(0);
  const [typed, setTyped] = useState(saved?.code ?? level.starter);
  const [phase, setPhase] = useState<'intro' | 'predict' | 'edit' | 'run' | 'won' | 'lost' | 'locked'>('intro');
  const [result, setResult] = useState<ScriptResult | null>(null), [best, setBest] = useState(saved?.stars ?? 0);
  const [win, setWin] = useState<{ stars: number; xp: number } | null>(null), [hint, setHint] = useState(-1), [deep, setDeep] = useState(false);
  // The latest program that solved the level: the one the student changes in "Go deeper".
  const lastGood = useRef(saved?.stars ? saved.code ?? level.starter : level.starter);
  const gem = useGems(level.id, level.gemState, !user), pb = usePlayback(), ed = useRef<EditorApi>(null);
  const [bev, setBev] = useState<{ kind: BuddyEvent; n: number } | null>(null);
  const react = useCallback((kind: BuddyEvent) => setBev(b => ({ kind, n: (b?.n ?? 0) + 1 })), []);
  useMusic(level.theme);
  const mapHref = '/play?track=bridge', intro = `${level.say} ${level.goal}`, voice = useRecorded(intro, level.tutor);

  useEffect(() => {
    if (user) return;
    const mine = localProgress()[level.id]; if (mine) { setBest(b => Math.max(b, mine.stars)); lastGood.current = mine.code; }
    if (!unlockedFrom(level.trackChapters, new Set(Object.keys(localProgress()))).open.has(level.id)) setPhase('locked');
  }, [user, level]);

  let g = -1;
  const filled = level.blanks ? level.blanks.code.replace(/___/g, () => fills[++g] ?? '___') : '';
  const code = level.mode === 'match' ? tiles.join('\n') : level.mode === 'fill' ? filled : typed;
  const ready = level.mode === 'match' ? tiles.length === pictures.length : level.mode === 'fill' ? fills.every(Boolean) : typed.trim().length > 0;
  const reset = () => { pb.stop(); setTiles([]); setFills(Array(gaps).fill(null)); setGapAt(0); setTyped(level.starter); setPhase('edit'); setResult(null); sfx('pop'); };
  const touch = () => { if (phase === 'lost' || phase === 'won') { pb.stop(); setPhase('edit'); setResult(null); } };

  const run = useCallback(async () => {
    if (phase === 'run') { pb.stop(); setPhase('edit'); return; }
    if (!ready) return;
    sfx('pop'); setWin(null);
    const r = checkScript({ kind: 'script', maps: level.maps, require: level.require }, code); setResult(r);
    if (!r.runs.length) { sendTry(level.id, code, r.error ?? r.missing?.[0], student); setPhase('lost'); sfx('lose'); react('error'); return; }
    setPhase('run'); react('start');
    const res = await pb.play(r.runs, react);
    if (!res.ok || !r.passed) { sendTry(level.id, code, r.runs[res.board]?.error ?? r.missing[0], student); setPhase('lost'); sfx('lose'); react('fail'); return; }
    const stars = playStars(r.blocks, level.par), newBest = Math.max(best, stars), gained = student ? lessonXp(level.xpType, newBest) - lessonXp(level.xpType, best) : 0;
    lastGood.current = code;
    const saving = saveRun(level.id, code, stars, student);
    await new Promise(x => setTimeout(x, 1100));
    sfx('win'); react('win'); setWin({ stars, xp: gained }); setPhase('won'); setBest((await saving) ?? newBest);
  }, [phase, ready, code, level, pb, best, student, react]);

  const err = phase === 'lost' && result ? (result.runs[pb.board]?.error ?? result.error ?? result.missing[0] ?? 'Not yet!') : null;
  const errLine = phase === 'lost' ? (result?.runs[pb.board]?.line ?? result?.line ?? null) : null;
  const active = phase === 'run' ? pb.trace[pb.frame]?.line ?? null : null, still = phase === 'edit' || phase === 'intro' || phase === 'predict';
  const mark = (n: number) => (active === n ? ' on' : '') + (errLine === n ? ' err' : '');

  if (phase === 'locked') return (
    <div className={'gm gm-theme-' + level.theme}>
      <GameTop user={user} back={{ href: mapHref, label: 'Map' }}><b>{level.chapterTitle}</b></GameTop>
      <div className="gm-locked"><span>🔒</span><h1>This level is locked</h1><p>Finish the levels before it first.</p><Link className="gm-bigbtn" href={mapHref}>Back to the map</Link></div>
    </div>
  );
  let gi = -1;
  return (
    <div className={'gm ga gb gm-theme-' + level.theme}>
      <GameTop user={user} back={{ href: mapHref, label: 'Map' }}>
        <span className="gm-badge">🌉 {level.levelNo}</span><b>{level.title}</b>
        {best > 0 && <span className="gm-best" aria-label={`Best: ${best} stars`}>{'★'.repeat(best)}{'☆'.repeat(3 - best)}</span>}
        {best > 0 && <GemButton gems={level.gems} state={gem.state} onOpen={() => { pb.stop(); setDeep(true); }} />}
      </GameTop>
      <div className="ga-main">
        <div className="gm-stage">
          <Ambient theme={level.theme} layer="bg" />
          <Board3D map={level.maps[0]} trace={still ? [] : pb.trace} frame={still ? -1 : pb.frame} won={!!result?.passed} stepMs={pb.stepMs} theme={level.theme} className="gm-board" hint={false} />
          <Ambient theme={level.theme} layer="fg" />
          {phase !== 'intro' && phase !== 'lost' && <Buddy who={level.tutor} event={bev} />}
          {err && <OopsBubble text={err} onRetry={() => { pb.stop(); setPhase('edit'); }} />}
        </div>
        <section className="ga-panel">
          <div className="ga-goal"><CrewArt id={level.tutor} className="gm-goal-art" label="" /><p><b>{MODE[level.mode]}:</b> {level.goal}</p>
            {voice && <button type="button" className="gm-round small" onClick={() => speak(intro, true, level.tutor)} aria-label="Read it to me">🔊</button>}</div>

          {level.mode === 'match' && <>
            <ol className="gb-match" aria-label="Pictures and code">
              {pictures.map((p, i) => (
                <li key={i}><span className="gb-pic"><BlockRow text={p} /></span><span className="gb-rope" aria-hidden="true" />
                  {tiles[i] ? <button type="button" className={'gb-tile put' + mark(i + 1)} disabled={phase === 'run'} onClick={() => { touch(); setTiles(tiles.filter((_, k) => k !== i)); sfx('pop'); }} aria-label={`${tiles[i]}. Tap to take it out.`}><CodeLine text={tiles[i]} lang="script" /></button>
                    : <span className={'gb-tile hole' + (i === tiles.length ? ' next' : '')} aria-hidden="true">?</span>}</li>
              ))}
            </ol>
            <div className="gb-tray" aria-label="Code tiles">{level.tiles?.map(t => <button key={t} type="button" className="gb-tile" disabled={phase === 'run' || tiles.length >= pictures.length} onClick={() => { touch(); setTiles([...tiles, t]); sfx('drop'); }}><CodeLine text={t} lang="script" /></button>)}</div>
          </>}

          {level.mode === 'fill' && level.blanks && <>
            <ol className="dl-code text gb-fill" aria-label="Program with gaps">
              {level.blanks.code.trimEnd().split('\n').map((l, i) => {
                const parts = l.split('___'), pad = (l.length - l.trimStart().length) / 4;
                return <li key={i} className={mark(i + 1)}><span className="dl-no" style={{ marginRight: `calc(${pad} * var(--pad))` }} aria-hidden="true">{i + 1}</span>
                  {parts.length === 1 ? <CodeLine text={l.trim()} lang="script" /> : (n => <span className="gb-gapline">{parts[0].trim() && <CodeLine text={parts[0].trim()} lang="script" />}
                    <button type="button" className={'gb-gap' + (gapAt === n ? ' on' : '')} disabled={phase === 'run'} onClick={() => { setGapAt(n); sfx('click'); }} aria-label={`Gap ${n + 1}: ${fills[n] ?? 'empty'}`}>{fills[n] ?? '?'}</button>
                    {parts[1] && <CodeLine text={parts[1]} lang="script" />}</span>)(++gi)}</li>;
              })}
            </ol>
            <div className="gb-tray" aria-label={`Words for gap ${gapAt + 1}`}><span className="dl-small">Words for gap {gapAt + 1}:</span>
              {level.blanks.choices[gapAt]?.map(c => <button key={c} type="button" className={'gb-tile' + (fills[gapAt] === c ? ' chosen' : '')} aria-pressed={fills[gapAt] === c} disabled={phase === 'run'}
                onClick={() => { touch(); const next = fills.map((f, i) => (i === gapAt ? c : f)); setFills(next); sfx('drop'); const e = next.findIndex(f => !f); if (e >= 0) setGapAt(e); }}><CodeLine text={c} lang="script" /></button>)}</div>
          </>}

          {level.mode === 'type' && <>
            <div className="ga-snips" aria-label="Insert code">{SNIPS.map(([l, t]) => <button key={l} type="button" className="ga-snip" onClick={() => { ed.current?.insert(t); sfx('click'); }} disabled={phase === 'run'}>{l}</button>)}</div>
            <CodeEditor ref={ed} value={typed} onChange={v => { setTyped(v); touch(); }} onRun={run} activeLine={active} errorLine={errLine} disabled={phase === 'run'} />
          </>}
          {phase === 'lost' && result && result.missing.length > 0 && <ul className="ga-missing">{result.missing.map(m => <li key={m}>{m}</li>)}</ul>}
          {hint >= 0 && <div className="gm-hint inline" role="status"><b>💡 Hint</b> {level.hints[hint]}<button type="button" className="gm-x" onClick={() => setHint(-1)} aria-label="Close hint">✕</button></div>}
          <div className="ga-actions">
            <button type="button" className="ga-run" onClick={run} disabled={!ready && phase !== 'run'}>{phase === 'run' ? '■ Stop' : '▶ RUN!'}</button>
            <button type="button" className="gm-round" onClick={reset} aria-label="Start again">↺</button>
            <button type="button" className="gm-round" onClick={() => { const h = (hint + 1) % level.hints.length; setHint(h); sfx('click'); react('hint'); hasRecording(level.hints[h], level.tutor).then(ok => { if (ok) speak(level.hints[h], false, level.tutor); }); }} aria-label="Show a hint">💡</button>
            {staff && level.solution && level.mode === 'type' && <button type="button" className="gm-round" onClick={() => { pb.stop(); setTyped(level.solution!); setPhase('edit'); }} aria-label="Show the answer (teachers only)">👁</button>}
          </div>
        </section>
      </div>
      {phase === 'intro' && <TutorCard tutor={level.tutor} title={level.title} text={intro} button="Let's go" onlyRecorded onGo={() => setPhase(level.predict && !gem.state.predict && !best ? 'predict' : 'edit')} />}
      {phase === 'predict' && level.predict && <PredictCard levelId={level.id} q={level.predict} tutor={level.tutor} onGem={f => gem.win('predict', f)} onDone={() => setPhase('edit')} />}
      {phase === 'won' && win && !deep && <WinCard stars={win.stars} par={level.par} unit="lines" xpGained={win.xp} next={level.next} mapHref={mapHref} guest={!user} onReplay={() => { pb.stop(); setPhase('edit'); setWin(null); }}
        extra={<DeeperInvite gems={level.gems} state={gem.state} onOpen={() => setDeep(true)} />} />}
      {deep && <Deeper levelId={level.id} title={level.title} gems={level.gems} state={gem.state} tutor={level.tutor} code={lastGood.current} onGem={gem.win} onClose={() => setDeep(false)} />}
    </div>
  );
}
