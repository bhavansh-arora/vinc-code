import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BrandForm from '@/components/brand/BrandForm';
import { requireRole } from '@/lib/auth';
import { brandOfSchool } from '@/lib/brand-db';
import { getSchool } from '@/lib/data';
import { appUrl } from '@/lib/onboarding';

export const metadata: Metadata = { title: 'Logo and colours' };

export default async function AdminBrand({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin');
  const s = getSchool(Number((await params).id)); if (!s) notFound();
  return <div className="stack"><div><Link href={`/admin/schools/${s.id}`} className="small">← {s.name}</Link><h1 style={{ marginTop: 8 }}>Logo and colours</h1><p className="muted">The school can also do this itself, under “Our brand”.</p></div><BrandForm brand={brandOfSchool(s.id)!} school={s.name} schoolId={s.id} host={(await appUrl()).replace(/^https?:\/\//, '')} /></div>;
}
