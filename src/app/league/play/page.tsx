import '@/app/steps.css';
import '@/app/cbse.css';
import '@/app/league.css';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import TimeBeat from '@/components/learn/TimeBeat';
import LeaguePlayer from '@/components/league/LeaguePlayer';
import { isReadOnly, requireRole } from '@/lib/auth';
import { gameUser } from '@/lib/brand-db';
import { getSection } from '@/lib/data';
import { challenge, publicBoard, publicQ } from '@/lib/league/challenge';
import { myWeek, teamOf } from '@/lib/league/league';
import { themeOf, weekOf } from '@/lib/league/rules';

export const metadata: Metadata = { title: 'This week’s challenge' };
export default async function LeaguePlay() {
  const user = await requireRole('student'), sec = user.sectionId ? getSection(user.sectionId) : null; if (!sec) redirect('/league');
  const demo = isReadOnly(user), week = weekOf(), mine = myWeek(user.id, sec.grade, week), c = challenge(week, mine.grade), t = teamOf(sec.id);
  return <>{!demo && <TimeBeat strand="ct" />}<LeaguePlayer user={gameUser(user)} week={week} theme={themeOf(week)} questions={c.questions.map(publicQ)} boards={c.boards.map(publicBoard)} marks={mine.marks} grade={mine.grade} team={t && { name: t.name, icon: t.icon }} demo={demo} /></>;
}
