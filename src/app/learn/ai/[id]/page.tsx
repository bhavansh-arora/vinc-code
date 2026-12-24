import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import LabBox from '@/components/learn/Labs';
import PuzzlePlayer from '@/components/learn/PuzzlePlayer';
import TimeBeat from '@/components/learn/TimeBeat';
import { AI_MODULES, labId, moduleById, moduleItems, sessionPlan } from '@/data/ai';
import { publicPuzzle } from '@/data/ct';
import { q } from '@/lib/db';
import { doneMap, learner } from '@/lib/learn-access';
import { saveJournalAction } from '../../actions';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { return { title: moduleById((await params).id)?.title ?? 'AI module' }; }

export default async function ModulePage({ params }: { params: Promise<{ id: string }> }) {
  const x = moduleById((await params).id);
  if (!x) notFound();
  const { user, staff, save, results } = await learner(x.grade);
  const next = AI_MODULES.find(m => m.grade === x.grade && m.n === x.n + 1);
  const mine = user.role === 'student' ? q.get<{ text: string }>('SELECT text FROM journal WHERE student_id = ? AND ref = ?', user.id, x.id)?.text ?? '' : '';
  const left = moduleItems(x).filter(i => !results.get(i)?.solved_at).length;
  return (
    <div className="stack">
      {save && <TimeBeat strand="ai" />}
      <div><Link href={`/learn?grade=${x.grade}#ai`} className="small">← Think Lab</Link><div className="eyebrow" style={{ marginTop: 8 }}>Class {x.grade} · AI module {x.n} · 5 hours · {x.ethics}</div><h1>{x.title}</h1>
        <ul className="outcomes">{x.outcomes.map(o => <li key={o}>{o}</li>)}</ul>
        {user.role === 'student' && <span className={'badge ' + (left ? 'plain' : 'good')}>{left ? `${left} of ${moduleItems(x).length} parts to go` : '★ Module finished'}</span>}</div>
      <nav className="row grade-tabs" aria-label="Parts of this module"><a href="#learn">1 Learn</a><a href="#lab">2 Lab</a><a href="#activity">3 Activity</a><a href="#quiz">4 Quiz</a><a href="#journal">5 Journal</a></nav>
      <section id="learn" className="grid-2">{x.cards.map(c => <article key={c.title} className="card idea-card"><span className="ic" aria-hidden="true">{c.icon}</span><h3>{c.title}</h3>{c.text.map(t => <p key={t}>{t}</p>)}{c.example && <p className="eg"><b>Example:</b> {c.example}</p>}</article>)}</section>
      <div id="lab" className="stack">{x.labs.map((l, i) => <LabBox key={i} lab={l} id={labId(x.id, i)} done={!!results.get(labId(x.id, i))?.solved_at} save={save} trick={x.id === 'ai-7-3'} />)}</div>
      <section id="activity" className="card stack" style={{ gap: 10 }}><div className="eyebrow">Do it together, no computer</div><h2>{x.activity.title}</h2><p><b>You need:</b> {x.activity.needs}</p><ol className="steps">{x.activity.steps.map(s => <li key={s}>{s}</li>)}</ol><div className="alert info"><b>Talk about it:</b> {x.talk}</div></section>
      <div id="quiz" className="stack" style={{ gap: 10 }}><h2>Show what you know</h2><PuzzlePlayer quiz puzzles={x.quiz.map(publicPuzzle)} start={doneMap(x.quiz.map(p => p.id), results)} back={{ href: `/learn?grade=${x.grade}#ai`, label: 'All modules' }} next={next && { href: `/learn/ai/${next.id}`, label: `Module ${next.n}: ${next.title}` }} /></div>
      <section id="journal" className="card stack" style={{ gap: 10 }}><div className="eyebrow">My journal</div><h2>{x.journal}</h2>
        {user.role === 'student' ? <ActionForm action={saveJournalAction} submit="Save my journal"><input type="hidden" name="ref" value={x.id} /><textarea className="input" name="text" aria-label="Journal entry" maxLength={2000} defaultValue={mine} placeholder="Write a few sentences. Do not write private things such as phone numbers or addresses." /><span className="small muted">Your teacher can read this.</span></ActionForm>
          : <p className="small muted">Students write here. You can read their entries on each student&apos;s page in the CBSE record.</p>}</section>
      {staff && <section className="card stack no-print" style={{ gap: 10 }}><div className="eyebrow">For the teacher</div><h2>Five one-hour lessons</h2><ol className="steps">{sessionPlan(x).map(s => <li key={s.title}><b>{s.title}.</b> {s.what}</li>)}</ol></section>}
    </div>
  );
}
