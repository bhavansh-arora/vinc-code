import type { Metadata } from 'next';
import BrandForm from '@/components/brand/BrandForm';
import { requireRole } from '@/lib/auth';
import { brandOfSchool } from '@/lib/brand-db';
import { getSchool } from '@/lib/data';
import { appUrl } from '@/lib/onboarding';

export const metadata: Metadata = { title: 'Our brand' };

export default async function SchoolBrand() {
  const user = await requireRole('school'), s = getSchool(user.schoolId!)!;
  return <div className="stack"><div><h1>Our brand</h1><p className="muted">Your logo and colours on every page: for teachers, students and parents, in the games, on login cards and on certificates.</p></div>
    {user.readOnly && <div className="alert info">Try it: choose a logo and colours and watch the preview. In the demo nothing is saved.</div>}
    <BrandForm brand={brandOfSchool(s.id)!} school={s.name} host={(await appUrl()).replace(/^https?:\/\//, '')} /></div>;
}
