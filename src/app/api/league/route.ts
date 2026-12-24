import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { gradeOf } from '@/lib/cbse';
import { answerLeague, tryLeague, type Sent } from '@/lib/league/league';
import { weekOf } from '@/lib/league/rules';

/** One answer in this week's challenge. */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u || u.role !== 'student') return NextResponse.json({ error: 'Log in as a student to play.' }, { status: 401 });
  const text = await req.text(); if (text.length > 6000) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  let b: { week?: string; i?: number; answer?: unknown; code?: string; lang?: string; marks?: unknown };
  try { b = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  if (b?.week !== weekOf()) return NextResponse.json({ error: 'A new week has started. Reload the page.' }, { status: 409 });
  const s: Sent = { i: Number(b.i), answer: b.answer, code: typeof b.code === 'string' ? b.code : '', lang: b.lang === 'script' ? 'script' : 'blocks' }, g = gradeOf(u);
  const r = Number.isInteger(s.i) ? (isReadOnly(u) ? tryLeague(g, b.marks, s) : answerLeague(u.id, g, s)) : null;
  return r ? NextResponse.json(r) : NextResponse.json({ error: 'Unknown question.' }, { status: 404 });
}
