import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { answerPractice } from '@/lib/practice';
import { practiceQuestion } from '@/lib/steps';

/** One answer in today's practice. */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u || u.role !== 'student') return NextResponse.json({ error: 'Log in as a student to practise.' }, { status: 401 });
  const text = await req.text();
  if (text.length > 2000) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  let b: { index?: number; id?: string; answer?: unknown };
  try { b = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  const r = answerPractice(u.id, Number(b.index), String(b.id ?? ''), b.answer, !isReadOnly(u));
  if (!r) return NextResponse.json({ error: 'This question is not in your practice for today. Reload the page.' }, { status: 409 });
  const last = r.items.at(-1);
  return NextResponse.json({ ...r, items: r.items.map(i => ({ a: i.a, c: i.c, again: !!i.again })), ...(last?.again && last.a === null ? { extra: practiceQuestion(last.k)?.pub } : {}) });
}
