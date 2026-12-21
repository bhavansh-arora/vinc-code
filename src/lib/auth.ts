import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes } from 'node:crypto';
import { q, now } from './db';
import { verifyPassword } from './passwords';
import { ROLE_HOME, type Role, type User } from './types';
import { DEMO_COOKIE, READ_ONLY_MESSAGE, demoProfile } from './demo';

const COOKIE = 'vinc_session';
const STAFF_DAYS = 7;
const STUDENT_HOURS = 12; // shared school computers: students are signed out the same day
const MAX_FAILURES = 5;
const LOCK_MINUTES = 10;

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

interface UserRow {
  id: number; role: Role; name: string; username: string; password_hash: string;
  school_id: number | null; section_id: number | null; must_change_password: number; active: number;
  school_active: number | null;
}

function toUser(r: UserRow): User {
  return { id: r.id, role: r.role, name: r.name, username: r.username, schoolId: r.school_id, sectionId: r.section_id, mustChangePassword: !!r.must_change_password };
}

const USER_SELECT = `SELECT u.*, s.active AS school_active FROM users u LEFT JOIN schools s ON s.id = u.school_id`;

export type LoginResult = { ok: true; user: User } | { ok: false; error: string };

export async function signIn(usernameRaw: string, password: string): Promise<LoginResult> {
  const username = usernameRaw.trim();
  if (!username || !password) return { ok: false, error: 'Enter your User ID and password.' };
  const since = new Date(Date.now() - LOCK_MINUTES * 60_000).toISOString();
  const fails = q.get<{ n: number }>(`SELECT COUNT(*) AS n FROM login_failures WHERE username = ? AND at > ?`, username, since)!.n;
  if (fails >= MAX_FAILURES) return { ok: false, error: `Too many wrong tries. Wait ${LOCK_MINUTES} minutes, or ask your teacher to reset your password.` };

  const row = q.get<UserRow>(`${USER_SELECT} WHERE u.username = ?`, username);
  const good = row && verifyPassword(password, row.password_hash);
  if (!row || !good) {
    q.run(`INSERT INTO login_failures (username, at) VALUES (?, ?)`, username, now());
    return { ok: false, error: 'That User ID or password is not right. Check and try again.' };
  }
  if (!row.active || row.school_active === 0) return { ok: false, error: 'This account is switched off. Please contact your school.' };

  q.run(`DELETE FROM login_failures WHERE username = ?`, username);
  await startSession(row.id, row.role);
  return { ok: true, user: toUser(row) };
}

/** Sign a user in on this browser (after a password check or a new sign-up). */
export async function startSession(userId: number, role: Role): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const ms = role === 'student' ? STUDENT_HOURS * 3600_000 : STAFF_DAYS * 86400_000;
  const expires = new Date(Date.now() + ms);
  q.run(`INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`, sha256(token), userId, expires.toISOString(), now());
  q.run(`UPDATE users SET last_login_at = ? WHERE id = ?`, now(), userId);
  q.run(`DELETE FROM sessions WHERE expires_at < ?`, now());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires
  });
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) q.run(`DELETE FROM sessions WHERE token_hash = ?`, sha256(token));
  jar.delete(COOKIE);
  jar.delete(DEMO_COOKIE);
}

/**
 * The signed-in user for this request, or null. Cached per request.
 * The shared sales login can look at the portal as a demo profile (school, teacher, student, parent):
 * then this returns that demo person, marked read-only, so every page works exactly as it does for them.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const row = q.get<UserRow>(
    `${USER_SELECT} JOIN sessions se ON se.user_id = u.id WHERE se.token_hash = ? AND se.expires_at > ? AND u.active = 1 AND (s.active IS NULL OR s.active = 1)`,
    sha256(token), now()
  );
  if (!row) return null;
  if (row.role !== 'sales') return toUser(row);
  const profile = demoProfile(jar.get(DEMO_COOKIE)?.value);
  const target = profile && q.get<UserRow>(
    `${USER_SELECT} WHERE u.username = ? AND u.active = 1 AND s.demo > 0 AND s.active = 1`, profile.username);
  if (target) return { ...toUser(target), mustChangePassword: false, readOnly: true, demo: { as: profile.key } };
  return { ...toUser(row), mustChangePassword: false, readOnly: true, demo: { as: null } };
});

/** True for the shared sales demo, which may look at everything and change nothing. */
export const isReadOnly = (u: User | null | undefined) => !!u && (u.readOnly === true || u.role === 'sales');

/** Use at the top of every protected page, layout and server action. */
export async function requireRole(...roles: Role[]): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.mustChangePassword) redirect('/account?first=1');
  if (!roles.includes(user.role)) redirect(ROLE_HOME[user.role]);
  return user;
}

export function revokeSessions(userId: number) {
  q.run(`DELETE FROM sessions WHERE user_id = ?`, userId);
}

/**
 * First line of every server action that changes something: the shared sales demo gets a friendly
 * "nothing can be changed" message back instead, and nothing runs.
 */
export async function demoBlock(): Promise<{ error: string } | null> {
  return isReadOnly(await getCurrentUser()) ? { error: READ_ONLY_MESSAGE } : null;
}
