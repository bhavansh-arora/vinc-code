'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import GameTop from '@/components/play/GameTop';
import CrewArt from '@/components/CrewArt';
import PuzzleShow from '@/components/learn/PuzzleShow';
import { sfx } from '@/components/play/fx';
import { useMusic } from '@/components/play/music';
import { usePlayback } from '@/components/play/GameParts';
import ChangePad from '@/components/steps/ChangePad';
import StepBoard, { type Cell } from '@/components/steps/StepBoard';
import StepCode from '@/components/steps/StepCode';
import { runFor, Tick } from '@/components/steps/QuestionCard';
import type { PublicBoard, PublicQ } from '@/lib/league/challenge';
import type { Reply } from '@/lib/league/league';
import { BOARD_POINTS, LEAGUE_XP, MAX_TRIES, pointsFor, QUESTIONS, totalPoints, type Marks } from '@/lib/league/rules';

interface Props { user: { name: string; role: string }; week: string; theme: { icon: string; title: string; line: string }; questions: PublicQ[]; boards: PublicBoard[]; marks: Marks; grade: number; team: { name: string; icon: string } | null; demo: boolean }
type Send = (body: { answer?: unknown; code?: string; lang?: string }) => Promise<Reply | null>;

export default function LeaguePlayer({ user, week, theme, questions, boards, marks: first, grade, team, demo }: Props) {
  useMusic('hills');
  const all = questions.length + boards.length, [marks, setMarks] = useState(first), firstOpen = (m: Marks, from = 0) => { for (let k = 0; k < all; k++) if (!m[(from + k) % all].done) return (from + k) % all; return all; };
  const [at, setAt] = useState(() => (first.some(m => m.t > 0) ? firstOpen(first) : -1)), [old, setOld] = useState(false), [won, setWon] = useState(false), [visit, setVisit] = useState(0), card = useRef<HTMLElement>(null);
  const total = totalPoints(marks), over = at >= all, go = (i: number) => { setAt(i); setVisit(v => v + 1); };
  useEffect(() => { if (visit) card.current?.focus({ preventScroll: true }); scrollTo({ top: 0 }); }, [at, visit]);
  const send = (i: number): Send => async body => {
    try {
      const r = await fetch('/api/league', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ week, i, ...body, ...(demo ? { marks } : {}) }) });
      if (r.status === 409) { setOld(true); return null; } if (!r.ok) return null;
      const j = await r.json() as Reply; setMarks(ms => ms.map((m, k) => (k === i && !m.done ? { t: m.t + 1, ok: j.right, done: j.done } : m))); if (j.justFinished) setWon(true); return j;
    } catch { return null; }
  };
  const next = () => { sfx('pop'); go(firstOpen(marks, at + 1)); }, left = marks.filter(m => !m.done).length;
  return (
    <div className="gm dl-practice lg-play">
      <GameTop user={user} back={{ href: '/league', label: 'VINC League' }}><b>{theme.icon} {theme.title}</b></GameTop>
      <main className="dl-pmain">
        {old ? <section className="dl-card still"><div className="dl-center"><h1>A new week has started</h1><p>There is a new challenge now.</p><a className="gm-bigbtn" href="/league/play">Show it</a></div></section>
          : at < 0 ? (
            <section className="dl-card still"><div className="dl-center"><CrewArt id="vinc" className="dl-bigart" label="Vinc" /><h1>{theme.title}</h1><p>{theme.line}</p>
              <ul className="lg-rules"><li><b>5 questions and 3 boards.</b> Do them in any order, on any day until Sunday.</li><li><b>Take your time.</b> Trying again still earns points.</li><li><b>Every point helps {team ? team.name : 'your team'}.</b> Your own points are private.</li></ul>
              <button type="button" className="gm-bigbtn" autoFocus onClick={() => { sfx('pop'); go(0); }}>Start ▶</button></div></section>
          ) : over ? (
            <section className="dl-card still" ref={card} tabIndex={-1}><div className="dl-center"><CrewArt id="vinc" className="dl-bigart" label="Vinc" /><h1>{left ? 'Good work so far!' : 'Challenge finished!'}</h1>
              <p className="lg-total"><b>{total}</b> points for {team ? `${team.icon} ${team.name}` : 'your team'}{won && !demo ? ` · +${LEAGUE_XP} XP for you` : ''}</p>
              {!left && <p>{total >= 90 ? 'What a week! Can you explain one answer to a friend in your class?' : 'You did not give up, and that is what your team needs. Ask a friend how they solved the hardest one.'}</p>}
              <div className="gm-row center">{left > 0 && <button type="button" className="gm-bigbtn" onClick={() => go(firstOpen(marks))}>{left} still open ▶</button>}<Link className={left ? 'dl-link' : 'gm-bigbtn'} href="/league">See my team ▶</Link></div></div></section>
          ) : (
            <section className="dl-card still" ref={card} tabIndex={-1} aria-label={at < QUESTIONS ? `Question ${at + 1}` : `Board ${at - QUESTIONS + 1}`}>
              <nav className="lg-steps" aria-label="Parts of the challenge">{marks.map((m, i) => <button key={i} type="button" className={(i === at ? 'now ' : '') + (m.done ? (m.ok ? 'ok' : 'seen') : m.t ? 'some' : '')} aria-current={i === at ? 'step' : undefined} aria-label={`${i < QUESTIONS ? `Question ${i + 1}` : `Board ${i - QUESTIONS + 1}`}${m.done ? ', done' : ''}`} onClick={() => go(i)}>{m.done && m.ok ? '✓' : i < QUESTIONS ? i + 1 : '🤖'}</button>)}<span className="lg-pts">{total} points</span></nav>
              {at < QUESTIONS ? <Question key={`${at}-${visit}`} q={questions[at]} m={marks[at]} i={at} send={send(at)} next={next} last={left === 0} />
                : <Board key={`${at}-${visit}`} b={boards[at - QUESTIONS]} m={marks[at]} n={at - QUESTIONS} grade={grade} send={send(at)} next={next} last={left === 0} />}
            </section>)}
        {demo && <p className="dl-small">This is a demo student, so points are not saved.</p>}
      </main>
    </div>);
}

