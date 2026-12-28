import 'server-only';
import { q } from './db';
import { lessonsForGrade } from '@/data/lessons';
import { lessonsDoneInSection, sectionsOfSchool, sectionsOfTeacher, type Section } from './data';

const weekAgo = () => new Date(Date.now() - 7 * 86400_000).toISOString();
/** Students who signed in during the last seven days: of a school, or of all schools. The sales demo does not count for all. */
export const activeStudents = (schoolId?: number) => schoolId
  ? q.get<{ n: number }>("SELECT COUNT(*) AS n FROM users WHERE school_id = ? AND role = 'student' AND active = 1 AND last_login_at > ?", schoolId, weekAgo())!.n
  : q.get<{ n: number }>("SELECT COUNT(*) AS n FROM users u JOIN schools s ON s.id = u.school_id WHERE s.demo = 0 AND u.role = 'student' AND u.active = 1 AND u.last_login_at > ?", weekAgo())!.n;

/** Sections with the share of their class's lessons that is done. */
export interface SectionView extends Section { lessonPct: number | null }
const view = (s: Section): SectionView => { const all = lessonsForGrade(s.grade).length * s.students; return { ...s, lessonPct: all ? [...lessonsDoneInSection(s.id, s.grade).values()].reduce((t, n) => t + n, 0) / all * 100 : null }; };
export const schoolSections = (schoolId: number) => sectionsOfSchool(schoolId).map(view);
export const teacherSections = (teacherId: number) => sectionsOfTeacher(teacherId).map(view);

/** Projects that students handed in and nobody has marked. */
export const toMark = (sectionId: number) => q.get<{ n: number }>('SELECT COUNT(*) AS n FROM project_work w JOIN users u ON u.id = w.student_id WHERE u.section_id = ? AND w.submitted_at IS NOT NULL AND w.marked_at IS NULL', sectionId)!.n;

/** Totals for the VINC admin, without the sales demo school. */
export function realTotals() {
  const c = (sql: string) => q.get<{ n: number }>(sql)!.n, who = (role: string) => c(`SELECT COUNT(*) AS n FROM users u JOIN schools s ON s.id = u.school_id WHERE s.demo = 0 AND s.active = 1 AND u.active = 1 AND u.role = '${role}'`);
  return { schools: c('SELECT COUNT(*) AS n FROM schools WHERE demo = 0 AND active = 1'), teachers: who('teacher'), students: who('student'), active: activeStudents() };
}
