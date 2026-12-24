'use client';
/** Projector mode: one lesson as big, calm slides. The teacher moves with the arrow keys and reveals answers when the class is ready. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import ChangePad from '@/components/steps/ChangePad';
import StepBoard from '@/components/steps/StepBoard';
import StepCode, { CodeLine } from '@/components/steps/StepCode';
import { Tick, runFor } from '@/components/steps/QuestionCard';
import { usePlayback } from '@/components/play/GameParts';
import { usePythonStatus } from '@/components/lessons/python';
import { settings } from '@/components/play/fx';
import type { BlockName } from '@/lib/blocks';
import type { ChangeStep, PublicQuestion, StepLang } from '@/lib/steps-kit';

export interface ShowData {
  id: string; grade: number; n: number; title: string; intro: string; can: string; words: [string, string][];
  warm: { title: string; icon: string; minutes: number; need: string[]; steps: string[]; twist: string; ask: string[] };
  explain: string[]; example: { code: string; note?: string } | null; lang: StepLang;
  predict: { pub: PublicQuestion; answer: number | [number, number]; why: string } | null;
  step: ChangeStep; starter: string; solution: string; palette?: BlockName[]; needsPython: boolean;
  task: string; hints: string[]; early: string[]; talk: string; ask: string[]; exit: [string, string]; minutes: { warm: number; code: number };
}

function Timer({ minutes, big }: { minutes: number; big?: boolean }) {
  const [left, setLeft] = useState(minutes * 60), [on, setOn] = useState(false), end = useRef(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => { const s = Math.max(0, Math.round((end.current - Date.now()) / 1000)); setLeft(s); if (!s) setOn(false); }, 250);
    return () => clearInterval(t);
  }, [on]);
  const go = () => { if (on) { setOn(false); return; } const s = left || minutes * 60; end.current = Date.now() + s * 1000; setLeft(s); setOn(true); };
  const add = (s: number) => { const v = Math.max(0, left + s); end.current = Date.now() + v * 1000; setLeft(v); };
  return (
    <div className={'tk-timer' + (big ? ' big' : '') + (left === 0 ? ' over' : left <= 60 ? ' soon' : '')} role="timer" aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds left`}>
      <b>{left === 0 ? 'Time is up' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</b>
      <button type="button" onClick={go}>{on ? 'Pause' : left === 0 ? 'Start again' : 'Start'}</button>
      <button type="button" onClick={() => add(60)} aria-label="One minute more">+1 min</button>
    </div>
  );
}

function PredictSlide({ q }: { q: NonNullable<ShowData['predict']> }) {
  const [open, setOpen] = useState(false), [told, setTold] = useState(false), pb = usePlayback(), p = q.pub, map = p.kind === 'choice' ? null : p.map;
  const truth = told && Array.isArray(q.answer) ? { r: q.answer[0], c: q.answer[1] } : null;
  async function reveal() {
    setOpen(true); const run = map ? runFor(p.lang, map, p.code) : null; if (run) await pb.play([run]); setTold(true);
  }
  return (
    <>
      <h2>{p.kind === 'tap' ? 'Where will Vinc stop? Point to the square.' : p.ask}</h2>
      <p className="tk-lead">Think alone for ten seconds. Then tell your partner. Then we run it.</p>
      <div className={map ? 'tk-two' : 'tk-two code'}>
        {map && <div className="dl-boardbox"><StepBoard map={map} trace={pb.trace} frame={open ? pb.frame : -1} truth={truth} /></div>}
        <StepCode code={p.code} lang={p.lang} active={open ? pb.trace[pb.frame]?.line ?? null : null} />
        {p.kind !== 'tap' && <ol className="tk-opts">{p.options.map((o, i) => <li key={i} className={open && i === q.answer ? 'right' : ''}><b>{'ABCDEF'[i]}</b>{p.kind === 'gap' ? <CodeLine text={o} lang={p.lang} /> : <pre>{o}</pre>}</li>)}</ol>}
      </div>
      {told ? <p className="tk-answer" role="status">💡 <Tick text={q.why} /></p> : <button type="button" className="tk-reveal" disabled={open} onClick={reveal}>{map ? 'Run it and see' : 'Show the answer'}</button>}
    </>
  );
}

function LiveCode({ d }: { d: ShowData }) {
  const lines = d.solution.trimEnd().split('\n'), [shown, setShown] = useState(0), [start, setStart] = useState({ code: d.starter, key: 0 });
  const py = usePythonStatus(d.needsPython);
  return (
    <>
      <h2>Let us code it together</h2>
      <p className="tk-lead"><Tick text={d.task} /></p>
      {py === 'loading' && <p className="tk-note" role="status">Python is starting…</p>}
      {py === 'error' && <p className="tk-note" role="alert">Python could not load. Check the internet connection. The answer can still be shown line by line.</p>}
      <div className="tk-live"><ChangePad key={start.key} id={d.id} step={d.step} start={start.code} palette={d.palette} onTry={() => {}} demo />
      <div className="tk-sol">
        <p className="tk-note">One right answer, line by line:</p>
        {shown > 0 && <StepCode code={lines.slice(0, shown).join('\n')} lang={d.lang} />}
        <div className="row">
          {shown < lines.length && <button type="button" className="tk-btn" onClick={() => setShown(s => s + 1)}>{shown ? 'Show the next line' : 'Show the first line of an answer'}</button>}
          {shown > 0 && <button type="button" className="tk-btn" onClick={() => setShown(0)}>Hide it</button>}
          {shown === lines.length && <button type="button" className="tk-btn" onClick={() => setStart(s => ({ code: d.solution, key: s.key + 1 }))}>Put it in the editor</button>}
          <button type="button" className="tk-btn" onClick={() => setStart(s => ({ code: d.starter, key: s.key + 1 }))}>Start again</button>
        </div>
      </div></div>
    </>
  );
}

function Reveal({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return open ? <div className="tk-answer" role="status">{children}</div> : <button type="button" className="tk-reveal" onClick={() => setOpen(true)}>{label}</button>;
}

function Hints({ hints }: { hints: string[] }) {
  const [n, setN] = useState(0);
  return <div className="tk-hints">{hints.slice(0, n).map((h, i) => <p key={i} className="tk-answer">💡 <Tick text={h} /></p>)}{n < hints.length && <button type="button" className="tk-btn" onClick={() => setN(n + 1)}>{n ? 'Another hint' : 'Show a hint to everyone'}</button>}</div>;
}

export default function Projector({ d }: { d: ShowData }) {
  const slides = useMemo(() => {
    const s: { name: string; body: React.ReactNode }[] = [
      { name: 'Today', body: <div className="tk-hero"><p className="tk-eyebrow">Class {d.grade} · Lesson {d.n}</p><h1>{d.title}</h1><p className="tk-big">Today I can {d.can}.</p><p className="tk-says">“{d.intro}”</p></div> },
      { name: 'Words', body: <><h2>Words we use today</h2><dl className="tk-words">{d.words.map(([w, m]) => <div key={w}><dt>{w}</dt><dd>{m}</dd></div>)}</dl></> },
      { name: 'Warm up', body: <><h2>{d.warm.icon} {d.warm.title}</h2><p className="tk-lead"><b>Today:</b> {d.warm.twist}</p><ol className="tk-steps">{d.warm.steps.map(x => <li key={x}>{x}</li>)}</ol><Timer minutes={d.minutes.warm} /></> },
      { name: 'New idea', body: <><h2>The new idea</h2><div className={'tk-two' + (d.example ? '' : ' one')}><div className="tk-idea">{d.explain.map(x => <p key={x}><Tick text={x} /></p>)}</div>{d.example && <div><StepCode code={d.example.code} lang={d.lang} />{d.example.note && <p className="tk-note"><Tick text={d.example.note} /></p>}</div>}</div></> }
    ];
    if (d.predict) s.push({ name: 'Predict', body: <PredictSlide q={d.predict} /> });
    s.push({ name: 'Together', body: <LiveCode d={d} /> },
      { name: 'Your turn', body: <><h2>Your turn</h2><p className="tk-big"><Tick text={d.task} /></p><Timer minutes={d.minutes.code} big /><div className="tk-two one"><div><p className="tk-lead"><b>Finished early?</b></p><ul className="tk-steps">{d.early.map(x => <li key={x}><Tick text={x} /></li>)}</ul></div></div><Hints hints={d.hints} /></> },
      { name: 'Talk', body: <><h2>Talk with your partner</h2><p className="tk-big">{d.talk}</p><ul className="tk-steps">{d.ask.map(x => <li key={x}>{x}</li>)}</ul></> },
      { name: 'Exit question', body: <><h2>Before you go</h2><p className="tk-lead">Write your answer on a slip of paper. No names needed.</p><p className="tk-big">{d.exit[0]}</p><Reveal label="Show the answer"><p>{d.exit[1]}</p></Reveal></> });
    return s;
  }, [d]);
  const [i, setI] = useState(0), [dark, setDark] = useState(false), [full, setFull] = useState(false), [quiet, setQuiet] = useState(false), root = useRef<HTMLDivElement>(null), top = useRef<HTMLElement>(null);
  const go = useCallback((n: number) => { setI(Math.max(0, Math.min(slides.length - 1, n))); }, [slides.length]);
  const flip = useCallback(() => { if (document.fullscreenElement) document.exitFullscreen(); else root.current?.requestFullscreen?.().catch(() => {}); }, []);
  useEffect(() => { setQuiet(!settings.sound); }, []);
  useEffect(() => { top.current?.scrollTo(0, 0); }, [i]);
  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f);
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (t.closest('input, textarea, select, [contenteditable=true], .cm-editor') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); setDark(false); setI(x => Math.min(slides.length - 1, x + 1)); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); setDark(false); setI(x => Math.max(0, x - 1)); }
      else if (e.key.toLowerCase() === 'b') setDark(v => !v); else if (e.key.toLowerCase() === 'f') flip();
    };
    window.addEventListener('keydown', k); return () => { document.removeEventListener('fullscreenchange', f); window.removeEventListener('keydown', k); };
  }, [slides.length, flip]);
  return (
    <div className="tk-show" ref={root}>
      <header className="tk-bar">
        <Link href={`/teach/plan/${d.id}`} className="tk-btn">← Plan</Link>
        <nav aria-label="Parts of the lesson">{slides.map((s, n) => <button key={s.name} type="button" className={n === i ? 'on' : n < i ? 'was' : ''} aria-current={n === i ? 'step' : undefined} onClick={() => go(n)}>{s.name}</button>)}</nav>
        <button type="button" className="tk-btn" onClick={() => { settings.sound = quiet; setQuiet(!quiet); }} aria-pressed={quiet}>{quiet ? 'Sound off' : 'Sound on'}</button>
        <button type="button" className="tk-btn" onClick={() => setDark(true)} title="Key B">Blank</button>
        <button type="button" className="tk-btn" onClick={flip} title="Key F">{full ? 'Small screen' : 'Full screen'}</button>
      </header>
      <main className="tk-stage" ref={top} aria-live="off"><section key={i} aria-label={slides[i].name}>{slides[i].body}</section></main>
      <footer className="tk-foot"><button type="button" className="tk-btn" disabled={i === 0} onClick={() => go(i - 1)}>← Back</button><span>{i + 1} of {slides.length} · Arrow keys work too</span><button type="button" className="tk-btn main" disabled={i === slides.length - 1} onClick={() => go(i + 1)}>Next →</button></footer>
      {dark && <button type="button" className="tk-blank" onClick={() => setDark(false)} autoFocus>Eyes on the teacher<small>Click or press B to come back</small></button>}
    </div>
  );
}
