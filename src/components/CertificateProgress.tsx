import Link from 'next/link';
import { Bar, when } from './ui';
import { COURSE, PASS_PCT, type CertProgress } from '@/lib/certificates';

/** Earned certificates and the road to this class's certificate (student and parent dashboards). */
export default function CertificateProgress({ list, grade, you = true }: { list: CertProgress[]; grade: number; you?: boolean }) {
  const earned = list.filter(p => p.cert);
  const now = list.find(p => p.grade === grade && !p.cert);
  if (!earned.length && !now) return null;
  return (
    <div className="stack" style={{ gap: 12 }}>
      {earned.map(p => (
        <div key={p.grade} className="cert-mini">
          <span className="cert-mini-icon" aria-hidden="true">🏅</span>
          <div><b>Class {p.grade} certificate · {p.cert!.tier}</b><br /><span className="small muted">{COURSE[p.grade].title} · {p.cert!.score}% · awarded {when(p.cert!.issuedAt)}</span></div>
          <Link className="btn small primary" href={`/certificates/${p.cert!.code}`}>View certificate</Link>
        </div>
      ))}
      {now && (
        <div className="cert-road">
          <div className="small"><b>Class {grade} certificate</b>: {you ? 'what you need' : 'what is left'}</div>
          <div className={'cert-step' + (now.lessonsDone >= now.lessonsTotal ? ' done' : '')}>
            <span aria-hidden="true">{now.lessonsDone >= now.lessonsTotal ? '✓' : '1'}</span>
            <div style={{ flex: 1 }}>Finish all {now.lessonsTotal} lessons <span className="small muted">({now.lessonsDone} done)</span><Bar amber value={now.lessonsDone / Math.max(1, now.lessonsTotal) * 100} label="lessons done" /></div>
          </div>
          <div className={'cert-step' + (now.bestScore !== null && now.bestScore >= PASS_PCT ? ' done' : '')}>
            <span aria-hidden="true">{now.bestScore !== null && now.bestScore >= PASS_PCT ? '✓' : '2'}</span>
            <div>Score {PASS_PCT}% or more in the End of Class {grade} assessment <span className="small muted">({now.bestScore === null ? 'not taken yet' : `best so far ${Math.round(now.bestScore)}%`})</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