function Question({ q, m, i, send, next, last }: { q: PublicQ; m: Marks[number]; i: number; send: Send; next: () => void; last: boolean }) {
  const [opt, setOpt] = useState<number | null>(null), [cell, setCell] = useState<Cell | null>(null), [no, setNo] = useState<number[]>([]), [phase, setPhase] = useState<'ask' | 'wait' | 'run' | 'told'>('ask'), [r, setR] = useState<Reply | null>(null), [failed, setFailed] = useState(false);
  const pb = usePlayback(), go = useRef<HTMLButtonElement>(null), ready = q.kind === 'tap' ? !!cell : opt !== null, told = phase === 'told' && r?.done;
  useEffect(() => { if (phase === 'told') go.current?.focus(); }, [phase]);
  async function check() {
    if (!ready || phase !== 'ask') return; setPhase('wait'); setFailed(false); sfx('pop');
    const v = await send({ answer: q.kind === 'tap' ? [cell!.r, cell!.c] : opt }); if (!v) { setPhase('ask'); setFailed(true); return; }
    setR(v); if (!v.done) { sfx('bump'); if (opt !== null) setNo(n => [...n, opt]); setOpt(null); setCell(null); setPhase('ask'); return; }
    if (q.kind === 'tap' && q.map && q.code) { const run = runFor(q.lang, q.map, q.code); if (run) { setPhase('run'); await pb.play([run]); await new Promise(z => setTimeout(z, 200)); } }
    setPhase('told'); sfx(v.right ? 'win' : 'lose');
  }
  if (m.done && !r) return <div className="dl-q"><p className="dl-concept">{q.topic}</p><h3>{q.ask}</h3><div className="dl-verdict ok"><span aria-hidden="true">✓</span><p><b>You have done this one</b> and earned {pointsFor(m, i)} points.</p><button type="button" className="gm-bigbtn small" onClick={next}>{last ? 'Finish' : 'Next ▶'}</button></div></div>;
  const truth = told && Array.isArray(r.answer) ? { r: r.answer[0], c: r.answer[1] } : null, step = pb.trace[pb.frame];
  return (
    <div className={'dl-q' + (q.map ? '' : ' noboard')}><p className="dl-concept">{q.topic}</p><h3 className="lg-ask">{q.ask}</h3>
      {q.show && <div className="lg-show"><PuzzleShow show={q.show} /></div>}
      {(q.map || q.code) && <div className={q.map && q.code ? 'dl-two' : 'lg-one'}>{q.map && <div className="dl-boardbox"><StepBoard map={q.map} trace={pb.trace} frame={phase === 'run' || phase === 'told' ? pb.frame : -1} picked={cell} truth={truth} label={q.kind === 'tap' ? 'Board. Choose a square.' : 'Board'} onPick={q.kind === 'tap' && phase === 'ask' ? c => { setCell(c); sfx('click'); } : undefined} /></div>}
        {q.code && <StepCode code={q.code} lang={q.lang} active={phase === 'run' ? step?.line ?? null : null} />}</div>}
      {q.options && <div className="dl-opts lg-opts" role="group" aria-label="Choices">{q.options.map((o, k) => <button key={k} type="button" disabled={phase !== 'ask' || no.includes(k)} aria-pressed={opt === k} onClick={() => { setOpt(k); sfx('click'); }} className={'dl-opt' + (opt === k ? ' on' : '') + (told && k === r.answer ? ' right' : '') + (no.includes(k) ? ' wrong' : '')}>{o}</button>)}</div>}
      <div className="dl-foot" aria-live="polite">
        {told ? <div className={'dl-verdict ' + (r.right ? 'ok' : 'no')}><span aria-hidden="true">{r.right ? '🎉' : '💡'}</span><p><b>{r.right ? `Yes! +${r.points} points.` : `Now you know. +${r.points} points for trying.`}</b> <Tick text={r.why ?? ''} /></p><button ref={go} type="button" className="gm-bigbtn small" onClick={next}>{last ? 'Finish' : 'Next ▶'}</button></div>
          : <>{failed && <p className="dl-warn">We could not check that. Look at your internet connection and try again.</p>}
            {r && !r.done && phase === 'ask' && <p className="dl-warn">Not that one. {r.triesLeft === 1 ? 'One more try.' : `You have ${r.triesLeft} more tries.`} {q.kind === 'tap' ? 'Follow the program with your finger, one line at a time.' : 'Read it again slowly.'}</p>}
            {!r && m.t > 0 && phase === 'ask' && <p className="dl-small">You have {MAX_TRIES - m.t} {MAX_TRIES - m.t === 1 ? 'try' : 'tries'} left.</p>}
            <button type="button" className="gm-bigbtn" disabled={!ready || phase !== 'ask'} onClick={check}>{phase === 'run' ? 'Watch…' : phase === 'wait' ? 'Checking…' : 'Check'}</button></>}
      </div>
    </div>);
}

