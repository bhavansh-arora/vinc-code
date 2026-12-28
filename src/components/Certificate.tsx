import VincArt from './VincArt';
import Mark from './brand/Mark';
import { surface, hex, type Brand } from '@/lib/brand';
import { COURSE, skillsOf, type Certificate as Cert } from '@/lib/certificates';

const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/** A printable class certificate (A4 landscape). */
export default function Certificate({ c, host, brand }: { c: Cert; host: string; brand?: Brand | null }) {
  const col = hex(brand?.color), acc = hex(brand?.accent), two = col ? [surface(col).bg, acc ?? col] : null;
  const course = COURSE[c.grade];
  return (
    <article className="cert" aria-label={`Certificate for ${c.student.name}`}>
      <div className="cert-stripe" aria-hidden="true">{[0, 1, 2, 3].map(i => <span key={i} style={two ? { background: two[i % 2] } : undefined} />)}</div>
      <div className="cert-body">
        <header className="cert-head">
          {brand ? <div className="cert-brand"><Mark brand={brand} /><div><b>{brand.name}</b><span>with VINC Code</span></div></div> : <div className="cert-brand"><VincArt label="" className="cert-vinc" /><div><b>VINC Code</b><span>by VINC Lab</span></div></div>}
          <span className={'cert-tier t-' + c.tier.toLowerCase()}>{c.tier}</span>
        </header>
        <div className="cert-main">
        <p className="cert-kicker">Certificate of {c.tier}</p>
        <p className="cert-lead">This certifies that</p>
        <h1 className="cert-name">{c.student.name}</h1>
        <p className="cert-text">
          of Class {c.grade}{c.student.section ? `, Section ${c.student.section}` : ''}{c.student.school ? `, ${c.student.school}` : ''},
          has completed the <b>VINC Code Class {c.grade} course</b>, <i>{course.title}</i>, in the {course.track},
          finishing all {c.lessons} lessons and passing the End of Class {c.grade} assessment.
        </p>
        <ul className="cert-skills" aria-label="Skills">{skillsOf(c.grade).map(s => <li key={s}>{s}</li>)}</ul>
        <div className="cert-facts">
          <div><span>Assessment score</span><b>{c.score}%</b></div>
          <div><span>Lesson stars</span><b>★ {c.stars} / {c.maxStars}</b></div>
          <div><span>Awarded on</span><b>{longDate(c.issuedAt)}</b></div>
        </div>
        </div>
        <div className="cert-end">
        <footer className="cert-foot">
          <div className="cert-sign"><span className="cert-line" /><span>Class teacher</span></div>
          <div className="cert-seal" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="36" /><text x="50" y="47" textAnchor="middle">VINC</text><text x="50" y="62" textAnchor="middle">CODE</text></svg></div>
          <div className="cert-sign"><span className="cert-line" /><span>VINC Lab, Bengaluru</span></div>
        </footer>
        <p className="cert-id">Certificate ID <b className="mono">{c.code}</b> · check it at <span className="mono">{host}/verify/{c.code}</span></p>
        </div>
      </div>
    </article>
  );
}
