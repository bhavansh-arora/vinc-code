'use server';
/* The class record: lesson log, observation journal and project marks. Teachers for their own sections, school admins for their school. */
import { revalidatePath } from 'next/cache';
import { demoBlock, requireRole } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { canManageSection, getSection } from '@/lib/data';
import { projectWork } from '@/lib/cbse';
import { STRAND_NAME, strandsFor, today, type Strand } from '@/lib/cbse-rules';
import { SKILL_LIST, type Skill } from '@/data/ct/kit';
import { projectById, RUBRIC, RUBRIC_LEVELS } from '@/data/projects';
import { intParam, type ActionState } from '@/lib/accounts';

const text = (v: FormDataEntryValue | null, max: number) => String(v ?? '').replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max);
async function own(form: FormData) {
  const user = await requireRole('teacher', 'school'), section = getSection(intParam(form.get('sectionId')));
  return { user, section: section && canManageSection(user, section) ? section : null };
}
const validDay = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d && d <= today() && d >= '2020-01-01';
const inSection = (id: number, sectionId: number) => q.get<{ id: number; name: string }>(`SELECT id, name FROM users WHERE id = ? AND section_id = ? AND role = 'student'`, id, sectionId);
const refresh = (id: number) => { revalidatePath(`/classes/${id}/cbse`, 'layout'); };

export async function logLessonAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { user, section } = await own(form);
  if (!section) return { error: 'You cannot add lessons to this class.' };
  const day = String(form.get('day') ?? ''), strand = String(form.get('strand') ?? '') as Strand, minutes = intParam(form.get('minutes')), topic = text(form.get('topic'), 120);
  if (!validDay(day)) return { error: 'Choose the day of the lesson. It cannot be in the future.' };
  if (!strandsFor(section.grade).includes(strand)) return { error: 'Choose what the lesson was about.' };
  if (!(minutes >= 5 && minutes <= 300)) return { error: 'Type the minutes, from 5 to 300.' };
  if (!topic) return { error: 'Write what you taught.' };
  q.run('INSERT INTO lesson_log (section_id, day, strand, minutes, topic, note, by_user, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', section.id, day, strand, minutes, topic, text(form.get('note'), 500) || null, user.id, now());
  refresh(section.id);
  return { ok: `Added ${minutes} minutes of ${STRAND_NAME[strand].toLowerCase()}.` };
}
export async function deleteLessonAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { section } = await own(form);
  if (!section) return { error: 'You cannot change this class.' };
  q.run('DELETE FROM lesson_log WHERE id = ? AND section_id = ?', intParam(form.get('id')), section.id);
  refresh(section.id);
  return { ok: 'Removed.' };
}
export async function observeAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { user, section } = await own(form);
  if (!section) return { error: 'You cannot write about this class.' };
  const sid = String(form.get('studentId') ?? ''), student = sid ? inSection(intParam(sid), section.id) : null;
  if (sid && !student) return { error: 'Choose a student of this class.' };
  const day = String(form.get('day') ?? ''), skill = String(form.get('skill') ?? ''), level = intParam(form.get('level')), note = text(form.get('note'), 1000);
  if (!validDay(day)) return { error: 'Choose the day. It cannot be in the future.' };
  if (!SKILL_LIST.includes(skill as Skill)) return { error: 'Choose a skill.' };
  if (!(level >= 1 && level <= 4)) return { error: 'Choose a level.' };
  if (!note) return { error: 'Write what you saw.' };
  q.run('INSERT INTO observations (section_id, student_id, day, skill, level, note, by_user, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', section.id, student?.id ?? null, day, skill, level, note, user.id, now());
  refresh(section.id);
  return { ok: `Note saved for ${student?.name ?? 'the whole class'}.` };
}
export async function deleteObservationAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { section } = await own(form);
  if (!section) return { error: 'You cannot change this class.' };
  q.run('DELETE FROM observations WHERE id = ? AND section_id = ?', intParam(form.get('id')), section.id);
  refresh(section.id);
  return { ok: 'Removed.' };
}
export async function markProjectAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const { user, section } = await own(form);
  if (!section) return { error: 'You cannot mark work in this class.' };
  const student = inSection(intParam(form.get('studentId')), section.id), p = projectById(String(form.get('project') ?? ''));
  const w = student && p && projectWork(student.id, p.id);
  if (!student || !p || !w?.submitted_at) return { error: 'This project has not been handed in.' };
  const feedback = text(form.get('feedback'), 2000), t = now();
  if (form.get('return') === 'yes') {
    if (!feedback) return { error: 'Tell the student what to work on.' };
    q.run('UPDATE project_work SET submitted_at = NULL, rubric = NULL, marked_at = NULL, marked_by = NULL, feedback = ?, updated_at = ? WHERE student_id = ? AND project_id = ?', feedback, t, student.id, p.id);
    refresh(section.id);
    return { ok: `Sent back to ${student.name} with your comment.` };
  }
  const marks: Record<string, number> = {};
  for (const r of RUBRIC) { const v = intParam(form.get(r.id)); if (!(v >= 1 && v <= RUBRIC_LEVELS.length)) return { error: `Choose a level for "${r.name}".` }; marks[r.id] = v; }
  q.run('UPDATE project_work SET rubric = ?, feedback = ?, marked_by = ?, marked_at = ?, updated_at = ? WHERE student_id = ? AND project_id = ?', JSON.stringify(marks), feedback || null, user.id, t, t, student.id, p.id);
  refresh(section.id);
  return { ok: 'Marks saved. The student can see them now.' };
}
