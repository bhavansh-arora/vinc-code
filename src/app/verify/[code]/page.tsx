import Link from 'next/link';
import type { Metadata } from 'next';
import VincArt from '@/components/VincArt';
import { when } from '@/components/ui';
import { COURSE, certificateByCode } from '@/lib/certificates';

export const metadata: Metadata = { title: 'Check a certificate', robots: { index: false } };

/** Public: anyone holding a certificate ID can check it is real. Shows only a first name and initial. */
export default async function VerifyPage({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code).toUpperCase().slice(0, 20);
  const c = certificateByCode(code);
  const parts = c?.student.name.split(' ') ?? [];
  const shortName = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
  return (
    <main className="container verify">
      <Link href="/" className="brand"><VincArt label="" /> VINC Code</Link>
      <section className={'card verify-card ' + (c ? 'ok' : 'bad')}>
        <div className="eyebrow">Certificate check · <span className="mono">{code}</span></div>
        {c ? <>
          <h1>✓ This certificate is real</h1>
          <p className="muted">VINC Code awarded it to <b>{shortName}</b>, Class {c.grade}{c.student.school ? `, ${c.student.school}` : ''}, on {when(c.issuedAt)}.</p>
          <dl className="verify-facts">
            <div><dt>Course</dt><dd>Class {c.grade}: {COURSE[c.grade].title} ({COURSE[c.grade].track})</dd></div>
            <div><dt>Result</dt><dd>{c.tier} · {c.score}% in the End of Class assessment · ★ {c.stars} of {c.maxStars} lesson stars</dd></div>
          </dl>
        </> : <>
          <h1>We could not find this certificate</h1>
          <p className="muted">Check the ID printed at the bottom of the certificate (it looks like <span className="mono">VC5-1A2B3C4D</span>) and try again.</p>
        </>}
      </section>
    </main>
  );
}
