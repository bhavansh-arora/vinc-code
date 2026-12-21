import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { refreshDemoSchool } from '@/lib/db';
import { DEMO_COOKIE, demoProfile, safeNext } from '@/lib/demo';

/** Sales demo: switch which demo profile the shared login is looking at, then open its page. */
export async function GET(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const user = await getCurrentUser();
  const go = (to: string) => new NextResponse(null, { status: 303, headers: { Location: to, 'Cache-Control': 'no-store' } });
  if (!user?.demo) return go('/login');
  refreshDemoSchool();
  const { key } = await params;
  const profile = demoProfile(key);
  const res = go(profile ? safeNext(new URL(req.url).searchParams.get('next')) ?? profile.home : '/demo');
  if (profile) {
    res.cookies.set(DEMO_COOKIE, profile.key, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 7 * 86400 });
  } else res.cookies.delete(DEMO_COOKIE);
  return res;
}
