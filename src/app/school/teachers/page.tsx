import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import AddPeople from '@/components/people/AddPeople';
import NewPassword from '@/components/people/Row';
import { Empty, Fold, when } from '@/components/ui';
import { removeTeacherAction, setTeacherClassesAction } from '@/app/people-actions';
import { requireRole } from '@/lib/auth';
import { schoolCodes, sectionsOfSchool, teachersOfSchool } from '@/lib/data';
import { classLabel } from '@/lib/types';
import { newCodesAction, resetTeacherAction } from '../actions';

export const metadata: Metadata = { title: 'Teachers' };

export default async function SchoolTeachers() {
  const user = await requireRole('school'), teachers = teachersOfSchool(user.schoolId!), sections = sectionsOfSchool(user.schoolId!), codes = schoolCodes(user.schoolId!);
  return (
    <div className="stack">
      <div><h1>Teachers</h1><p className="muted">Give each teacher a login and their classes. They choose their own password at the first sign-in.</p></div>
      <section className="card stack" style={{ gap: 12 }}><h2>Add teachers</h2><AddPeople kind="teacher" canMake sections={sections.map(s => ({ id: s.id, grade: s.grade, name: s.name, teacher: s.teacher_name }))} known={teachers.map(t => t.name)} /></section>
      <section className="card"><h2 style={{ marginBottom: 8 }}>Your teachers{teachers.length ? ` (${teachers.length})` : ''}</h2>
        {teachers.length ? <ul className="plist">{teachers.map(t => { const mine = sections.filter(s => s.teacher_id === t.id); return (
          <li key={t.id}><div className="plist-top"><span className="slist-name"><b>{t.name}</b><span className="small muted"><span className="mono">{t.username}</span> · {t.last_login_at ? `last sign-in ${when(t.last_login_at)}` : 'never signed in'}</span></span>
            <span className="chips">{mine.length ? mine.map(s => <span key={s.id} className="tag">{classLabel(s).replace('Class ', '')}</span>) : <span className="badge warn">no classes yet</span>}</span>
            <NewPassword action={resetTeacherAction} field="teacherId" id={t.id} name={t.name} /></div>
            <Fold title="Change classes, or remove">
              {sections.length > 0 && <ActionForm action={setTeacherClassesAction} submit="Save classes" buttonClass="btn small primary"><input type="hidden" name="teacherId" value={t.id} />
                <fieldset className="picks"><legend>Classes of {t.name}</legend><div className="chips">{sections.map(s => <label key={s.id} className="chip"><input type="checkbox" name="sectionIds" value={s.id} defaultChecked={s.teacher_id === t.id} /><b>{classLabel(s).replace('Class ', '')}</b>{s.teacher_name && s.teacher_id !== t.id && <small>{s.teacher_name.split(' ')[0]} now</small>}</label>)}</div></fieldset></ActionForm>}
              <ActionForm action={removeTeacherAction} submit={`Remove ${t.name}`} buttonClass="btn small quiet"><input type="hidden" name="teacherId" value={t.id} /><label className="row small"><input type="checkbox" required /> {t.name} has left. Take away the login and keep all results.</label></ActionForm>
            </Fold></li>); })}</ul> : <Empty>No teachers yet. Add the first one above.</Empty>}</section>
      <Fold title="Or let teachers sign up themselves"><p className="small muted">Send them this code. They sign up as a teacher at <b>/signup</b> and pick their classes. Only share it with teachers.</p>
        <div className="code-line"><code>{codes?.teacher_code ?? '—'}</code><ActionForm action={newCodesAction} submit="Make a new code" className="row" buttonClass="btn small quiet"><input type="hidden" name="kind" value="teacher" /></ActionForm></div></Fold>
    </div>
  );
}
