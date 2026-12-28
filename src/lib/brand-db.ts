import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { q, now, saveLogo, readLogo } from './db';
import { LOGO_MAX, LOGO_SIZE, NAME_MAX, gameBrand, hex, type Brand } from './brand';
import type { User } from './types';

interface Row { id: number; school: string; code: string; name: string | null; color: string | null; accent: string | null; logo_at: string | null }
const SELECT = `SELECT s.id, s.name AS school, s.code, b.name, b.color, b.accent, b.logo_at FROM schools s LEFT JOIN school_brands b ON b.school_id = s.id`;
const toBrand = (r: Row): Brand => ({ name: r.name || r.school, code: r.code, color: hex(r.color), accent: hex(r.accent), logo: r.logo_at ? `/api/brand/${encodeURIComponent(r.code)}?v=${Date.parse(r.logo_at).toString(36)}` : null });

export const brandOfSchool = cache((id: number): Brand | null => { const r = q.get<Row>(`${SELECT} WHERE s.id = ?`, id); return r ? toBrand(r) : null; });
/** For the sign-in page of a school: by its code, only while the school is switched on. */
export function brandByCode(code: string): Brand | null { const r = q.get<Row>(`${SELECT} WHERE s.code = ? AND s.active = 1`, code.toUpperCase().slice(0, 12)); return r ? toBrand(r) : null; }
export function brandsOfAll(): Map<number, Brand> { return new Map(q.all<Row>(SELECT).map(r => [r.id, toBrand(r)])); }

/** Whose look a person sees: their school's. A parent sees the school of their children, if all go to the same one. VINC staff see VINC. */
export function brandOf(user: Pick<User, 'id' | 'role' | 'schoolId'> | null | undefined): Brand | null {
  if (!user || user.role === 'admin' || user.role === 'sales') return null;
  if (user.schoolId) return brandOfSchool(user.schoolId);
  if (user.role !== 'parent') return null;
  const ids = q.all<{ id: number }>('SELECT DISTINCT u.school_id AS id FROM parent_links l JOIN users u ON u.id = l.student_id WHERE l.parent_id = ? AND u.active = 1 AND u.school_id IS NOT NULL', user.id);
  return ids.length === 1 ? brandOfSchool(ids[0].id) : null;
}
/** What the games show in their top bar. */
export const gameUser = (user: User) => ({ name: user.name, role: user.role, brand: gameBrand(brandOf(user)) });

export interface BrandInput { name: string; color: string; accent: string; /** A picture as a data address, "remove", or empty to keep it. */ logo: string }
export function saveBrand(schoolId: number, v: BrandInput): string | null {
  const color = v.color ? hex(v.color) : null, accent = v.accent ? hex(v.accent) : null;
  if ((v.color && !color) || (v.accent && !accent)) return 'A colour code looks like #1D4FD7: a # and six letters or digits.';
  let png: Uint8Array | null = null;
  if (v.logo && v.logo !== 'remove') {
    const m = /^data:image\/png;base64,([A-Za-z0-9+/]+=*)$/.exec(v.logo); png = m ? new Uint8Array(Buffer.from(m[1], 'base64')) : null;
    if (!png || !isPng(png)) return 'That logo could not be read. Try a PNG or JPG picture.';
    if (png.length > LOGO_MAX) return 'That logo is too large. Try a simpler picture.';
  }
  const at = now();
  q.run(`INSERT INTO school_brands (school_id, name, color, accent, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (school_id) DO UPDATE SET name = excluded.name, color = excluded.color, accent = excluded.accent, updated_at = excluded.updated_at`, schoolId, v.name.slice(0, NAME_MAX) || null, color, color ? accent : null, at);
  if (png || v.logo === 'remove') saveLogo(schoolId, png, at);
  return null;
}
/** A real PNG of a sensible size. The browser draws every logo again as a PNG, so nothing else is ever stored or served. */
function isPng(b: Uint8Array): boolean {
  if (b.length < 57 || ![137, 80, 78, 71, 13, 10, 26, 10].every((x, i) => b[i] === x)) return false;
  const d = new DataView(b.buffer, b.byteOffset), w = d.getUint32(16), h = d.getUint32(20);
  return w > 0 && h > 0 && w <= LOGO_SIZE && h <= LOGO_SIZE;
}
export const logoOf = (code: string) => readLogo(code.toUpperCase().slice(0, 12));

/**
 * The sign-in page greets people in their school's look. The school's code is kept in the browser that was used, so each
 * school sees itself. A "+" after the code means that someone of the school has signed in here before: then it says "Welcome back".
 */
export const SCHOOL_COOKIE = 'vinc_school';
export const cookieOptions = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 180 * 86400 };
/** VINC staff only look at schools, so their computer goes back to the VINC sign-in page. */
export async function rememberSchool(user: Pick<User, 'id' | 'role' | 'schoolId'>) { const b = brandOf(user), jar = await cookies(); if (b) jar.set(SCHOOL_COOKIE, b.code + '+', cookieOptions); else if (user.role !== 'parent') jar.delete(SCHOOL_COOKIE); }
/** The sales demo school is only shown, never remembered. */
export const isDemoSchool = (code: string) => !!q.get('SELECT 1 FROM schools WHERE code = ? AND demo > 0', code.toUpperCase().slice(0, 12));
export async function schoolOfComputer(): Promise<{ brand: Brand | null; back: boolean }> {
  const v = (await cookies()).get(SCHOOL_COOKIE)?.value ?? '', code = v.replace(/\+$/, ''), brand = code && !isDemoSchool(code) ? brandByCode(code) : null;
  return { brand, back: !!brand && v.endsWith('+') };
}
