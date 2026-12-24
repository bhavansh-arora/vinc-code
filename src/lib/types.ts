export type Role = 'admin' | 'school' | 'teacher' | 'student' | 'parent' | 'sales';

export interface User {
  id: number;
  role: Role;
  name: string;
  username: string;
  schoolId: number | null;
  sectionId: number | null;
  mustChangePassword: boolean;
  /** Shared sales demo: the user is seeing the portal as a demo profile and can change nothing. */
  readOnly?: boolean;
  /** Set only for the sales demo login: which demo profile it is viewing as (null on the demo home). */
  demo?: { as: string | null };
}

export const ROLE_HOME: Record<Role, string> = {
  admin: '/admin',
  school: '/school',
  teacher: '/teacher',
  student: '/student',
  parent: '/parent',
  sales: '/demo'
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'VINC admin',
  school: 'School admin',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
  sales: 'Sales demo'
};

/** "Class 3-A", whether the school named the section "A" or "3-A". */
export const classLabel = (s: { grade: number; name: string }) => `Class ${s.name.startsWith(String(s.grade)) ? s.name : `${s.grade}-${s.name}`}`;
