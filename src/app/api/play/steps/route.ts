import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q } from '@/lib/db';
import { changeOf, checkStep, isRightAnswer, orderOf, predictOf, publicOrder, type Gem } from '@/lib/steps';
import { gemState, saveStep } from '@/lib/steps-db';

/** A student may open "Go deeper" only after solving the level, because it shows a full program. */
function solved(studentId: number, id: string) { return !!q.get('SELECT 1 FROM lesson_progress WHERE student_id = ? AND lesson_id = ? AND passed_at IS NOT NULL', studentId, id); }

/** The extra steps of one level: the lines to put in order, the change to make, and which gems are won. */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams, id = String(p.get('id') ?? ''), predict = predictOf(id);
  if (!predict) return NextResponse.json({ error: 'Unknown level.' }, { status: 404 });
  const u = await getCurrentUser();
  if (u?.role === 'student' && !isReadOnly(u) && !solved(u.id, id)) return NextResponse.json({ error: 'Finish the level first.' }, { status: 403 });
  const o = orderOf(id), c = changeOf(id);
  if (p.get('help')) return NextResponse.json({ scaffold: c?.scaffold ?? null });
  return NextResponse.json({
    predict: predict.pub, order: publicOrder(o),
    change: c && { lang: c.lang, say: c.say, maps: c.maps, ...(c.check ? { check: c.check } : {}), ...(c.require ? { require: c.require } : {}) },
    state: u?.role === 'student' ? gemState(u.id, id) : {}
  });
}

/** One try at a step. Guests and staff get the result too; only a student's try is saved. */
export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > 25000) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  let b: { id?: string; step?: Gem; answer?: unknown; code?: string; passed?: boolean; helped?: boolean };
  try { b = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  const id = String(b.id ?? ''), predict = predictOf(id);
  if (!predict || !b.step || !['predict', 'order', 'change'].includes(b.step)) return NextResponse.json({ error: 'Unknown step.' }, { status: 404 });
  const u = await getCurrentUser(), save = u?.role === 'student' && !isReadOnly(u);
  if (save && b.step !== 'predict' && !solved(u!.id, id)) return NextResponse.json({ error: 'Finish the level first.' }, { status: 403 });
  const right = b.step === 'predict' ? isRightAnswer(predict, b.answer) : checkStep(id, b.step, String(b.code ?? ''), b.passed === true);
  const xp = save ? saveStep(u!.id, id, b.step, right, b.helped === true) : 0;
  return NextResponse.json({ right, xp, ...(b.step === 'predict' ? { answer: predict.answer, why: predict.why } : {}) });
}
