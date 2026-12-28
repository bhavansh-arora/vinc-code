import Link from 'next/link';
import { notFound } from 'next/navigation';
import ActionForm from '@/components/ActionForm';
import Mark from '@/components/brand/Mark';
import NewPassword from '@/components/people/Row';
import { Bar, Empty, Fold, ScoreBadge, Stat, pct, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { brandOfSchool } from '@/lib/brand-db';
import { getSchool, schoolAdmins, schoolStats, teachersOfSchool } from '@/lib/data';
import { activeStudents, schoolSections } from '@/lib/dash';
import { classLabel } from '@/lib/types';
import { resetSchoolAdminAction, toggleSchoolAction } from '../../actions';

export default async function AdminSchool({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin');
  const school = getSchool(Number((await params).id));
  if (!school) notFound();
  const st = schoolStats(school.id), sections = schoolSections(school.id), teachers = teachersOfSchool(school.id), admins = schoolAdmins(school.id);
  return (
    <div className="stack">
      <div><Link href="/admin" className="small">← All schools</Link>
        <div className="page-head" style={{ marginTop: 8 }}><div className="row" style={{ gap: 16 }}><Mark brand={brandOfSchool(school.id)} size="big" /><div><h1>{school.name}</h1><p className="muted">{[school.city, `code ${school.code}`].filter(Boolean).join(' · ')} {!school.active && <span className="badge bad">switched off</span>}</p></div></div><Link className="btn" href={`/admin/schools/${school.id}/brand`}>🖌️ Logo and colours</Link></div></div>
      <div className="stats"><Stat label="Teachers" value={st.teachers} /><Stat label="Students" value={st.students} /><Stat label="Active this week" value={activeStudents(school.id)} hint="students who signed in" /><Stat label="Average score" value={pct(st.avgScore)} /></div>
      <section className="card"><h2 style={{ marginBottom: 8 }}>Classes</h2>
        {sections.length ? <div className="table-wrap"><table className="data">
          <thead><tr><th>Class</th><th>Teacher</th><th className="num">Students</th><th style={{ minWidth: 150 }}>Lessons done</th><th className="num">Score</th><th /></tr></thead>
          <tbody>{sections.map(x => <tr key={x.id}><td><b>{classLabel(x)}</b></td><td>{x.teacher_name ?? <span className="badge warn">no teacher</span>}</td><td className="num">{x.students}</td><td><Bar value={x.lessonPct} /></td><td className="num"><ScoreBadge value={x.avg_score} /></td><td className="num"><Link className="btn small" href={`/classes/${x.id}`}>Open</Link></td></tr>)}</tbody>
        </table></div> : <Empty>This school has not made any classes yet.</Empty>}</section>
      <section className="card"><h2 style={{ marginBottom: 8 }}>Who runs it</h2>
        <div className="table-wrap"><table className="data"><thead><tr><th>Name</th><th>Username</th><th>Last sign-in</th><th /></tr></thead>
          <tbody>{admins.map(a => <tr key={a.id}><td><b>{a.name}</b></td><td className="mono small">{a.username}</td><td className="small">{when(a.last_login_at)}</td><td className="num"><NewPassword action={resetSchoolAdminAction} field="userId" id={a.id} name={a.name} /></td></tr>)}</tbody></table></div>
        <p className="small muted" style={{ marginTop: 10 }}>{teachers.length ? `Teachers: ${teachers.map(t => t.name).join(', ')}.` : 'No teachers yet.'}</p></section>
      <Fold title={school.active ? 'Switch this school off' : 'Switch this school on'} open={!school.active}><p className="small muted">{school.active ? 'Nobody from this school can sign in while it is off. All data is kept, and you can switch it on again.' : 'Teachers and students can sign in again.'}</p><ActionForm action={toggleSchoolAction} submit={school.active ? 'Switch off' : 'Switch on'} buttonClass="btn"><input type="hidden" name="schoolId" value={school.id} /></ActionForm></Fold>
    </div>
  );
}
