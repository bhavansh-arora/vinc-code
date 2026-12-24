import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { KINDS, cleanData, cleanTitle, type Kind } from '@/lib/studio';
import { MAX_ITEMS } from '@/lib/studio-db';

/** Saves a student's own work in Vinc Studio. Only the maker can save, and nothing saved here is visible to classmates. */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u || u.role !== 'student') return NextResponse.json({ error: 'Log in as a student to save your work.' }, { status: 401 });
  const text = await req.text();
  if (text.length > 60000) return NextResponse.json({ error: 'This is too big to save.' }, { status: 413 });
  let body: { id?: number | null; kind?: string; title?: string; data?: unknown };
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  if (isReadOnly(u)) return NextResponse.json({ ok: true, id: null, demo: true });
  const title = cleanTitle(body?.title), t = now();

  if (body.id) {
    const row = q.get<{ kind: Kind; title: string; data: string; status: string }>('SELECT kind, title, data, status FROM studio_items WHERE id = ? AND student_id = ?', Number(body.id), u.id);
    if (!row) return NextResponse.json({ error: 'We cannot find this one. Was it deleted?' }, { status: 404 });
    if (row.status === 'sent') return NextResponse.json({ error: 'Your teacher is looking at it now. Take it back first to change it.' }, { status: 409 });
    const json = JSON.stringify(cleanData(row.kind, body.data));
    if (json !== row.data || title !== row.title) {
      // Changing something that is already shared keeps the approved copy on show until the teacher says yes to the new one.
      q.run(`UPDATE studio_items SET title = ?, data = ?, status = CASE status WHEN 'live' THEN 'draft' ELSE status END, updated_at = ? WHERE id = ? AND status <> 'sent'`, title, json, t, Number(body.id));
    }
    return NextResponse.json({ ok: true, id: Number(body.id) });
  }
  if (!KINDS.includes(body.kind as Kind)) return NextResponse.json({ error: 'Bad data.' }, { status: 400 });
  if (q.get<{ n: number }>('SELECT COUNT(*) AS n FROM studio_items WHERE student_id = ?', u.id)!.n >= MAX_ITEMS) return NextResponse.json({ error: `You have ${MAX_ITEMS} creations. Delete an old one to make space.` }, { status: 409 });
  const id = q.run('INSERT INTO studio_items (student_id, kind, title, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)', u.id, body.kind as Kind, title, JSON.stringify(cleanData(body.kind as Kind, body.data)), t, t).id;
  return NextResponse.json({ ok: true, id });
}
