import Link from 'next/link';
import type { Metadata } from 'next';
import { Bar, Empty, ScoreBadge, Stat, Todo, pct } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { brandOfSchool } from '@/lib/brand-db';
import { certificatesOf } from '@/lib/certificates';
import { getSchool, schoolStats, teachersOfSchool } from '@/lib/data';
import { activeStudents, schoolSections } from '@/lib/dash';
import { classLabel } from '@/lib/types';

export const metadata: Metadata = { title: 'School' };

export default async function SchoolHome({ searchParams }: { searchParams: Promise<{ pw?: string }> }) {
  const user = await requireRole('school'), { pw } = await searchParams, school = getSchool(user.schoolId!)!, brand = brandOfSchool(school.id)!;
  const certs = certificatesOf({ schoolId: school.id }), st = schoolStats(school.id), sections = schoolSections(school.id), teachers = teachersOfSchool(school.id);
  const steps = [
    { done: sections.length > 0, title: 'Make your classes', text: 'Say how many sections each class has.', href: '/school/classes', act: 'Make classes' },
    { done: teachers.length > 0, title: 'Give your teachers a login', text: 'Paste their names with their classes: one click makes all logins.', href: '/school/teachers', act: 'Add teachers' },
    { done: st.students > 0, title: 'Add the students', text: 'You can paste the whole list, or each teacher adds their own class.', href: '/school/classes#students', act: 'Add students' },
    { done: !!(brand.color || brand.logo), title: 'Add your logo and colours', text: 'Everyone then sees your school, not ours.', href: '/school/brand', act: 'Choose' }
  ], left = steps.filter(s => !s.done), next = left[0];
  const alone = sections.filter(s => !s.teacher_id), empty = sections.filter(s => !s.students), quiet = teachers.filter(t => !t.last_login_at);
  return (
    <div className="stack">
      {pw && <div className="alert ok">Your password has been changed.</div>}
      <div className="page-head"><div><h1>Hello, {user.name.split(' ')[0]}!</h1><p className="muted">{school.name}{school.city ? `, ${school.city}` : ''}</p></div><div className="row"><Link className="btn" href="/school/teachers">+ Teachers</Link><Link className="btn" href="/school/classes#students">+ Students</Link></div></div>
      {left.length > 0 && <section className="card" aria-label="Get your school ready"><div className="card-head"><h2>Get your school ready</h2><span className="small muted">{steps.length - left.length} of {steps.length} done</span></div>
        <ol className="steps4">{steps.map((s, i) => <li key={s.title} className={s.done ? 'done' : s === next ? 'next' : ''}><span aria-hidden="true">{s.done ? '✓' : i + 1}</span><div><b>{s.title}</b>{!s.done && <span className="small muted">{s.text}</span>}</div>{s.done ? <span className="sr-only">done</span> : <Link className={'btn small' + (s === next ? ' primary' : '')} href={s.href}>{s.act}</Link>}</li>)}</ol></section>}
      {st.students > 0 && <Todo title="Needs you now" done="Everything is running. Nothing needs you today." items={[
        alone.length > 0 && { icon: '👩‍🏫', title: `${alone.map(classLabel).slice(0, 3).join(', ')}${alone.length > 3 ? ` and ${alone.length - 3} more` : ''}: no teacher yet`, href: '/school/classes', act: 'Choose a teacher' },
        empty.length > 0 && { icon: '🎒', title: `${empty.map(classLabel).slice(0, 3).join(', ')}${empty.length > 3 ? ` and ${empty.length - 3} more` : ''}: no students yet`, href: '/school/classes#students', act: 'Add students' },
        quiet.length > 0 && { icon: '👋', title: `${quiet.length} teacher${quiet.length === 1 ? ' has' : 's have'} never signed in`, text: quiet.slice(0, 4).map(t => t.name).join(', '), href: '/school/teachers', act: 'See who', quiet: true },
        certs.close.length > 0 && { icon: '🏅', title: `${certs.close.length} student${certs.close.length === 1 ? ' is' : 's are'} close to a certificate`, href: '/certificates', act: 'See', quiet: true }
      ]} />}
      <div className="stats"><Stat label="Students" value={st.students} /><Stat label="Active this week" value={activeStudents(school.id)} hint="students who signed in" /><Stat label="Average score" value={pct(st.avgScore)} hint="all assessments" /><Stat label="Certificates" value={certs.earned.length} /></div>
      <section className="card"><div className="card-head"><h2>How each class is doing</h2><Link className="small" href="/school/classes">All about classes</Link></div>
        {sections.length ? <div className="table-wrap"><table className="data">
          <thead><tr><th>Class</th><th>Teacher</th><th className="num">Students</th><th style={{ minWidth: 150 }}>Lessons done</th><th className="num">Score</th><th /></tr></thead>
          <tbody>{sections.map(x => <tr key={x.id}><td><b>{classLabel(x)}</b></td><td>{x.teacher_name ?? <span className="badge warn">no teacher</span>}</td><td className="num">{x.students}</td><td><Bar value={x.lessonPct} /></td><td className="num"><ScoreBadge value={x.avg_score} /></td><td className="num"><Link className="btn small" href={`/classes/${x.id}`}>Open</Link></td></tr>)}</tbody>
        </table></div> : <Empty>Your classes show here as soon as you have made them.</Empty>}</section>
    </div>
  );
}
