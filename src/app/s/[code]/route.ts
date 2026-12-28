import { NextResponse } from 'next/server';
import { SCHOOL_COOKIE, brandByCode, cookieOptions } from '@/lib/brand-db';

/** A school's own address, like /s/dps: remembers the school on this computer and opens its sign-in page. /s/- forgets it. */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const b = brandByCode(decodeURIComponent((await params).code)), res = new NextResponse(null, { status: 303, headers: { Location: '/login', 'Cache-Control': 'no-store' } });
  if (b) res.cookies.set(SCHOOL_COOKIE, b.code, cookieOptions); else res.cookies.delete(SCHOOL_COOKIE);
  return res;
}
