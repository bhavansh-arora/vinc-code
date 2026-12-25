import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { LAB_PARTS, missionKey } from '@/data/ailab';

/** Marks a mission of the AI Lab as done, with the number of wrong answers before the right one (`wrong`, 0 to 3). Photos, drawings, sounds and group names never leave the student's computer. */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Log in first.' }, { status: 401 });
  let id = '', wrong = 0;
  try { const b = await req.json(); id = String(b.id ?? ''); wrong = Math.max(0, Math.min(3, Math.floor(Number(b.wrong)) || 0)); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  if (!LAB_PARTS.some(p => p.id === id)) return NextResponse.json({ error: 'Unknown mission.' }, { status: 404 });
  if (u.role !== 'student' || isReadOnly(u)) return NextResponse.json({ ok: true, saved: false });
  const t = now();
  q.run('INSERT INTO learn_results (student_id, item_id, tries, stars, solved_at, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(student_id, item_id) DO NOTHING', u.id, missionKey(id), wrong + 1, Math.max(1, 3 - wrong), t, t);
  return NextResponse.json({ ok: true, saved: true });
}
