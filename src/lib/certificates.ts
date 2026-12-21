import 'server-only';
import { createHash } from 'node:crypto';
import { q } from './db';
import { lessonsForGrade } from '@/data/lessons';
import { assessmentById, SKILLS } from '@/data/assessments';
import type { User } from './types';

/**
 * Class certificates. A student earns the certificate for a class by
 *   1. finishing every lesson of that class (the Junior game for Classes 3–4, Python Quest for 5–8), and
 *   2. scoring at least PASS_PCT in that class's End of Class assessment.
 * Nothing is stored: certificates are worked out from progress, so they appear the moment both are done.
 */
export const PASS_PCT = 60;
export const CERT_GRADES = [3, 4, 5, 6, 7, 8];
export type Tier = 'Distinction' | 'Merit' | 'Achievement';

export const COURSE: Record<number, { track: string; title: string }> = {
  3: { track: 'Junior coding game', title: 'Sequencing and debugging' },
  4: { track: 'Junior coding game', title: 'Patterns and loops' },
  5: { track: 'Python Quest', title: 'Smart decisions with Python' },
  6: { track: 'Python Quest', title: 'Variables, loops and bugs' },
  7: { track: 'Python Quest', title: 'Building with functions' },
  8: { track: 'Python Quest', title: 'Events, lists and AI basics' }
};
export const skillsOf = (grade: number) => SKILLS[grade] ?? [];

export interface Certificate {
  code: string; grade: number; tier: Tier; issuedAt: string;
  student: { id: number; name: string; sectionId: number | null; section: string | null; schoolId: number | null; school: string | null };
  score: number; stars: number; maxStars: number; lessons: number;
}
export interface CertProgress {
  grade: number; lessonsDone: number; lessonsTotal: number; stars: number; maxStars: number;
  /** Best End of Class score in %, or null if not taken. */
  bestScore: number | null; cert: Certificate | null;
}

interface StudentRow { id: number; name: string; created_at: string; section_id: number | null; section: string | null; grade: number | null; school_id: number | null; school: string | null }
const STUDENT_SELECT = `SELECT u.id, u.name, u.created_at, u.section_id, x.name AS section, x.grade, u.school_id, s.name AS school
  FROM users u LEFT JOIN sections x ON x.id = u.section_id LEFT JOIN schools s ON s.id = u.school_id`;

export const certCode = (studentId: number, grade: number, createdAt: string) =>
  `VC${grade}-${createHash('sha256').update(`vinc-certificate:${studentId}:${grade}:${createdAt}`).digest('hex').slice(0, 8).toUpperCase()}`;

const tierOf = (score: number, stars: number, maxStars: number): Tier =>
  score >= 85 && stars >= maxStars * 0.8 ? 'Distinction' : score >= 70 ? 'Merit' : 'Achievement';

/** Progress towards every class certificate, for each of these students. */
function progressFor(students: StudentRow[]): Map<number, CertProgress[]> {
  const out = new Map<number, CertProgress[]>();
  if (!students.length) return out;
  const ids = students.map(s => s.id);
  const marks = ids.map(() => '?').join(',');
  const lessons = q.all<{ student_id: number; lesson_id: string; stars: number; passed_at: string }>(
    `SELECT student_id, lesson_id, stars, passed_at FROM lesson_progress WHERE passed_at IS NOT NULL AND lesson_id GLOB '[3-8]-L*' AND student_id IN (${marks})`, ...ids);
  const tests = q.all<{ student_id: number; assessment_id: string; score: number; max_score: number; submitted_at: string }>(
    `SELECT a.student_id, g.assessment_id, a.score, a.max_score, a.submitted_at FROM attempts a JOIN assignments g ON g.id = a.assignment_id WHERE a.student_id IN (${marks})`, ...ids);
  for (const st of students) {
    const mine = lessons.filter(l => l.student_id === st.id);
    const myTests = tests.filter(t => t.student_id === st.id).map(t => ({ ...t, a: assessmentById(t.assessment_id) })).filter(t => t.a?.kind === 'End of class');
    const list: CertProgress[] = [];
    for (const g of CERT_GRADES) {
      const all = lessonsForGrade(g);
      const done = mine.filter(l => l.lesson_id.startsWith(`${g}-L`) && all.some(x => x.id === l.lesson_id));
      const gTests = myTests.filter(t => t.a!.grade === g);
      if (!done.length && !gTests.length && st.grade !== g) continue;
      const stars = done.reduce((t, l) => t + l.stars, 0), maxStars = all.length * 3;
      const best = gTests.length ? Math.max(...gTests.map(t => t.score / t.max_score * 100)) : null;
      let cert: Certificate | null = null;
      if (all.length && done.length === all.length && best !== null && best >= PASS_PCT) {
        const firstPass = gTests.filter(t => t.score / t.max_score * 100 >= PASS_PCT).map(t => t.submitted_at).sort()[0];
        const lastLesson = done.map(l => l.passed_at).sort().at(-1)!;
        cert = {
          code: certCode(st.id, g, st.created_at), grade: g, tier: tierOf(best, stars, maxStars),
          issuedAt: firstPass > lastLesson ? firstPass : lastLesson,
          student: { id: st.id, name: st.name, sectionId: st.section_id, section: st.section, schoolId: st.school_id, school: st.school },
          score: Math.round(best), stars, maxStars, lessons: all.length
        };
      }
      list.push({ grade: g, lessonsDone: done.length, lessonsTotal: all.length, stars, maxStars, bestScore: best, cert });
    }
    out.set(st.id, list);
  }
  return out;
}

