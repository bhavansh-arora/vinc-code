import Link from 'next/link';
import type { Metadata } from 'next';
import Shell from '@/components/Shell';
import { Bar, Empty, Stat, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { sectionsOfTeacher } from '@/lib/data';
import { CERT_GRADES, COURSE, PASS_PCT, certificatesOf } from '@/lib/certificates';

export const metadata: Metadata = { title: 'Certificates' };

export default async function CertificatesPage() {
  const user = await requireRole('school', 'teacher');
  const scope = user.role === 'school' ? { schoolId: user.schoolId! } : { sectionIds: sectionsOfTeacher(user.id).map(s => s.id) };
  const { earned, close, students } = certificatesOf(scope);
  const byGrade = CERT_GRADES.map(g => ({ g, n: earned.filter(c => c.grade === g).length })).filter(x => x.n > 0);
  const tiers = (t: string) => earned.filter(c => c.tier === t).length;
  return (
    <Shell user={user}>
      <div className="stack">
        <div><div className="eyebrow">{user.role === 'school' ? 'Whole school' : 'My sections'}</div><h1>Certificates</h1>
          <p className="muted">A student earns the certificate for their class when they finish <b>every lesson</b> of the class and score <b>{PASS_PCT}% or more</b> in the <b>End of Class</b> assessment. It appears here by itself, ready to print, with an ID anyone can check online.</p></div>
        <div className="stats">
          <Stat label="Certificates awarded" value={earned.length} hint={`${students} students`} />
          <Stat label="Distinction" value={tiers('Distinction')} hint="85%+ and most stars" />
          <Stat label="Merit" value={tiers('Merit')} hint="70% or more" />
          <Stat label="Nearly there" value={close.length} hint="close to their class certificate" />
        </div>
        {byGrade.length > 0 && <div className="cert-grades">{byGrade.map(x => <span key={x.g} className="badge plain">Class {x.g}: {x.n}</span>)}</div>}
        <section className="card">
          <div className="card-head"><h2>Awarded</h2><span className="small muted">Newest first</span></div>
          {earned.length ? <div className="table-wrap"><table className="data">
            <thead><tr><th>Student</th><th>Class</th><th>Course</th><th>Result</th><th className="num">Score</th><th>Awarded</th><th /></tr></thead>
            <tbody>{earned.map(c => (
              <tr key={c.code}><td><b>{c.student.name}</b><br /><span className="small muted mono">{c.code}</span></td>
                <td>{c.grade}{c.student.section ? ` · ${c.student.section}` : ''}</td>
                <td className="small">{COURSE[c.grade].title}</td>
                <td><span className={'badge ' + (c.tier === 'Distinction' ? 'good' : c.tier === 'Merit' ? 'warn' : 'plain')}>{c.tier}</span></td>
                <td className="num">{c.score}%</td><td className="small">{when(c.issuedAt)}</td>
                <td className="num"><Link className="btn small" href={`/certificates/${c.code}`}>View</Link></td></tr>
            ))}</tbody>
          </table></div> : <Empty>No certificates yet. They appear as soon as a student finishes their class.</Empty>}
        </section>
        <section className="card">
          <div className="card-head"><h2>Nearly there</h2><span className="small muted">Students in reach of their class certificate</span></div>
          {close.length ? <div className="table-wrap"><table className="data">
            <thead><tr><th>Student</th><th>Class</th><th style={{ minWidth: 170 }}>Lessons</th><th>End of Class assessment</th></tr></thead>
            <tbody>{close.map(p => (
              <tr key={p.student.id + '-' + p.grade}><td><b>{p.student.name}</b></td><td>{p.grade}{p.student.section ? ` · ${p.student.section}` : ''}</td>
                <td><Bar amber value={p.lessonsDone / p.lessonsTotal * 100} label="lessons done" /><span className="small muted">{p.lessonsDone} of {p.lessonsTotal}</span></td>
                <td className="small">{p.bestScore === null ? 'Not taken yet' : p.bestScore >= PASS_PCT ? `Passed (${Math.round(p.bestScore)}%)` : `${Math.round(p.bestScore)}%: needs ${PASS_PCT}% (retake)`}</td></tr>
            ))}</tbody>
          </table></div> : <Empty>Nobody is close yet.</Empty>}
        </section>
      </div>
    </Shell>
  );
}
