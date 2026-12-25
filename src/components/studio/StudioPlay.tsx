'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import CrewArt from '@/components/CrewArt';
import ActionForm from '@/components/ActionForm';
import GameTop from '@/components/play/GameTop';
import Cutscene from '@/components/play/Cutscene';
import { sfx } from '@/components/play/fx';
import type { GameUser } from '@/components/play/types';
import { playStars } from '@/lib/playcore';
import { gameStars } from '@/lib/gamekit';
import { KIND_ICON, KIND_NAME, REACTIONS, textsOf, toStory, type GameDraft, type Kind, type LevelData, type Reaction, type Status, type StoryData, type StudioData } from '@/lib/studio';
import { approveAction, remixAction, returnAction, sendAction, takeBackAction, takeDownAction } from '@/app/studio/actions';
import { useReady } from './parts';
import { Still } from './StoryMaker';
import type { GameEnd } from './GameRun';
import LevelRun from './LevelRun';
import { AnyGame, ruleText } from './GameMaker';

export interface PlayProps {
  id: number; /** The account that is looking. */ owner: number; kind: Kind; title: string; data: StudioData; par: number; author: string; mine: boolean; live: boolean; user: GameUser;
  /** "class" plays and reacts, "owner" sees the state, "staff" checks it, "parent" only looks. */
  view: 'class' | 'owner' | 'staff' | 'parent'; manage: boolean; status: Status; sent: string | null; feedback: string | null; className: string;
  reactions: Partial<Record<Reaction, number>>; reacted: Reaction | null; done: boolean; top: { score: number; name: string } | null; remixOf: string | null; back: { href: string; label: string };
}

export default function StudioPlay(p: PlayProps) {
  const [round, setRound] = useState(0), [end, setEnd] = useState<{ ok: boolean; stars: number; text: string } | null>(null), [watching, setWatching] = useState(false);
  const [re, setRe] = useState(p.reactions), [mine, setMine] = useState(p.reacted), [top, setTop] = useState(p.top);
  const { off, word } = useReady(), kids = p.view === 'class', theme = p.kind === 'story' ? (p.data as StoryData).scenes[0].bg : (p.data as LevelData).theme;

  const report = async (body: object) => {
    try {
      const r = await fetch('/api/studio/play', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id, ...body }) });
      if (r.ok) { const j = await r.json(); if (j.reactions) setRe(j.reactions); if (j.top !== undefined && p.live) setTop(j.top); }
    } catch { /* playing still works without the internet */ }
  };
  const solved = (code: string, size: number) => { const stars = playStars(size, p.par || size); setEnd({ ok: true, stars, text: stars === 3 ? 'Solved with 3 stars!' : `Solved! ${p.par} ${(p.data as LevelData).mode === 'blocks' ? 'blocks' : 'lines'} gets you 3 stars.` }); void report({ code }); };
  const over = (e: GameEnd) => { setEnd({ ok: e.won, stars: e.won ? gameStars(e.lives, (p.data as GameDraft).lives) : 0, text: e.won ? `You won with ${e.score} points!` : `${e.why} You had ${e.score} points.` }); void report({ log: e.log }); };
  const react = (r: Reaction) => { sfx('pop'); const next = mine === r ? null : r; setMine(next); void report({ reaction: next ?? '' }); };
  const again = () => { setEnd(null); setRound(r => r + 1); if (p.kind === 'story') setWatching(true); };

  return (
    <div className={'gm st sp gm-theme-' + theme}>
      <GameTop user={p.user} back={p.back}><span className="gm-badge">{KIND_ICON[p.kind]}</span><b>{p.title}</b><span className="sp-by">by {p.mine ? 'you' : p.author}{p.remixOf ? `, from ${p.remixOf}’s idea` : ''}</span></GameTop>
      {word}
      <div inert={off} className={'sp-main' + (p.view === 'staff' || p.view === 'owner' ? ' two' : '')}>
        <div className="st-play">
          {p.kind === 'level' && <LevelRun key={round} data={p.data as LevelData} code="" onSolved={solved} />}
          {p.kind === 'game' && <AnyGame round={round} owner={p.owner} data={p.data as GameDraft} title={p.title} onEnd={over} />}
          {p.kind === 'story' && <div className="sp-poster"><Still s={(p.data as StoryData).scenes[0]} /><div><h2>{p.title}</h2><button type="button" className="gm-bigbtn" onClick={() => { sfx('pop'); setWatching(true); }}>▶ Watch</button></div></div>}
          {watching && <Cutscene story={toStory(p.title, p.data as StoryData)} quiet onClose={() => setWatching(false)} onFinished={() => { setEnd({ ok: true, stars: 0, text: 'The end!' }); void report({ watched: true }); }} />}
          {end && !watching && (
            <div className="gm-veil sp-end"><div className="sp-card" role="dialog" aria-modal="true" aria-labelledby="sp-end-t">
              {end.stars > 0 && <div className="gm-bigstars" aria-label={`${end.stars} of 3 stars`}>{[1, 2, 3].map(i => <span key={i} className={i <= end.stars ? 'on' : ''}>★</span>)}</div>}
              <h2 id="sp-end-t">{end.text}</h2>
              {top && top.score > 0 && p.kind === 'game' && <p>🏆 Best in class: <b>{top.score}</b> by {top.name.split(' ')[0]}</p>}
              {end.ok && kids && <div className="sp-react" role="group" aria-label={`What did you think of it?`}><p>Tell {p.author.split(' ')[0]} what you think:</p>{REACTIONS.map(r => <button key={r.id} type="button" className={mine === r.id ? 'on' : ''} aria-pressed={mine === r.id} onClick={() => react(r.id)}><span>{r.icon}</span>{r.name}{re[r.id] ? ` ${re[r.id]}` : ''}</button>)}</div>}
              <div className="gm-row center"><button type="button" className="gm-bigbtn small" onClick={again} autoFocus>↺ {p.kind === 'story' ? 'Watch' : 'Play'} again</button>{kids && end.ok && <Remix id={p.id} />}<Link className="gm-bigbtn small ghost" href={p.back.href}>{p.back.label}</Link></div>
            </div></div>
          )}
        </div>
        {p.view === 'staff' && <StaffPanel p={p} />}
        {p.view === 'owner' && <OwnerPanel p={p} re={re} />}
      </div>
    </div>
  );
}

