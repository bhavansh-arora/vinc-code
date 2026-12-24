import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { gradeOf, staffRole } from '@/lib/cbse';
import { isRight, puzzleById, rightAnswerText } from '@/data/ct';
import { quizById } from '@/data/ai';

const MAX_TRIES = 3;
/**
 * Checks one puzzle or quiz answer. The browser never holds the answer: it gets the hint after a wrong try,
 * and the explanation once the puzzle is solved or after three wrong tries.
 * Stars: 3 at the first try, 2 at the second, 1 later.
 */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u || !(u.role === 'student' || u.role === 'sales' || staffRole(u))) return NextResponse.json({ error: 'Log in to play.' }, { status: 401 });
  const text = await req.text();
  if (text.length > 8000) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  let body: { id?: string; given?: unknown; tries?: number };
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  const id = String(body.id ?? ''), p = puzzleById(id) ?? quizById(id);
  if (!p) return NextResponse.json({ error: 'Unknown puzzle.' }, { status: 404 });
  if (u.role === 'student' && p.grade > gradeOf(u)) return NextResponse.json({ error: 'This one is for an older class.' }, { status: 403 });

  const right = isRight(p, body.given);
  const save = u.role === 'student' && !isReadOnly(u);
  const row = save ? q.get<{ tries: number; stars: number; solved_at: string | null }>('SELECT tries, stars, solved_at FROM learn_results WHERE student_id = ? AND item_id = ?', u.id, id) : undefined;
  const before = save ? row?.tries ?? 0 : Math.max(0, Math.min(50, Math.floor(Number(body.tries) || 0)));
  const solvedBefore = !!row?.solved_at;
  const tries = solvedBefore ? before : before + 1;
  const stars = right ? (solvedBefore ? row!.stars : tries === 1 ? 3 : tries === 2 ? 2 : 1) : 0;
  if (save && !solvedBefore) {
    const t = now();
    q.run(`INSERT INTO learn_results (student_id, item_id, tries, stars, solved_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(student_id, item_id) DO UPDATE SET tries = excluded.tries, stars = MAX(learn_results.stars, excluded.stars),
           solved_at = COALESCE(learn_results.solved_at, excluded.solved_at), updated_at = excluded.updated_at`, u.id, id, tries, stars, right ? t : null, t);
  }
  const shown = right || (!solvedBefore && tries >= MAX_TRIES);
  return NextResponse.json({ right, stars, tries, shown, ...(shown ? { explain: p.explain, answer: rightAnswerText(p) } : { hint: p.hint }) });
}
