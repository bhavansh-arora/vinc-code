import '@/app/cbse.css';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import PrintButton from '@/components/PrintButton';
import Shell from '@/components/Shell';
import Observations from '@/components/learn/Observations';
import RubricTable from '@/components/learn/RubricTable';
import SkillMeters from '@/components/learn/SkillMeters';
import { Bar, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { canManageSection, canSeeSection, getSection } from '@/lib/data';
import { classRecord, draftNote, levelFor, observationsOf, projectStatus } from '@/lib/cbse';
import { OBS_LEVELS, STRAND_NAME, schoolYear, strandsFor, today } from '@/lib/cbse-rules';
import { SKILL_INFO, SKILL_LIST } from '@/data/ct/kit';
import { moduleById, modulesForGrade } from '@/data/ai';
import { RUBRIC, RUBRIC_LEVELS, projectById } from '@/data/projects';
import { q } from '@/lib/db';
import { conceptViews, practiceWeek } from '@/lib/practice';
import ConceptList from '@/components/steps/ConceptList';
import { ROLE_HOME } from '@/lib/types';
import { markProjectAction, observeAction } from '../../../cbse-actions';

export const metadata: Metadata = { title: 'Student record' };

export default async function StudentRecord({ params }: { params: Promise<{ id: string; student: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher'), pr = await params, section = getSection(Number(pr.id));
  if (!section) notFound();
  if (!canSeeSection(user, section)) redirect(ROLE_HOME[user.role]);
  const r = classRecord(section).rows.find(x => x.id === Number(pr.student));
  if (!r) notFound();
  const manage = canManageSection(user, section), obs = observationsOf(section.id).filter(o => o.student_id === r.id), mods = modulesForGrade(section.grade);
  const journals = q.all<{ ref: string; text: string; updated_at: string }>('SELECT ref, text, updated_at FROM journal WHERE student_id = ? ORDER BY ref', r.id);
  return (
    <Shell user={user}>
      <div className="stack">
        <div className="spread"><div><Link href={`/classes/${section.id}/cbse`} className="small no-print">← Class record</Link><div className="eyebrow" style={{ marginTop: 8 }}>{section.school_name} · Class {section.grade}, Section {section.name} · {schoolYear().label}</div><h1>{r.name}</h1><p className="muted">{r.puzzles} of {r.puzzlesTotal} class puzzles solved. On VINC Code this year: {strandsFor(section.grade).map(s => `${r.minutes[s]} min ${STRAND_NAME[s].toLowerCase()}`).join(', ')}.</p></div><div className="no-print"><PrintButton /></div></div>
        <section className="card stack" style={{ gap: 14 }}><h2>Thinking skills</h2><SkillMeters skills={r.skills} /></section>
        <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2>Coding ideas</h2><span className="small muted">Practice finished on {practiceWeek(r.id).filter(d => d.done).length} of the last 7 days</span></div><ConceptList list={conceptViews(r.id)} tips /></section>
        <section className="card stack" style={{ gap: 12 }}><h2>Observation journal</h2>
          {manage && <div className="check-list no-print">{SKILL_LIST.map(k => { const s = r.skills[k]; return (
            <details key={k} className="more"><summary>{SKILL_INFO[k].icon} Write about {SKILL_INFO[k].name.toLowerCase()}</summary>
              <ActionForm action={observeAction} submit="Save the note"><input type="hidden" name="sectionId" value={section.id} /><input type="hidden" name="studentId" value={r.id} /><input type="hidden" name="skill" value={k} />
                <div className="form-grid"><div className="field"><label htmlFor={`d-${k}`}>Day</label><input className="input" id={`d-${k}`} name="day" type="date" required defaultValue={today()} max={today()} /></div>
                  <div className="field"><label htmlFor={`l-${k}`}>Level</label><select className="input" id={`l-${k}`} name="level" defaultValue={levelFor(s.pct)}>{OBS_LEVELS.map((l, i) => <option key={l} value={i + 1}>{l}</option>)}</select></div></div>
                <div className="field"><label htmlFor={`n-${k}`}>What you saw</label><textarea className="input short" id={`n-${k}`} name="note" required maxLength={1000} defaultValue={draftNote(r.name, k, s)} />{s.pct !== null && <span className="help">This first draft comes from the student&apos;s puzzles and levels. Change it so that it says what you saw in class.</span>}</div></ActionForm></details>); })}</div>}
          <Observations rows={obs} sectionId={section.id} manage={manage} /></section>
        {mods.length > 0 && <section className="card stack" style={{ gap: 12 }}><h2>AI modules</h2><div className="grid-2">{r.modules.map(m => <div key={m.id}><b>{m.n}. {moduleById(m.id)!.title}</b><Bar value={m.done / m.total * 100} label="done" /></div>)}</div>
          {journals.length > 0 && <><h3>Journal entries</h3>{journals.map(j => <div key={j.ref} className="written"><span className="small muted">{moduleById(j.ref)?.title} · {when(j.updated_at)}</span><br />{j.text}</div>)}</>}</section>}
        {section.grade >= 6 && !r.projects.length && <section className="card"><h2>Projects</h2><p className="small muted">No project started yet.</p></section>}
        {r.projects.map(w => { const p = projectById(w.project_id)!, notes = JSON.parse(w.notes) as Record<string, string>, marks = w.rubric ? JSON.parse(w.rubric) as Record<string, number> : undefined; return (
          <section key={p.id} id={p.id} className="card stack" style={{ gap: 12 }}>
            <div className="spread"><h2>{p.icon} {p.title}</h2><span className={'badge ' + (w.marked_at ? 'good' : 'warn')}>{projectStatus(w)}</span></div>
            <p className="small muted">{p.question}{w.team ? ` · Team: ${w.team}` : ''}</p>
            {p.stages.map(s => <div key={s.key} className="stack" style={{ gap: 6 }}><h3>{s.title}</h3>{s.write.map(b => <div key={b.id}><span className="small muted">{b.label}</span><div className="written">{notes[b.id] || '—'}</div></div>)}</div>)}
            {marks && <RubricTable marks={marks} />}{w.feedback && <p><b>Feedback:</b> {w.feedback}</p>}
            {manage && w.submitted_at && <details className="more no-print" open={!w.marked_at}><summary>{w.marked_at ? 'Change the marks' : 'Mark this project'}</summary><p className="small"><b>Look for:</b> {p.lookFor.join('; ')}.</p>
              <ActionForm action={markProjectAction} submit="Save"><input type="hidden" name="sectionId" value={section.id} /><input type="hidden" name="studentId" value={r.id} /><input type="hidden" name="project" value={p.id} />
                {RUBRIC.map(c => <div className="field" key={c.id}><label htmlFor={`${p.id}-${c.id}`}>{c.name}</label><select className="input" id={`${p.id}-${c.id}`} name={c.id} defaultValue={marks?.[c.id] ?? ''}><option value="">Choose a level</option>{c.levels.map((l, i) => <option key={i} value={i + 1}>{i + 1} · {RUBRIC_LEVELS[i]}: {l}</option>)}</select></div>)}
                <div className="field"><label htmlFor={`${p.id}-fb`}>Feedback for the student</label><textarea className="input short" id={`${p.id}-fb`} name="feedback" maxLength={2000} defaultValue={w.feedback ?? ''} /></div>
                <label className="choice"><input type="checkbox" name="return" value="yes" /> Send it back for another try instead of marking it</label></ActionForm></details>}
          </section>); })}
        <p className="small muted">A record made with VINC Code to support school assessment. It is not an official CBSE document.</p>
      </div>
    </Shell>
  );
}
