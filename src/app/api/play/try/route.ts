import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { playLevel } from '@/data/play';
import { noteTry } from '@/lib/stuck';

/** A run that did not solve the level. Only the teacher's "who needs help" page uses it. */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u || u.role !== 'student') return NextResponse.json({ error: 'Log in as a student.' }, { status: 401 });
  const text = await req.text();
  if (text.length > 12000) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  let b: { id?: unknown; code?: unknown; message?: unknown };
  try { b = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  const id = String(b?.id ?? '');
  if (!playLevel(id)) return NextResponse.json({ error: 'Unknown level.' }, { status: 404 });
  if (!isReadOnly(u)) noteTry(u.id, id, String(b.code ?? ''), String(b.message ?? ''));
  return NextResponse.json({ ok: true });
}
