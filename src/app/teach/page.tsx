import '@/app/cbse.css';
import '@/app/teach.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import Shell from '@/components/Shell';
import { classLabel } from '@/lib/types';
import { requireRole } from '@/lib/auth';
import { sectionsOfTeacher } from '@/lib/data';
import { lessonsForGrade } from '@/data/lessons';
import { TOPIC } from '@/components/lessons/LessonList';
import { activitiesForGrade } from '@/data/teach/activities';
import { PLANS } from '@/data/teach/plans';
import { nextLesson, stuckCount } from '@/lib/stuck';

export const metadata: Metadata = { title: 'Teacher kit' };

export default async function TeachPage({ searchParams }: { searchParams: Promise<{ grade?: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher');
  const mine = user.role === 'teacher' ? sectionsOfTeacher(user.id).map(s => ({ ...s, next: nextLesson(s.id, s.grade), stuck: stuckCount(s.id) })) : [];
  const ask = Number((await searchParams).grade), g = [3, 4, 5, 6, 7, 8].includes(ask) ? ask : mine[0]?.grade ?? 3;
  return (
    <Shell user={user}>
      <div className="stack">
        <div><div className="eyebrow">Teacher kit</div><h1>Everything for your next period</h1>
          <p className="muted" style={{ maxWidth: '72ch' }}>A 40-minute plan for each of the 72 lessons, a projector view for the front of the class, worksheets, and activities that need no computer. You do not need to know coding: every answer is here.</p></div>
        {mine.length > 0 && <section className="tk-next" aria-label="My classes">{mine.map(s => (
          <div key={s.id} className="card stack" style={{ gap: 10 }}>
            <div className="spread"><h2>{classLabel(s)}</h2><Link className={'badge ' + (s.stuck ? 'warn' : 'good')} href={`/classes/${s.id}/help`}>{s.stuck ? `${s.stuck} stuck now` : 'Nobody stuck'}</Link></div>
            {s.next ? <><p><span className="small muted">Teach next</span><br /><b>Lesson {s.next.n}: {s.next.title}</b></p>
              <div className="row"><Link className="btn primary small" href={`/teach/plan/${s.next.id}?class=${s.id}`}>Open the plan</Link><Link className="btn small" href={`/teach/show/${s.next.id}`}>Projector</Link><Link className="btn small" href={`/classes/${s.id}/help`}>Who needs help</Link></div></>
              : <><p className="muted">Most of the class has finished all 12 lessons. Try the activities below, or Vinc Studio.</p><div className="row"><Link className="btn small" href={`/classes/${s.id}/help`}>Who needs help</Link></div></>}
          </div>))}</section>}
        <div className="row grade-tabs" aria-label="Class">{[3, 4, 5, 6, 7, 8].map(x => <Link key={x} href={`/teach?grade=${x}`} scroll={false} aria-current={x === g ? 'page' : undefined}>Class {x}</Link>)}</div>
        <section className="card stack" style={{ gap: 4 }}>
          <div className="card-head"><h2>Class {g} plans: {TOPIC[g]}</h2><span className="small muted">12 periods of 40 minutes</span></div>
          <ol className="tk-list">{lessonsForGrade(g).map(l => (
            <li key={l.id}><span className="tk-num" aria-hidden="true">{l.n}</span>
              <div><Link href={`/teach/plan/${l.id}`}><b>{l.title}</b></Link><span className="small muted">Students can {PLANS[l.id].can}.</span></div>
              <div className="row"><Link className="btn small" href={`/teach/plan/${l.id}`} aria-label={`Plan for ${l.title}`}>Plan</Link><Link className="btn small" href={`/teach/show/${l.id}`} aria-label={`Projector view for ${l.title}`}>Projector</Link><Link className="btn small" href={`/teach/worksheet/${l.id}`} aria-label={`Worksheet for ${l.title}`}>Worksheet</Link></div></li>))}</ol>
        </section>
        <section className="card stack" style={{ gap: 4 }}>
          <div className="card-head"><h2>Class {g}: no computer needed</h2>{g <= 4 && <Link className="btn small" href="/teach/cards">Print command cards</Link>}</div>
          <p className="small muted">For the first minutes of a lesson, or for a day when the computer lab is busy or the power is out.</p>
          {activitiesForGrade(g).map(a => <details key={a.id} className="more tk-act"><summary>{a.icon} {a.title} <span className="small muted">· {a.minutes} min · {a.group}</span></summary><div className="stack" style={{ gap: 10, paddingBottom: 14 }}>
            <p><b>Idea:</b> {a.idea}</p><p><b>You need:</b> {a.need.join('; ')}</p><ol>{a.steps.map(s => <li key={s}>{s}</li>)}</ol><p><b>Ask:</b> {a.ask.join(' ')}</p><p><b>Harder:</b> {a.harder}</p></div></details>)}
        </section>
      </div>
    </Shell>
  );
}