function Remix({ id }: { id: number }) {
  const [wait, start] = useTransition(), [err, setErr] = useState<string | null>(null);
  return <><button type="button" className="gm-bigbtn small remix" disabled={wait} onClick={() => start(async () => { const f = new FormData(); f.set('id', String(id)); const r = await remixAction({}, f); if (r?.error) setErr(r.error); })}>{wait ? 'Copying…' : '🔀 Remix it'}</button>{err && <p className="st-err" role="alert">{err}</p>}</>;
}

function OwnerPanel({ p, re }: { p: PlayProps; re: PlayProps['reactions'] }) {
  const word = { draft: 'Only you can see this.', sent: 'Sent! Your class can play it as soon as your teacher says yes.', live: 'Your class can play this!', returned: 'Your teacher sent it back.' }[p.live ? 'live' : p.status];
  return (
    <aside className="sp-side"><h2>Your {KIND_NAME[p.kind].toLowerCase()}</h2><p className={'sp-state ' + (p.live ? 'live' : p.status)}>{word}</p>
      {p.live && p.status === 'returned' && <p>You also have a changed version. Your teacher asked for more work on it.</p>}
      {p.live && p.status === 'sent' && <p>Your new version is with your teacher.</p>}
      {p.feedback && p.status === 'returned' && <blockquote>{p.feedback}</blockquote>}
      {p.live && <p className="sp-count">{REACTIONS.map(r => <span key={r.id} title={r.name}>{r.icon} {re[r.id] ?? 0}</span>)}</p>}
      {p.status === 'sent' ? <ActionForm action={takeBackAction} submit="Take it back to change it" buttonClass="gm-bigbtn small"><input type="hidden" name="id" value={p.id} /></ActionForm>
        : <Link className="gm-bigbtn small" href={`/studio/${p.id}/edit`}>✏️ Change it</Link>}
      <Link className="gm-bigbtn small ghost" href="/studio">Back to the Studio</Link>
      {p.status === 'draft' && !p.live && <ActionForm action={sendAction} submit="Send to my teacher" buttonClass="gm-bigbtn small"><input type="hidden" name="id" value={p.id} /></ActionForm>}
    </aside>
  );
}

function StaffPanel({ p }: { p: PlayProps }) {
  const first = p.author.split(' ')[0], words = textsOf(p.kind, p.title, p.data).filter(t => t.trim());
  return (
    <aside className="sp-side"><div className="eyebrow">{p.className}</div><h2>{p.author}</h2>
      <p className={'sp-state ' + (p.status === 'sent' && !p.live ? 'sent' : p.live ? 'live' : p.status)}>{p.status === 'sent' && !p.live ? 'Waiting for your check' : p.live ? 'Shared with the class' : 'Sent back'}</p>
      <h3>Everything classmates will read</h3>
      <ol className="sp-words">{words.map((t, i) => <li key={i}>{t}</li>)}</ol>
      {p.kind === 'game' && <><h3>Its rules</h3><ul className="sp-words">{(p.data as GameDraft).rules.map((r, i) => <li key={i}>{ruleText(r, p.data as GameDraft)}</li>)}</ul></>}
      {p.kind === 'game' && (p.data as GameDraft).ai && <p className="small">🧠 This game has an AI. Every player teaches it on their own computer, or plays with cards. No photo, drawing or sound is sent, so there is none to check here. To try it quickly, choose “Play with cards”.</p>}
      {p.kind === 'level' && <><h3>{first}’s own answer</h3><pre className="sp-code">{(p.data as LevelData).solution}</pre></>}
      {p.status === 'sent' && !p.live && p.manage && p.sent && <>
        <p className="small">✓ {p.kind === 'story' ? 'Every scene has words and a picture.' : p.kind === 'level' ? `${first} solved this level.` : `${first} won this game.`} Please check that the words are kind and give away no personal details.</p>
        <ActionForm action={approveAction} submit={`Share with ${p.className}`} buttonClass="gm-bigbtn small"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="sent" value={p.sent} /></ActionForm>
        <details><summary>Send it back with a note</summary><ActionForm action={returnAction} submit="Send back" buttonClass="gm-bigbtn small ghost"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="sent" value={p.sent} /><label className="st-field st-text"><span>What should {first} change?</span><textarea name="note" rows={3} maxLength={300} required /></label></ActionForm></details></>}
      {p.live && p.manage && <details><summary>Take it down</summary><ActionForm action={takeDownAction} submit="Take it down" buttonClass="gm-bigbtn small ghost"><input type="hidden" name="id" value={p.id} /><label className="st-field st-text"><span>Tell {first} why</span><textarea name="note" rows={3} maxLength={300} required /></label></ActionForm></details>}
      {!p.live && p.status === 'returned' && p.feedback && <><h3>Your note</h3><blockquote>{p.feedback}</blockquote></>}
      <CrewArt id="hoot" className="sp-hoot" still label="" />
    </aside>
  );
}
