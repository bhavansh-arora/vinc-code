/**
 * The shared sales demo. One login ("sales") can look at the portal as each of these demo profiles,
 * one click each, without signing in again. Everything it sees lives in the VINC Demo School,
 * which the server creates (and refreshes) by itself. Nothing can be changed from the demo.
 */
export const DEMO_USERNAME = 'sales';
export const DEMO_COOKIE = 'vinc_demo_as';
export const DEMO_GRADES = [3, 4, 5, 6, 7, 8] as const;

export interface DemoProfile { key: string; username: string; label: string; home: string; group: 'school' | 'teacher' | 'student' | 'parent' }

export const DEMO_PROFILES: DemoProfile[] = [
  { key: 'school', username: 'vinc.demo.school', label: 'School', home: '/school', group: 'school' },
  { key: 'teacher', username: 'vinc.demo.teacher', label: 'Teacher', home: '/teacher', group: 'teacher' },
  ...DEMO_GRADES.map(g => ({ key: `student-${g}`, username: `vinc.demo.c${g}`, label: `Class ${g}`, home: '/student', group: 'student' as const })),
  { key: 'parent', username: 'vinc.demo.parent', label: 'Parent', home: '/parent', group: 'parent' }
];

export const demoProfile = (key: string | null | undefined) => DEMO_PROFILES.find(p => p.key === key);

/** The demo tabs. Each one switches the profile and opens a page. */
export const DEMO_TABS: { id: string; label: string; as: string; next?: string }[] = [
  { id: 'school', label: 'School', as: 'school' },
  { id: 'teacher', label: 'Teacher', as: 'teacher' },
  { id: 'student', label: 'Student', as: 'student-5' },
  { id: 'parent', label: 'Parent', as: 'parent' },
  { id: 'assessments', label: 'Assessments', as: 'teacher', next: '/assessments' },
  { id: 'certificates', label: 'Certificates', as: 'school', next: '/certificates' },
  { id: 'cbse', label: 'CBSE', as: 'teacher', next: '/cbse' },
  { id: 'studio', label: 'Studio', as: 'student-5', next: '/studio' }
];

/** Only same-site paths may follow a profile switch. */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return null;
  return next.slice(0, 200);
}

export const READ_ONLY_MESSAGE = 'This is the shared demo account, so nothing can be changed or saved. Everything else works exactly as it does for a real school.';
