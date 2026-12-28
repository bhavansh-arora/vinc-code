import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Shell from '@/components/Shell';
import Certificate from '@/components/Certificate';
import PrintButton from '@/components/PrintButton';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { canViewCertificate, certificateByCode } from '@/lib/certificates';
import { appUrl } from '@/lib/onboarding';
import { brandOfSchool } from '@/lib/brand-db';
import { ROLE_HOME } from '@/lib/types';

export const metadata: Metadata = { title: 'Certificate' };

export default async function CertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.mustChangePassword) redirect('/account?first=1');
  const c = certificateByCode((await params).code);
  if (!c || !canViewCertificate(user, c)) notFound();
  const host = (await appUrl()).replace(/^https?:\/\//, '');
  const back = user.role === 'school' || user.role === 'teacher' ? '/certificates' : ROLE_HOME[user.role];
  return (
    <Shell user={user}>
      <div className="stack">
        <div className="spread no-print">
          <div><Link href={back} className="small">← Back</Link><div className="eyebrow" style={{ marginTop: 8 }}>Class {c.grade} certificate · {c.tier}</div><h1>{c.student.name}</h1></div>
          <div className="row"><Link className="btn" href={`/verify/${c.code}`}>Public check page</Link><PrintButton /></div>
        </div>
        <div className="cert-wrap"><Certificate c={c} host={host} brand={c.student.schoolId ? brandOfSchool(c.student.schoolId) : null} /></div>
        <p className="small muted no-print">Tip: in the print window choose <b>Landscape</b> and turn on <b>Background graphics</b> for the colours.</p>
      </div>
    </Shell>
  );
}
