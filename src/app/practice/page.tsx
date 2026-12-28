import type { Metadata } from 'next';
import '@/app/steps.css';
import { isReadOnly, requireRole } from '@/lib/auth';
import { gameUser } from '@/lib/brand-db';
import { practiceToday, practiceWeek, OPENS_AT } from '@/lib/practice';
import { practiceQuestion } from '@/lib/steps';
import { CONCEPTS } from '@/data/steps/concepts';
import { playLevel } from '@/data/play';
import TimeBeat from '@/components/learn/TimeBeat';
import PracticePlayer, { type PracticeItem } from '@/components/steps/PracticePlayer';

export const metadata: Metadata = { title: 'Daily practice' };

/** Five short questions a day, made from levels the student has finished. */
export default async function PracticePage() {
  const user = await requireRole('student'), demo = isReadOnly(user);
  const p = practiceToday(user.id, !demo);
  const items = p.items.flatMap((i): PracticeItem[] => {
    const q = practiceQuestion(i.k); if (!q) return [];
    const l = playLevel(q.level), c = CONCEPTS[i.c];
    return [{ q: q.pub, a: i.a, concept: c.name, icon: c.icon, tip: c.tip, again: !!i.again, level: { id: q.level, title: l ? (l.kind === 'junior' || l.kind === 'python' ? l.lesson.title : l.level.title) : q.level } }];
  });
  return <>{!demo && <TimeBeat strand="ct" />}<PracticePlayer user={gameUser(user)} items={items} finished={p.finished} ready={p.ready} toGo={p.levelsToGo} opensAt={OPENS_AT} week={practiceWeek(user.id)} demo={demo} /></>;
}
