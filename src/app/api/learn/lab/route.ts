import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { gradeOf } from '@/lib/cbse';
import { LAB_IDS } from '@/data/ai';

/** Marks an AI lab as done. Only that it was finished is saved, never what was typed or drawn in it. */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Log in first.' }, { status: 401 });
  let id = '';
  try { id = String((await req.json()).id ?? ''); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  if (!LAB_IDS.has(id)) return NextResponse.json({ error: 'Unknown lab.' }, { status: 404 });
  if (u.role !== 'student' || isReadOnly(u)) return NextResponse.json({ ok: true, saved: false });
  if (Number(id.split('-')[1]) > gradeOf(u)) return NextResponse.json({ error: 'This one is for an older class.' }, { status: 403 });
  const t = now();
  q.run(`INSERT INTO learn_results (student_id, item_id, tries, stars, solved_at, updated_at) VALUES (?, ?, 1, 3, ?, ?) ON CONFLICT(student_id, item_id) DO NOTHING`, u.id, id, t, t);
  return NextResponse.json({ ok: true, saved: true });
}
