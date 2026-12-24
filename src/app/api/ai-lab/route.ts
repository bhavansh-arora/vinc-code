import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { LAB_PARTS, missionKey } from '@/data/ailab';

/** Marks a mission of the AI Lab as done. Photos, drawings, sounds and group names never leave the student's computer. */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Log in first.' }, { status: 401 });
  let id = '';
  try { id = String((await req.json()).id ?? ''); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  if (!LAB_PARTS.some(p => p.id === id)) return NextResponse.json({ error: 'Unknown mission.' }, { status: 404 });
  if (u.role !== 'student' || isReadOnly(u)) return NextResponse.json({ ok: true, saved: false });
  const t = now();
  q.run('INSERT INTO learn_results (student_id, item_id, tries, stars, solved_at, updated_at) VALUES (?, ?, 1, 3, ?, ?) ON CONFLICT(student_id, item_id) DO NOTHING', u.id, missionKey(id), t, t);
  return NextResponse.json({ ok: true, saved: true });
}
