import 'server-only';
import { redirect } from 'next/navigation';
import { requireRole } from './auth';
import { gradeOf, resultsOf, staffRole, type Result } from './cbse';
import type { User } from './types';

/** Who may open the Think Lab: students (their own class and below), staff and the sales demo (any class). */
export async function learner(grade?: number): Promise<{ user: User; staff: boolean; grade: number; save: boolean; results: Map<string, Result> }> {
  const user = await requireRole('student', 'teacher', 'school', 'admin', 'sales');
  const staff = staffRole(user) || user.role === 'sales', own = staff ? 8 : gradeOf(user);
  if (grade !== undefined && grade > own) redirect('/learn');
  return { user, staff, grade: grade ?? own, save: user.role === 'student' && !user.readOnly, results: user.role === 'student' ? resultsOf(user.id) : new Map() };
}
export const doneMap = (ids: string[], r: Map<string, Result>) => Object.fromEntries(ids.filter(i => r.has(i)).map(i => { const x = r.get(i)!; return [i, { stars: x.stars, tries: x.tries, solved: !!x.solved_at }]; }));
