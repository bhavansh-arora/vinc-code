'use server';
import { revalidatePath } from 'next/cache';
import { demoBlock, requireRole } from '@/lib/auth';
import { q } from '@/lib/db';
import { cleanName, intParam, type ActionState } from '@/lib/accounts';
import { saveBrand } from '@/lib/brand-db';

/** A school changes its own look. A VINC admin can do it for a school. */
export async function saveBrandAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('school', 'admin'), id = user.role === 'school' ? user.schoolId! : intParam(form.get('schoolId'));
  if (!q.get('SELECT 1 FROM schools WHERE id = ?', id)) return { error: 'School not found.' };
  const s = (k: string) => String(form.get(k) ?? '').trim(), error = saveBrand(id, { name: cleanName(s('name')), color: s('color'), accent: s('accent'), logo: s('logo') });
  if (error) return { error };
  revalidatePath('/', 'layout');
  return { ok: 'Saved. Everyone in the school sees it from now on.' };
}
