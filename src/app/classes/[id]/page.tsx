import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import '@/app/ailab.css';
import Shell from '@/components/Shell';
import Tabs from '@/components/Tabs';
import LabTable from '@/components/ailab/LabTable';
import { classLab } from '@/lib/ailab/progress';
import ActionForm from '@/components/ActionForm';
import AddPeople from '@/components/people/AddPeople';
import NewPassword from '@/components/people/Row';
import { Bar, Empty, Fold, ScoreBadge, Stat, pct, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { adventureDoneInSection, assignmentsOfSection, canManageSection, canSeeSection, getSection, lessonsDoneInSection, schoolCodes, studentsOfSection } from '@/lib/data';
import { ADVENTURE } from '@/data/adventure';
import { lessonsForGrade } from '@/data/lessons';
import { ASSESSMENTS } from '@/data/assessments';
import { assignAction, removeStudentAction, resetStudentAction, unassignAction } from '@/app/teacher/actions';
import { newCardsAction } from '@/app/people-actions';
import { ROLE_HOME, classLabel } from '@/lib/types';
import { stuckCount } from '@/lib/stuck';
import { sectionWeak } from '@/lib/practice';
import { PASS_PCT, certificatesOf } from '@/lib/certificates';

export default async function ClassPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher');
  const section = getSection(Number((await params).id));
  if (!section) notFound();
  if (!canSeeSection(user, section)) redirect(ROLE_HOME[user.role]);
  const manage = canManageSection(user, section);
  const students = studentsOfSection(section.id), stuck = stuckCount(section.id), n = students.length;
  const lessonTotal = lessonsForGrade(section.grade).length, lessonsDone = lessonsDoneInSection(section.id, section.grade);
  // Classes 3 and 4 play the block levels; Classes 5 to 8 play the Adventure next to their lessons.
  const showAdv = section.grade >= 5, advDone = showAdv ? adventureDoneInSection(section.id) : new Map<number, number>();
  const assignments = assignmentsOfSection(section.id), assigned = new Set(assignments.map(a => a.assessment_id));
  const available = ASSESSMENTS.filter(a => a.grade <= section.grade && !assigned.has(a.id)).sort((a, b) => b.grade - a.grade);
  const certs = certificatesOf({ sectionIds: [section.id] }), hard = sectionWeak(section.id), lab = classLab(section.id), code = schoolCodes(section.school_id)?.student_code;
  const back = user.role === 'admin' ? `/admin/schools/${section.school_id}` : user.role === 'school' ? '/school/classes' : ROLE_HOME[user.role];
  const add = <AddPeople kind="student" sections={[]} section={{ id: section.id, grade: section.grade, name: section.name, teacher: section.teacher_name }} />;
  const progress = (done: number, all: number, label: string, amber = false) => <><Bar amber={amber} value={done / Math.max(1, all) * 100} label={label} /><span className="small muted">{done} of {all}</span></>;

  return (
    <Shell user={user}>
      <div className="stack">
        <div><Link href={back} className="small">← Back</Link>
          <div className="page-head" style={{ marginTop: 8 }}><div><h1>{classLabel(section)}</h1><p className="muted">Teacher: {section.teacher_name ?? 'not chosen yet'}{user.role === 'admin' ? ` · ${section.school_name}` : ''}</p></div>
            <div className="row"><Link className={'btn' + (stuck ? ' primary' : '')} href={`/classes/${section.id}/help`}>🙋 Who needs help{stuck ? ` (${stuck})` : ''}</Link><Link className="btn" href={`/classes/${section.id}/cbse`}>📘 CBSE class record</Link>{manage && <a className="btn" href={`/studio?class=${section.id}`}>🎨 Vinc Studio</a>}</div></div></div>
        <div className="stats">
          <Stat label="Students" value={n} />
          <Stat label="Lessons done" value={pct(n && lessonTotal ? [...lessonsDone.values()].reduce((t, x) => t + x, 0) / (n * lessonTotal) * 100 : null)} hint="average of the class" />
          <Stat label="Average score" value={pct(section.avg_score)} hint={`${assignments.length} assessment${assignments.length === 1 ? '' : 's'} given`} />
          <Stat label="Certificates" value={certs.earned.length} />
        </div>
        <Tabs label="About this class" tabs={[{ id: 'students', label: 'Students', count: n }, { id: 'assessments', label: 'Assessments', count: assignments.length }, { id: 'progress', label: 'Learning' }]}>
          <div className="stack">
            {n ? <section className="card"><div className="table-wrap"><table className="data">
              <thead><tr><th>Name</th>{lessonTotal > 0 && <th>Lessons</th>}<th>{showAdv ? 'Adventure' : 'Game levels'}</th><th className="num">Score</th><th>Last sign-in</th>{manage && <th />}</tr></thead>
              <tbody>{students.map(s => (
                <tr key={s.id}><td><b>{s.name}</b><br /><span className="mono small muted">{s.username}</span></td>
                  {lessonTotal > 0 && <td style={{ minWidth: 130 }}>{progress(lessonsDone.get(s.id) ?? 0, lessonTotal, 'lessons done', true)}</td>}
                  <td style={{ minWidth: 130 }}>{showAdv ? progress(advDone.get(s.id) ?? 0, ADVENTURE.length, 'adventure levels') : progress(s.levelsDone, s.levelsTotal, 'game levels')}</td>
                  <td className="num"><ScoreBadge value={s.avgScore} /></td><td className="small">{when(s.last_login_at)}</td>
                  {manage && <td className="num"><NewPassword action={resetStudentAction} field="studentId" id={s.id} name={s.name} /></td>}</tr>
              ))}</tbody></table></div></section>
              : manage ? <section className="card stack" id="add" style={{ gap: 12 }}><div><h2>Add your students</h2><p className="small muted">Every student gets a username and an easy password on a card to cut out.</p></div>{add}</section> : <Empty>No students yet.</Empty>}
            {manage && n > 0 && <>
              <Fold title="+ Add students" id="add">{add}</Fold>
              <Fold title="New login cards for the whole class"><p className="small muted">For lost cards. Every student gets a new password, and the old ones stop working.</p>
                <ActionForm action={newCardsAction} submit={`Make ${n} new card${n === 1 ? '' : 's'}`} buttonClass="btn" busy="Making…"><input type="hidden" name="sectionId" value={section.id} /><label className="row small"><input type="checkbox" name="confirm" value="yes" required /> Yes, change the password of everyone in {classLabel(section)}</label></ActionForm></Fold>
              <Fold title="Remove a student"><ActionForm action={removeStudentAction} submit="Remove student" className="form-grid" buttonClass="btn">
                <div className="field"><label htmlFor="rmStudent">Student</label><select className="input" id="rmStudent" name="studentId">{students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                <label className="row small"><input type="checkbox" name="confirm" value="yes" required /> Yes, remove this student. Results are kept.</label></ActionForm></Fold></>}
            {manage && code && <Fold title="Or let students join by themselves"><p className="small">They choose <b>Student</b> at <b>/signup</b>, type the joining code and pick <b>{classLabel(section)}</b>.</p><div className="code-line"><code>{code}</code></div></Fold>}
          </div>
          <section className="card stack" style={{ gap: 16 }}>
            {manage && (available.length ? (
              <ActionForm action={assignAction} submit="Give it to the class" className="form-grid">
                <input type="hidden" name="sectionId" value={section.id} />
                <div className="field"><label htmlFor="assessmentId">New assessment</label><select className="input" id="assessmentId" name="assessmentId" required>{available.map(a => <option key={a.id} value={a.id}>Class {a.grade}: {a.title}</option>)}</select></div>
                <div className="field"><label htmlFor="due">Due date (if you like)</label><input className="input" type="date" id="due" name="due" /></div>
              </ActionForm>) : <p className="small muted">This class has every assessment already.</p>)}
            {assignments.length ? <div className="table-wrap"><table className="data">
              <thead><tr><th>Assessment</th><th>Due</th><th>Handed in</th><th className="num">Average</th><th /></tr></thead>
              <tbody>{assignments.map(a => (
                <tr key={a.id}><td><b>{a.title}</b><br /><span className="small muted">{a.questions} questions</span></td><td className="small">{a.due_at ? when(a.due_at) : 'No due date'}</td>
                  <td style={{ minWidth: 140 }}>{progress(a.submitted, n, 'handed in', true)}</td><td className="num"><ScoreBadge value={a.avg_score} /></td><td className="num"><Link className="btn small" href={`/results/${a.id}`}>Results</Link></td></tr>
              ))}</tbody></table></div> : <Empty>No assessments yet.</Empty>}
            {manage && assignments.some(a => a.submitted === 0) && <Fold title="Take back an assessment nobody has started"><ActionForm action={unassignAction} submit="Take it back" className="form-grid" buttonClass="btn">
              <div className="field"><label htmlFor="assignmentId">Assessment</label><select className="input" id="assignmentId" name="assignmentId">{assignments.filter(a => a.submitted === 0).map(a => <option key={a.id} value={a.id}>{a.title}</option>)}</select></div></ActionForm></Fold>}
          </section>
          <div className="stack">
            <section className="card"><div className="card-head"><h2>Ideas to go over again</h2><span className="small muted">From daily practice and predictions</span></div>
              {hard.length ? <div className="table-wrap"><table className="data">
                <thead><tr><th>Idea</th><th>Finding it hard now</th><th>What to say</th></tr></thead>
                <tbody>{hard.slice(0, 6).map(h => <tr key={h.concept}><td><b>{h.icon} {h.name}</b></td><td style={{ minWidth: 180 }}><Bar amber value={h.students.length / Math.max(1, n) * 100} label={`${h.students.length} of ${n} students`} /><span className="small muted">{h.students.slice(0, 6).join(', ')}{h.students.length > 6 ? ` and ${h.students.length - 6} more` : ''}</span></td><td className="small">{h.tip.replace(/`/g, '')}</td></tr>)}</tbody>
              </table></div> : <Empty>Nothing stands out yet. Ideas appear here when students get practice questions or predictions wrong.</Empty>}</section>
            <section className="card stack" style={{ gap: 10 }} id="ai-lab"><div className="card-head" style={{ margin: 0 }}><h2>AI Lab</h2><Link href="/ai-lab" className="small">Open the lab</Link></div>
              {lab.some(r => r.done.length) ? <LabTable rows={lab} /> : <Empty>Nobody in this class has finished a mission yet. Each one takes about 15 minutes and ends with a question to talk about.</Empty>}</section>
            <section className="card"><div className="card-head"><h2>Certificates</h2><span className="small muted">All Class {section.grade} lessons + {PASS_PCT}% in the End of Class assessment</span></div>
              {certs.earned.length ? <div className="cert-chips">{certs.earned.map(c => <Link key={c.code} className="cert-chip" href={`/certificates/${c.code}`}>🏅 <b>{c.student.name}</b> <span className="small muted">Class {c.grade} · {c.tier}</span></Link>)}</div> : <Empty>No certificates in this class yet.</Empty>}
              {certs.close.length > 0 && <p className="small muted" style={{ marginTop: 10 }}>Nearly there: {certs.close.map(p => `${p.student.name} (${p.lessonsDone}/${p.lessonsTotal} lessons${p.bestScore !== null ? `, test ${Math.round(p.bestScore)}%` : ''})`).join(' · ')}</p>}</section>
          </div>
        </Tabs>
      </div>
    </Shell>
  );
}
