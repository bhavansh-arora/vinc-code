'use client';
import { useState } from 'react';
import Link from 'next/link';
import GameTop from '@/components/play/GameTop';
import CrewArt from '@/components/CrewArt';
import { PRACTICE_XP, type PublicQuestion } from '@/lib/steps-kit';
import { sfx } from '@/components/play/fx';
import QuestionCard, { Tick, type Verdict } from './QuestionCard';

export interface PracticeItem { q: PublicQuestion; a: boolean | null; concept: string; icon: string; tip: string; again: boolean; level: { id: string; title: string } }
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function WeekDots({ week }: { week: { day: string; done: boolean }[] }) {
  const n = week.filter(d => d.done).length;
  return <div className="dl-week" role="img" aria-label={`Practice finished on ${n} of the last 7 days`}>{week.map(d => <span key={d.day} className={d.done ? 'on' : ''}><i>{d.done ? '✓' : ''}</i>{DAY[new Date(d.day + 'T00:00:00Z').getUTCDay()]}</span>)}</div>;
}

export default function PracticePlayer({ user, items: first, finished, ready, toGo, opensAt, week, demo }: {
  user: { name: string; role: string }; items: PracticeItem[]; finished: boolean; ready: boolean; toGo: number; opensAt: number; week: { day: string; done: boolean }[]; demo: boolean;
}) {
  const [items, setItems] = useState(first), [at, setAt] = useState(() => { const i = first.findIndex(x => x.a === null); return i < 0 ? first.length : i; });
  const [started, setStarted] = useState(false), [earned, setEarned] = useState(false);
  const item = items[at], over = ready && !item, right = items.filter(i => i.a && !i.again).length, base = items.filter(i => !i.again).length;
  const missed = items.filter((x, i) => x.a === false && items.findIndex(y => y.concept === x.concept && y.a === false) === i);
  const days = over && !finished && !demo ? week.map((d, i) => (i === week.length - 1 ? { ...d, done: true } : d)) : week;

  async function ask(answer: number | [number, number]): Promise<Verdict | null> {
    try {
      const r = await fetch('/api/practice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ index: at, id: item.q.id, answer }) });
      if (!r.ok) return null;
      const j = await r.json() as Verdict & { extra?: PublicQuestion; items: { a: boolean | null }[]; justFinished: boolean };
      setItems(list => { const next = list.map((x, i) => (i === at ? { ...x, a: j.right } : x)); if (j.extra && j.items.length > list.length) next.push({ ...list[at], q: j.extra, a: null, again: true }); return next; });
      if (j.justFinished) setEarned(true);
      return j;
    } catch { return null; }
  }
  return (
    <div className="gm dl-practice">
      <GameTop user={user} back={{ href: '/student', label: 'My dashboard' }}><b>🧠 Daily practice</b></GameTop>
      <main className="dl-pmain">
        {!ready ? (
          <section className="dl-card still"><div className="dl-center"><CrewArt id="hoot" className="dl-bigart" label="Hoot" /><h1>Practice opens soon</h1>
            <p>Finish {toGo} more {toGo === 1 ? 'level' : 'levels'} first. Practice uses questions from {opensAt} or more levels you have solved.</p><Link className="gm-bigbtn" href="/play">Play a level ▶</Link></div></section>
        ) : over ? (
          <section className="dl-card still"><div className="dl-center">
            <CrewArt id="vinc" className="dl-bigart" label="Vinc" />
            <h1>{right === base ? 'Perfect! Your brain is warm.' : 'Practice done for today!'}</h1>
            <p>You knew {right} of {base} right away.{earned && ` +${PRACTICE_XP} XP`}</p>
            {missed.length > 0 && <div className="dl-tips"><h2>These will come back tomorrow</h2><ul>{missed.map(m => <li key={m.concept}><span aria-hidden="true">{m.icon}</span><p><b>{m.concept}.</b> <Tick text={m.tip} /> <Link href={`/play/${m.level.id}`}>Play {m.level.title} again</Link></p></li>)}</ul></div>}
            <WeekDots week={days} />
            <div className="gm-row center"><Link className="gm-bigbtn" href="/play">Play on ▶</Link></div>
          </div></section>
        ) : !started && at === 0 ? (
          <section className="dl-card still"><div className="dl-center">
            <CrewArt id="hoot" className="dl-bigart" label="Hoot" /><h1>Warm up your brain</h1>
            <p>{items.length} short questions from levels you have already solved. The ideas that were hard for you come back more often.</p>
            <WeekDots week={week} />
            <button type="button" className="gm-bigbtn" autoFocus onClick={() => { sfx('pop'); setStarted(true); }}>Start ▶</button>
          </div></section>
        ) : (
          <section className="dl-card still">
            <div className="dl-progress" role="img" aria-label={`Question ${at + 1} of ${items.length}`}>{items.map((x, i) => <span key={i} className={i === at ? 'now' : x.a === true ? 'ok' : x.a === false ? 'no' : ''} />)}</div>
            <p className="dl-concept"><span aria-hidden="true">{item.icon}</span> {item.concept}{item.again && <em> · one more try</em>}<small> from {item.level.title}</small></p>
            <QuestionCard key={item.q.id + at} q={item.q} tutor="hoot" ask={ask} autoFocus button={at + 1 < items.length ? 'Next ▶' : 'Finish'} onDone={() => setAt(at + 1)} />
          </section>
        )}
        {demo && <p className="dl-small">This is a demo student, so answers are not saved.</p>}
      </main>
    </div>
  );
}
