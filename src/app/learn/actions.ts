'use server';
import { revalidatePath } from 'next/cache';
import { demoBlock, requireRole } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { gradeOf, projectWork } from '@/lib/cbse';
import { moduleById } from '@/data/ai';
import { projectById } from '@/data/projects';
import type { ActionState } from '@/lib/accounts';

const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? '').replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max);

export async function saveJournalAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const u = await requireRole('student'), m = moduleById(String(form.get('ref') ?? '')), text = clean(form.get('text'), 2000);
  if (!m || m.grade > gradeOf(u)) return { error: 'This module is not for your class.' };
  if (!text) return { error: 'Write a sentence first.' };
  q.run(`INSERT INTO journal (student_id, ref, text, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(student_id, ref) DO UPDATE SET text = excluded.text, updated_at = excluded.updated_at`, u.id, m.id, text, now());
  revalidatePath(`/learn/ai/${m.id}`); // the form resets to the saved text after each save
  return { ok: 'Saved. Well done for thinking about it!' };
}

export async function saveProjectAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const u = await requireRole('student'), p = projectById(String(form.get('project') ?? ''));
  if (!p || p.grade > gradeOf(u)) return { error: 'This project is not for your class.' };
  if (projectWork(u.id, p.id)?.submitted_at) return { error: 'This project is already handed in.' };
  const boxes = p.stages.flatMap(s => s.write), notes = Object.fromEntries(boxes.map(b => [b.id, clean(form.get(b.id), 3000)]).filter(([, v]) => v));
  const submit = form.get('submit') === 'yes', missing = boxes.filter(b => !notes[b.id]);
  const t = now(), hand = submit && !missing.length;
  q.run(`INSERT INTO project_work (student_id, project_id, team, notes, submitted_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(student_id, project_id) DO UPDATE SET team = excluded.team, notes = excluded.notes, submitted_at = excluded.submitted_at, updated_at = excluded.updated_at`,
    u.id, p.id, clean(form.get('team'), 120) || null, JSON.stringify(notes), hand ? t : null, t);
  revalidatePath(`/learn/project/${p.id}`); // the form resets to the saved text after each save
  if (submit && !hand) return { error: `Your work is saved, but not handed in yet. Still empty: ${missing.map(b => `"${b.label}"`).join(', ')}.` };
  return { ok: hand ? 'Handed in! Your teacher will mark it.' : 'Saved.' };
}

export async function reopenProjectAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const u = await requireRole('student'), id = String(form.get('project') ?? ''), w = projectWork(u.id, id);
  if (!w?.submitted_at || w.marked_at) return { error: 'This project cannot be changed now.' };
  q.run('UPDATE project_work SET submitted_at = NULL, updated_at = ? WHERE student_id = ? AND project_id = ?', now(), u.id, id);
  revalidatePath(`/learn/project/${id}`);
  return { ok: 'You can change it again.' };
}
