import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import RubricTable from '@/components/learn/RubricTable';
import TimeBeat from '@/components/learn/TimeBeat';
import { when } from '@/components/ui';
import { projectById } from '@/data/projects';
import { projectStatus, projectWork } from '@/lib/cbse';
import { learner } from '@/lib/learn-access';
import { reopenProjectAction, saveProjectAction } from '../../actions';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { return { title: projectById((await params).id)?.title ?? 'Project' }; }

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const p = projectById((await params).id);
  if (!p) notFound();
  const { user, save } = await learner(p.grade), student = user.role === 'student';
  const w = student ? projectWork(user.id, p.id) : undefined, notes = (w ? JSON.parse(w.notes) : {}) as Record<string, string>, locked = !!w?.submitted_at;
  const st = projectStatus(w);
  const stages = p.stages.map((s, i) => (
    <section key={s.key} className="card stack" style={{ gap: 12 }}>
      <div className="spread"><div><div className="eyebrow">Stage {i + 1} · about {s.hours} hours</div><h2>{s.title}</h2></div></div>
      <ol className="steps">{s.tasks.map(t => <li key={t}>{t}</li>)}</ol>
      {student ? s.write.map(b => <div className="field" key={b.id}><label htmlFor={b.id}>{b.label}</label>{locked ? <div className="written">{notes[b.id] || '—'}</div> : <textarea className="input short" id={b.id} name={b.id} maxLength={3000} defaultValue={notes[b.id] ?? ''} />}</div>)
        : <div className="small muted">Students write: {s.write.map(b => b.label).join(' · ')}</div>}
    </section>));
  return (
    <div className="stack">
      {save && !locked && <TimeBeat strand="project" />}
      <div><Link href={`/learn?grade=${p.grade}#projects`} className="small">← Think Lab</Link><div className="eyebrow" style={{ marginTop: 8 }}>Class {p.grade} project · {p.subjects.join(' · ')} · 20 hours</div><h1>{p.icon} {p.title}</h1></div>
      <section className="card stack" style={{ gap: 10 }}><h2>{p.question}</h2><p>{p.story}</p><p><b>You will make:</b> {p.product}.</p><div className="alert info"><b>Take care:</b> {p.care}</div>{p.tools.length > 0 && <div className="row">{p.tools.map(t => <Link key={t.href} className="btn small" href={t.href}>{t.label}</Link>)}</div>}</section>
      {w && locked && <div className={'alert ' + (w.marked_at ? 'ok' : 'info')}>{w.marked_at ? `Marked on ${when(w.marked_at)}.` : `Handed in on ${when(w.submitted_at)}. Your teacher will mark it.`}</div>}
      {w?.feedback && <section className="card stack" style={{ gap: 8 }}><div className="eyebrow">{w.marked_at ? 'From your teacher' : 'Your teacher asks you to work on this a little more'}</div><p style={{ whiteSpace: 'pre-wrap' }}>{w.feedback}</p></section>}
      {student && !locked ? (
        <ActionForm action={saveProjectAction} submit="Save my work" className="stack">
          <input type="hidden" name="project" value={p.id} />
          <section className="card field"><label htmlFor="team">Our team (first names only)</label><input className="input" id="team" name="team" maxLength={120} defaultValue={w?.team ?? ''} placeholder="e.g. Riya, Aryan, Dev" /></section>
          {stages}
          <label className="choice"><input type="checkbox" name="submit" value="yes" /> We are finished. Hand it in to my teacher.</label>
        </ActionForm>
      ) : <>{w?.team && <p><b>Team:</b> {w.team}</p>}{stages}</>}
      {student && st === 'Submitted' && <section className="card"><ActionForm action={reopenProjectAction} submit="Take it back to change something" buttonClass="btn small"><input type="hidden" name="project" value={p.id} /></ActionForm></section>}
      <section className="card stack" style={{ gap: 10 }}><h2>How it is marked</h2><RubricTable marks={w?.rubric ? JSON.parse(w.rubric) : undefined} />
        {!student && <p className="small"><b>What to look for in this project:</b> {p.lookFor.join('; ')}.</p>}</section>
    </div>
  );
}
