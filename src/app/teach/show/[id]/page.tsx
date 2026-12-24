import '@/app/steps.css';
import '@/app/teach.css';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Projector, { type ShowData } from '@/components/teach/Projector';
import { requireRole } from '@/lib/auth';
import { lessonById } from '@/data/lessons';
import { PARTS, planFor } from '@/lib/teach';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { const l = lessonById((await params).id); return { title: l ? `${l.title} · Projector` : 'Projector' }; }

/** Full screen, without the menu. Staff only, because the answers are in the page. */
export default async function ShowPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'school', 'teacher');
  const p = planFor((await params).id); if (!p) notFound();
  const { lesson: l, notes: n, activity: a } = p, c = l.check, lang = c.kind === 'blocks' ? 'blocks' : 'python';
  const d: ShowData = {
    id: l.id, grade: l.grade, n: l.n, title: l.title, intro: l.intro, can: n.can, words: n.words,
    warm: { title: a.title, icon: a.icon, minutes: a.minutes, need: a.need, steps: a.steps, twist: n.twist, ask: a.ask },
    explain: l.explain, example: l.example ?? null, lang, predict: p.predict,
    step: { lang, say: l.task, maps: 'maps' in c ? c.maps : [], ...(c.kind === 'blocks' ? { require: c.require } : { check: c }) },
    starter: l.starter, solution: l.solution, palette: l.palette, needsPython: lang === 'python',
    task: l.task, hints: l.hints, early: [...(lang === 'blocks' ? [`Three stars need ${p.par} blocks or fewer.`] : []), 'Play the 💎 steps of this level: Predict, Build and Change.', 'Help a friend: ask questions, hands off the keyboard.'],
    talk: n.talk, ask: a.ask, exit: n.exit, minutes: { warm: PARTS[0].minutes, code: PARTS[2].minutes }
  };
  return <Projector d={d} />;
}
