import '@/app/cbse.css';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import PrintButton from '@/components/PrintButton';
import Shell from '@/components/Shell';
import Hours from '@/components/learn/Hours';
import Observations from '@/components/learn/Observations';
import { Bar, Empty, pct, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { canManageSection, canSeeSection, getSection } from '@/lib/data';
import { MIN_EVIDENCE, classRecord, logOf, observationsOf, projectStatus, rubricTotal, skillWord, type LogRow } from '@/lib/cbse';
import { OBS_LEVELS, STRAND_ICON, STRAND_NAME, schoolYear, strandsFor, today } from '@/lib/cbse-rules';
import { SKILL_INFO, SKILL_LIST } from '@/data/ct/kit';
import { PROJECTS_A_YEAR, RUBRIC_MAX, projectById } from '@/data/projects';
import { ROLE_HOME } from '@/lib/types';
import { lessonById } from '@/data/lessons';
import { deleteLessonAction, logLessonAction, observeAction } from '../../cbse-actions';

export const metadata: Metadata = { title: 'CBSE class record' };

function LogList({ rows, sectionId, manage }: { rows: LogRow[]; sectionId: number; manage: boolean }) {
  return <div className="log-list">{rows.map(l => <div className="log-item" key={l.id}><span className="small muted">{when(l.day)}<br />{l.minutes} min</span><div><b>{l.topic}</b><br /><span className="small muted">{STRAND_ICON[l.strand]} {STRAND_NAME[l.strand]}{l.by_name ? ` · ${l.by_name}` : ''}</span>{l.note && <p className="small">{l.note}</p>}</div>
    {manage && <div className="no-print"><ActionForm action={deleteLessonAction} submit="Remove" className="row" buttonClass="btn small quiet"><input type="hidden" name="sectionId" value={sectionId} /><input type="hidden" name="id" value={l.id} /></ActionForm></div>}</div>)}</div>;
}

export default async function ClassRecordPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ taught?: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher'), section = getSection(Number((await params).id));
  if (!section) notFound();
  if (!canSeeSection(user, section)) redirect(ROLE_HOME[user.role]);
  const taught = lessonById((await searchParams).taught ?? '');
  const manage = canManageSection(user, section), rec = classRecord(section), log = logOf(section.id), obs = observationsOf(section.id), g = section.grade, year = schoolYear(), senior = g >= 6;
  const toMark = rec.rows.flatMap(r => r.projects.filter(p => projectStatus(p) === 'Submitted').map(p => ({ r, p })));
  return (
    <Shell user={user}>
      <div className="stack record">
        <div className="spread">
          <div><Link href={`/classes/${section.id}`} className="small no-print">← Class {g} · {section.name}</Link><div className="eyebrow" style={{ marginTop: 8 }}>{section.school_name} · School year {year.label}</div><h1>CT and AI class record</h1><p className="muted">Class {g}, Section {section.name} · Teacher: {section.teacher_name ?? 'not assigned yet'} · {when(today())}</p></div>
          <div className="row no-print"><PrintButton /><a className="btn" href={`/api/cbse/${section.id}`} download>Download for Excel (CSV)</a></div>
        </div>

        <section className="card stack" style={{ gap: 14 }}>
          <div className="card-head" style={{ margin: 0 }}><h2>Hours taught</h2><span className="small muted">From your lesson log, against the hours CBSE suggests for a year</span></div>
          <Hours grade={g} taught={rec.taught} screen={rec.avgMinutes} />
          <p className="small muted">Time on VINC Code is shown next to the hours but not added to them, because much of it happens during the lessons you log.{!senior && ' In Classes 3 to 5 these hours are part of Maths and The World Around Us.'}</p>
        </section>

        {manage && <section id="add" className="card stack no-print" style={{ gap: 12 }}><h2>Add a lesson</h2>
          <ActionForm action={logLessonAction} submit="Add to the log" className="form-grid"><input type="hidden" name="sectionId" value={section.id} />
            <div className="field"><label htmlFor="l-day">Day</label><input className="input" id="l-day" name="day" type="date" required defaultValue={today()} max={today()} /></div>
            <div className="field"><label htmlFor="l-strand">About</label><select className="input" id="l-strand" name="strand">{strandsFor(g).map(s => <option key={s} value={s}>{STRAND_NAME[s]}</option>)}</select></div>
            <div className="field"><label htmlFor="l-min">Minutes</label><input className="input" id="l-min" name="minutes" type="number" min={5} max={300} required defaultValue={40} /></div>
            <div className="field"><label htmlFor="l-topic">What you taught</label><input className="input" id="l-topic" name="topic" maxLength={120} required placeholder="e.g. Chapter 4 puzzles" defaultValue={taught ? `VINC Code lesson ${taught.n}: ${taught.title}` : undefined} /></div>
            <div className="field"><label htmlFor="l-note">Note (if you like)</label><input className="input" id="l-note" name="note" maxLength={500} /></div>
          </ActionForm></section>}

        <section className="card">
          <div className="card-head"><h2>Thinking skills</h2><span className="small muted">Stars earned in puzzles and game levels, out of all possible. Shown from {MIN_EVIDENCE} tasks on.</span></div>
          {rec.rows.length ? <div className="table-wrap"><table className="data"><thead><tr><th>Student</th>{SKILL_LIST.map(k => <th key={k}>{SKILL_INFO[k].name}</th>)}<th className="num">Puzzles</th>{senior && <><th>AI modules</th><th>Projects</th></>}</tr></thead>
            <tbody>{rec.rows.map(r => (
              <tr key={r.id}><td><Link href={`/classes/${section.id}/cbse/${r.id}`}><b>{r.name}</b></Link></td>
                {SKILL_LIST.map(k => <td key={k} style={{ minWidth: 120 }}>{r.skills[k].pct === null ? <span className="small muted">Not enough yet</span> : <><Bar value={r.skills[k].pct} label={SKILL_INFO[k].name} /><span className="small muted">{skillWord(r.skills[k].pct)}</span></>}</td>)}
                <td className="num">{r.puzzles}/{r.puzzlesTotal}</td>
                {senior && <><td className="small">{r.modules.map(m => <span key={m.id} title={`Module ${m.n}: ${m.done} of ${m.total} parts`} className={'badge ' + (m.done === m.total ? 'good' : m.done ? 'warn' : 'plain')} style={{ marginRight: 4 }}>{m.n}{m.done === m.total ? ' ✓' : ` ${m.done}/${m.total}`}</span>)}</td>
                  <td className="small">{r.projects.length ? r.projects.map(p => <div key={p.project_id}>{projectById(p.project_id)!.title}: {p.marked_at ? <b>{rubricTotal(p.rubric)}/{RUBRIC_MAX}</b> : projectStatus(p).toLowerCase()}</div>) : <span className="muted">None yet</span>}</td></>}</tr>))}
              <tr><td><b>Class average</b></td>{SKILL_LIST.map(k => <td key={k}><b>{pct(rec.avgSkill[k])}</b></td>)}<td />{senior && <><td /><td className="small muted">{PROJECTS_A_YEAR} a year</td></>}</tr>
            </tbody></table></div> : <Empty>No students in this class yet.</Empty>}
        </section>

        {toMark.length > 0 && <section className="card no-print"><h2>Projects to mark</h2><div className="log-list" style={{ marginTop: 10 }}>{toMark.map(({ r, p }) => <div key={r.id + p.project_id} className="spread"><span><b>{r.name}</b> · {projectById(p.project_id)!.title} <span className="small muted">handed in {when(p.submitted_at)}</span></span><Link className="btn small primary" href={`/classes/${section.id}/cbse/${r.id}#${p.project_id}`}>Mark</Link></div>)}</div></section>}

        <section className="card stack" style={{ gap: 14 }}>
          <div className="card-head" style={{ margin: 0 }}><h2>Observation journal</h2><span className="small muted">What you see in class. For one student, open the student&apos;s page: it suggests a first draft.</span></div>
          {manage && <details className="more no-print"><summary>Write a note</summary><ActionForm action={observeAction} submit="Save the note" className="form-grid"><input type="hidden" name="sectionId" value={section.id} />
            <div className="field"><label htmlFor="o-day">Day</label><input className="input" id="o-day" name="day" type="date" required defaultValue={today()} max={today()} /></div>
            <div className="field"><label htmlFor="o-st">Who</label><select className="input" id="o-st" name="studentId"><option value="">Whole class</option>{rec.rows.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
            <div className="field"><label htmlFor="o-sk">Skill</label><select className="input" id="o-sk" name="skill">{SKILL_LIST.map(k => <option key={k} value={k}>{SKILL_INFO[k].name}</option>)}</select></div>
            <div className="field"><label htmlFor="o-lv">Level</label><select className="input" id="o-lv" name="level" defaultValue="2">{OBS_LEVELS.map((l, i) => <option key={l} value={i + 1}>{l}</option>)}</select></div>
            <div className="field" style={{ gridColumn: '1 / -1' }}><label htmlFor="o-note">What you saw</label><textarea className="input short" id="o-note" name="note" required maxLength={1000} /></div></ActionForm></details>}
          <Observations rows={obs} sectionId={section.id} manage={manage} />
        </section>

        <section className="card stack" style={{ gap: 12 }}><h2>Lesson log</h2>
          {log.length ? <><LogList rows={log.slice(0, 8)} sectionId={section.id} manage={manage} />{log.length > 8 && <details className="more"><summary>Show {log.length - 8} earlier lessons</summary><LogList rows={log.slice(8)} sectionId={section.id} manage={manage} /></details>}<p className="small muted">The full log is in the Excel download.</p></>
            : <Empty>No lessons logged yet. {manage ? 'Add your first one above.' : ''}</Empty>}</section>
        <p className="small muted">A record made with VINC Code to support school assessment. It is not an official CBSE document.</p>
      </div>
    </Shell>
  );
}
