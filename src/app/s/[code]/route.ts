import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { SCHOOL_COOKIE, brandByCode, cookieOptions, isDemoSchool } from '@/lib/brand-db';

/**
 * A school's own address, like /s/dps: remembers the school on this computer and opens its sign-in page. /s/- forgets it.
 * The sales demo school, and any school that VINC staff open, is only shown once and not remembered.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const b = brandByCode(decodeURIComponent((await params).code)), user = b && await getCurrentUser();
  const once = !!b && (isDemoSchool(b.code) || !!user?.demo || user?.role === 'admin' || user?.role === 'sales');
  const res = new NextResponse(null, { status: 303, headers: { Location: once ? `/login?look=${encodeURIComponent(b!.code.toLowerCase())}` : '/login', 'Cache-Control': 'no-store' } });
  const back = (await cookies()).get(SCHOOL_COOKIE)?.value === b?.code + '+';
  if (b && !once) res.cookies.set(SCHOOL_COOKIE, b.code + (back ? '+' : ''), cookieOptions); else res.cookies.delete(SCHOOL_COOKIE);
  return res;
}