function Board({ b, m, n, grade, send, next, last }: { b: PublicBoard; m: Marks[number]; n: number; grade: number; send: Send; next: () => void; last: boolean }) {
  const [lang, setLang] = useState<'blocks' | 'script'>(grade >= 5 ? 'script' : 'blocks'), [r, setR] = useState<Reply | null>(null), [failed, setFailed] = useState(false), [from, setFrom] = useState(''), [round, setRound] = useState(0), go = useRef<HTMLButtonElement>(null);
  useEffect(() => { try { const l = localStorage.getItem('vinc-league-lang'); if (grade >= 5 && (l === 'blocks' || l === 'script')) setLang(l); } catch { /* the usual way is fine */ } }, [grade]);
  useEffect(() => { if (r?.done) go.current?.focus(); }, [r]);
  const pick = (l: 'blocks' | 'script') => { setLang(l); setFrom(''); setR(null); setRound(x => x + 1); try { localStorage.setItem('vinc-league-lang', l); } catch { /* not kept */ } };
  const over = m.done || r?.done;
  return (
    <div className="dl-q"><div className="spread"><p className="dl-concept">Board {n + 1} · {BOARD_POINTS[n]} points</p>
      {grade >= 5 && !over && <div className="lg-lang" role="group" aria-label="How do you want to build?"><button type="button" aria-pressed={lang === 'blocks'} onClick={() => lang !== 'blocks' && pick('blocks')}>Blocks</button><button type="button" aria-pressed={lang === 'script'} onClick={() => lang !== 'script' && pick('script')}>Code</button></div>}</div>
      <ChangePad key={lang + round} id="league" plain step={{ lang, say: lang === 'script' ? b.say.replace('blocks', 'lines') : b.say, maps: [b.map], require: b.max ? (lang === 'blocks' ? { maxBlocks: b.max } : { maxLines: b.max }) : undefined }} start={from} palette={['step', 'turnLeft', 'turnRight', 'repeat']}
        onTry={async (code, passed) => { setFailed(false); const v = await send({ code, lang }); if (v) setR(v); else if (passed) setFailed(true); }} />
      <div aria-live="polite">{failed && <p className="dl-warn">It works, but we could not save it. Look at your internet connection and press Play again.</p>}
        {r?.hint && !over && <div className="dl-verdict no"><span aria-hidden="true">💡</span><p><b>Want a start?</b> Hoot has the first half of a program that works.</p><button type="button" className="gm-bigbtn small" onClick={() => { setFrom(r.hint!); setR({ ...r, hint: undefined }); setRound(x => x + 1); sfx('drop'); }}>Use it</button></div>}
        {over && <div className="dl-verdict ok"><span aria-hidden="true">{r?.done ? '🎉' : '✓'}</span><p><b>{r?.done ? `Solved! +${r.points} points.` : 'You have solved this board.'}</b></p><button ref={go} type="button" className="gm-bigbtn small" onClick={next}>{last ? 'Finish' : 'Next ▶'}</button></div>}</div>
    </div>);
}