export function certProgressOf(studentId: number): CertProgress[] {
  const st = q.all<StudentRow>(`${STUDENT_SELECT} WHERE u.id = ? AND u.role = 'student'`, studentId);
  return progressFor(st).get(studentId) ?? [];
}

/** Every certificate earned in a school (or one section), newest first, plus students close to one. */
export function certificatesOf(scope: { schoolId: number } | { sectionIds: number[] }) {
  const students = 'schoolId' in scope
    ? q.all<StudentRow>(`${STUDENT_SELECT} WHERE u.school_id = ? AND u.role = 'student' AND u.active = 1`, scope.schoolId)
    : scope.sectionIds.length ? q.all<StudentRow>(`${STUDENT_SELECT} WHERE u.section_id IN (${scope.sectionIds.map(() => '?').join(',')}) AND u.role = 'student' AND u.active = 1`, ...scope.sectionIds) : [];
  const prog = progressFor(students);
  const earned: Certificate[] = [], close: (CertProgress & { student: StudentRow })[] = [];
  for (const st of students) for (const p of prog.get(st.id) ?? []) {
    if (p.cert) earned.push(p.cert);
    else if (p.grade === st.grade && (p.lessonsDone >= p.lessonsTotal - 3)) close.push({ ...p, student: st });
  }
  earned.sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  close.sort((a, b) => b.lessonsDone - a.lessonsDone || (b.bestScore ?? -1) - (a.bestScore ?? -1));
  return { earned, close, students: students.length };
}

/** Find a certificate by its code (for the certificate page and the public check). */
export function certificateByCode(raw: string): Certificate | null {
  const code = String(raw).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20);
  const m = /^VC([3-8])-[0-9A-F]{8}$/.exec(code);
  if (!m) return null;
  const g = Number(m[1]), total = lessonsForGrade(g).length;
  // Only students who finished every lesson of that class can hold it.
  const candidates = q.all<StudentRow>(`${STUDENT_SELECT} WHERE u.role = 'student' AND u.id IN (
    SELECT student_id FROM lesson_progress WHERE passed_at IS NOT NULL AND lesson_id GLOB '${g}-L*' GROUP BY student_id HAVING COUNT(*) >= ?)`, total);
  const st = candidates.find(c => certCode(c.id, g, c.created_at) === code);
  if (!st) return null;
  return progressFor([st]).get(st.id)?.find(p => p.grade === g)?.cert ?? null;
}

/** Who may open the full certificate: the student, their parents, their teacher, their school and VINC. */
export function canViewCertificate(user: User, c: Certificate): boolean {
  if (user.role === 'admin') return true;
  if (user.role === 'student') return user.id === c.student.id;
  if (user.role === 'parent') return !!q.get('SELECT 1 FROM parent_links WHERE parent_id = ? AND student_id = ?', user.id, c.student.id);
  if (user.role === 'school') return user.schoolId === c.student.schoolId;
  if (user.role === 'teacher') return !!c.student.sectionId && !!q.get('SELECT 1 FROM sections WHERE id = ? AND teacher_id = ?', c.student.sectionId, user.id);
  return false;
}
