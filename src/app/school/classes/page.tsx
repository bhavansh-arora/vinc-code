import Link from 'next/link';
import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import SchoolHours from '@/components/learn/SchoolHours';
import AddPeople from '@/components/people/AddPeople';
import TeacherPick from '@/components/people/TeacherPick';
import { Empty, Fold } from '@/components/ui';
import { makeSectionsAction } from '@/app/people-actions';
import { requireRole } from '@/lib/auth';
import { schoolCodes, sectionsOfSchool, teachersOfSchool } from '@/lib/data';
import { classLabel } from '@/lib/types';
import { createSectionAction, newCodesAction } from '../actions';

export const metadata: Metadata = { title: 'Classes' };

export default async function SchoolClasses() {
  const user = await requireRole('school'), sections = sectionsOfSchool(user.schoolId!), teachers = teachersOfSchool(user.schoolId!).map(t => ({ id: t.id, name: t.name })), codes = schoolCodes(user.schoolId!);
  const make = (<div className="stack" style={{ gap: 18 }}>
    <ActionForm action={makeSectionsAction} submit="Make these sections" busy="Making…"><fieldset className="picks"><legend>How many sections does each class have?</legend><div className="howmany">{[3, 4, 5, 6, 7, 8].map(g => <label key={g}><span>Class {g}</span><input className="input" type="number" name={`g${g}`} min={0} max={12} defaultValue={sections.filter(s => s.grade === g).length || (sections.length ? 0 : 1)} /></label>)}</div></fieldset><p className="small muted">2 sections in Class 3 become 3-A and 3-B. What you have already stays as it is.</p></ActionForm>
    <Fold title="A section with its own name, like Rose"><ActionForm action={createSectionAction} submit="Make the section" className="form-grid" buttonClass="btn">
      <div className="field"><label htmlFor="grade">Class</label><select className="input" id="grade" name="grade">{[3, 4, 5, 6, 7, 8].map(g => <option key={g} value={g}>Class {g}</option>)}</select></div><div className="field"><label htmlFor="sname">Name</label><input className="input" id="sname" name="name" placeholder="4 Rose" required maxLength={20} /></div></ActionForm></Fold></div>);
  return (
    <div className="stack">
      <div><h1>Classes</h1><p className="muted">Your sections, who teaches them, and their students.</p></div>
      {!sections.length ? <section className="card stack" style={{ gap: 12 }}><h2>Make your classes</h2>{make}</section> : <>
        <section className="card"><h2 style={{ marginBottom: 8 }}>Your sections ({sections.length})</h2>
          <div className="table-wrap"><table className="data"><thead><tr><th>Class</th><th>Teacher</th><th className="num">Students</th><th /></tr></thead>
            <tbody>{sections.map(x => <tr key={x.id}><td><b>{classLabel(x)}</b></td><td><TeacherPick sectionId={x.id} label={classLabel(x)} value={x.teacher_id} teachers={teachers} /></td><td className="num">{x.students}</td><td className="num"><Link className="btn small" href={`/classes/${x.id}`}>Open</Link></td></tr>)}</tbody></table></div>
          {!teachers.length && <p className="small muted" style={{ marginTop: 10 }}>No teachers yet. <Link href="/school/teachers">Add them</Link>, then choose one for each section here.</p>}</section>
        <Fold title="+ Add more sections" id="make">{make}</Fold></>}
      <section className="card stack" id="students" style={{ gap: 12 }}><div><h2>Add students</h2><p className="small muted">Every student gets a username and an easy password on a card. Teachers can do this for their own classes too.</p></div>
        <AddPeople kind="student" canMake sections={sections.map(s => ({ id: s.id, grade: s.grade, name: s.name, teacher: s.teacher_name }))} />
        </section>
      <Fold title="Or let students sign up themselves"><p className="small muted">Teachers give this code to their students. They sign up at <b>/signup</b> and pick their class.</p>
        <div className="code-line"><code>{codes?.student_code ?? '—'}</code><ActionForm action={newCodesAction} submit="Make a new code" className="row" buttonClass="btn small quiet"><input type="hidden" name="kind" value="student" /></ActionForm></div></Fold>
      {sections.length > 0 && <Fold title="CBSE CT and AI hours"><SchoolHours sections={sections} /><p className="small"><Link href="/cbse">See the curriculum map</Link></p></Fold>}
      {!sections.length && <Empty>Your sections show here as soon as you have made them.</Empty>}
    </div>
  );
}
