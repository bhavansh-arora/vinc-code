import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { STRANDS, today, type Strand } from '@/lib/cbse-rules';

const BEAT = 30, DAY_CAP = 3 * 3600;
/**
 * Active learning time. The page calls this every 30 seconds while the student is really working.
 * The server gives at most the time that has passed since the last call (in any tab), so it cannot be run up,
 * and keeps only a total for each day.
 */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u || u.role !== 'student' || isReadOnly(u)) return NextResponse.json({ ok: false });
  let strand: Strand;
  try { strand = (await req.json()).strand; } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  if (!STRANDS.includes(strand)) return NextResponse.json({ error: 'Bad data.' }, { status: 400 });
  const day = today();
  const s = q.get<{ last: string | null; total: number | null }>('SELECT MAX(updated_at) AS last, SUM(CASE WHEN day = ? THEN seconds END) AS total FROM learning_time WHERE student_id = ?', day, u.id)!;
  const gap = s.last ? Math.floor((Date.now() - Date.parse(s.last)) / 1000) : BEAT;
  const add = Math.max(0, Math.min(BEAT, gap, DAY_CAP - (s.total ?? 0)));
  if (add) q.run(`INSERT INTO learning_time (student_id, day, strand, seconds, updated_at) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(student_id, day, strand) DO UPDATE SET seconds = seconds + excluded.seconds, updated_at = excluded.updated_at`, u.id, day, strand, add, now());
  return NextResponse.json({ ok: true, add });
}
