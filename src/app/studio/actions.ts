'use server';
/* Vinc Studio: sending work to the teacher, approving it, taking it down and remixing. */
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { demoBlock, requireRole } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { KIND_NAME, cleanData, forPlayers, line, notReady, type GameDraft, type LevelData } from '@/lib/studio';
import { MAX_ITEMS, accessTo, getItem, isLive, readData, sharedFirst } from '@/lib/studio-db';
import { intParam, type ActionState } from '@/lib/accounts';

const refresh = () => { revalidatePath('/studio', 'layout'); revalidatePath('/student'); revalidatePath('/teacher'); };
async function mine(form: FormData) {
  const u = await requireRole('student'), i = getItem(intParam(form.get('id')));
  return { u, i: i && i.student_id === u.id ? i : null };
}

export async function sendAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { u, i } = await mine(form);
  if (!i) return { error: 'We cannot find this one.' };
  if (!u.sectionId) return { error: 'You are not in a class yet, so there is no one to share it with. Ask your teacher to add you to a class.' };
  if (i.status === 'sent') return { ok: 'Your teacher has it.' };
  if (i.status === 'live' && isLive(i)) return { ok: 'It is already shared with your class.' };
  const todo = notReady(i.kind, i.title, readData(i.kind, i.data));
  if (todo.length) return { error: todo[0] };
  q.run(`UPDATE studio_items SET status = 'sent', sent_at = ?, feedback = NULL WHERE id = ? AND status <> 'sent'`, now(), i.id);
  refresh();
  return { ok: 'Sent! Your class can play it when your teacher says yes.' };
}

/** Takes work back from the teacher's list so it can be changed. */
export async function takeBackAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { i } = await mine(form);
  if (!i) return { error: 'We cannot find this one.' };
  q.run(`UPDATE studio_items SET status = 'draft', sent_at = NULL WHERE id = ? AND status = 'sent'`, i.id);
  refresh();
  return { ok: 'You can change it again.' };
}

/** The maker stops sharing. Their own copy stays. */
export async function unshareAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { i } = await mine(form);
  if (!i) return { error: 'We cannot find this one.' };
  q.run(`UPDATE studio_items SET live_data = NULL, live_title = NULL, live_section = NULL, live_at = NULL, status = CASE status WHEN 'live' THEN 'draft' ELSE status END WHERE id = ?`, i.id);
  refresh();
  return { ok: 'Your class cannot see it any more. You still have it.' };
}

export async function deleteAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { i } = await mine(form);
  if (!i) return { error: 'We cannot find this one.' };
  q.run('DELETE FROM studio_items WHERE id = ?', i.id);
  refresh();
  redirect('/studio');
}

/** A classmate's shared creation becomes a new draft of your own. You still have to solve or win your version. */
export async function remixAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const u = await requireRole('student'), i = getItem(intParam(form.get('id'))), a = i && accessTo(u, i);
  if (!i || !a || !isLive(i)) return { error: 'You can only remix something that is shared with your class.' };
  if (q.get<{ n: number }>('SELECT COUNT(*) AS n FROM studio_items WHERE student_id = ?', u.id)!.n >= MAX_ITEMS) return { error: `You have ${MAX_ITEMS} creations. Delete an old one to make space.` };
  const data = forPlayers(i.kind, readData(i.kind, i.live_data!)) as LevelData | GameDraft, t = now();
  const id = q.run('INSERT INTO studio_items (student_id, kind, title, data, remix_of, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)', u.id, i.kind, `${i.live_title} 2`.slice(0, 40), JSON.stringify(cleanData(i.kind, data)), i.id, t, t).id;
  refresh();
  redirect(`/studio/${id}/edit`);
}

/* ---------------- teacher ---------------- */
async function theirs(form: FormData) {
  const u = await requireRole('teacher', 'school'), i = getItem(intParam(form.get('id'))), a = i && accessTo(u, i);
  return { u, i: i && a?.manage ? i : null };
}
const CHANGED = 'The student has changed this since you opened it. Open it again to see the new version.';

export async function approveAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { u, i } = await theirs(form);
  if (!i) return { error: 'This is not from one of your classes.' };
  // The teacher approves exactly what they looked at: a newer copy needs a new look.
  if (i.status !== 'sent' || i.sent_at !== String(form.get('sent') ?? '')) return { error: CHANGED };
  const n = q.run(`UPDATE studio_items SET status = 'live', live_title = title, live_data = data, live_section = ?, live_at = ?, checked_by = ?, feedback = NULL, sent_at = NULL WHERE id = ? AND status = 'sent' AND sent_at = ?`, i.section_id, now(), u.id, i.id, i.sent_at).changes;
  if (!n) return { error: CHANGED };
  // A new version is a new thing to play, so old results no longer count.
  if (i.live_data) q.run('DELETE FROM studio_plays WHERE item_id = ?', i.id);
  refresh();
  return { ok: `Shared with the class. ${sharedFirst(i.author)}'s ${KIND_NAME[i.kind].toLowerCase()} is on show now.` };
}

export async function returnAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { u, i } = await theirs(form), note = line(form.get('note'), 300).trimEnd();
  if (!i) return { error: 'This is not from one of your classes.' };
  if (!note) return { error: `Tell ${sharedFirst(i.author)} what to change.` };
  const n = q.run(`UPDATE studio_items SET status = 'returned', feedback = ?, checked_by = ?, sent_at = NULL WHERE id = ? AND status = 'sent' AND sent_at = ?`, note, u.id, i.id, String(form.get('sent') ?? '')).changes;
  if (!n) return { error: CHANGED };
  refresh();
  return { ok: `Sent back to ${sharedFirst(i.author)} with your note.` };
}

export async function takeDownAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { u, i } = await theirs(form), note = line(form.get('note'), 300).trimEnd();
  if (!i || !i.live_data) return { error: 'This is not on show.' };
  if (!note) return { error: `Tell ${sharedFirst(i.author)} why.` };
  q.run(`UPDATE studio_items SET live_data = NULL, live_title = NULL, live_section = NULL, live_at = NULL, status = CASE status WHEN 'sent' THEN 'sent' ELSE 'returned' END, feedback = ?, checked_by = ? WHERE id = ?`, note, u.id, i.id);
  refresh();
  return { ok: 'Taken down. Classmates cannot see it any more.' };
}
