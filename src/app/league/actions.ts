'use server';
import { revalidatePath } from 'next/cache';
import { demoBlock, requireRole } from '@/lib/auth';
import { now, q } from '@/lib/db';
import { intParam, type ActionState } from '@/lib/accounts';
import { TEAM_FIRST, TEAM_LAST, teamName } from '@/lib/league/rules';

/** A teacher picks the team's name from two lists, so every name is fit for a table that other schools can see. */
export async function nameTeamAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('teacher'), id = intParam(form.get('sectionId')), first = Number(form.get('first')), last = Number(form.get('last'));
  if (!q.get('SELECT 1 FROM sections WHERE id = ? AND teacher_id = ?', id, user.id)) return { error: 'This is not one of your classes.' };
  if (!Number.isInteger(first) || !Number.isInteger(last) || !TEAM_FIRST[first] || !TEAM_LAST[last]) return { error: 'Choose a name from the lists.' };
  q.run('INSERT INTO league_teams (section_id, first, last, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(section_id) DO UPDATE SET first = excluded.first, last = excluded.last, updated_at = excluded.updated_at', id, first, last, now());
  revalidatePath('/league'); return { ok: `Your team is now called ${teamName(first, last).name}.` };
}
/** The school decides whether its classes appear in the table with other schools. */
export async function joinLeagueAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('school'), join = form.get('join') === '1';
  if (join) q.run('INSERT INTO league_schools (school_id, joined_at) VALUES (?, ?) ON CONFLICT(school_id) DO NOTHING', user.schoolId!, now()); else q.run('DELETE FROM league_schools WHERE school_id = ?', user.schoolId!);
  revalidatePath('/league'); return { ok: join ? 'Your school now plays against other schools.' : 'Your school has left the table with other schools. Classes still play inside your school.' };
}
