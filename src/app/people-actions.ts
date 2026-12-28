'use server';
/* Logins in one click: a school makes its teachers, sections and students; a teacher adds students to their own sections. */
import { revalidatePath } from 'next/cache';
import { demoBlock, requireRole } from '@/lib/auth';
import { q, now, tx } from '@/lib/db';
import { hashPasswords, kidPassword, tempPassword } from '@/lib/passwords';
import { canManageSection, getSection, sectionsOfSchool, sectionsOfTeacher } from '@/lib/data';
import { createUser, intParam, usernameFor, type ActionState, type Cred } from '@/lib/accounts';
import { ROSTER_MAX, letterOf, readRoster, type ClassRef, type Sec } from '@/lib/roster';

const refresh = () => { revalidatePath('/school', 'layout'); revalidatePath('/teacher', 'layout'); revalidatePath('/classes', 'layout'); };
const n = (k: number, one: string, many = one + 's') => `${k} ${k === 1 ? one : many}`;
const list = (names: string[], most = 4) => names.length > most ? `${names.slice(0, most).join(', ')} and ${names.length - most} more` : names.join(', ');
const label = (s: Sec) => s.name.startsWith(String(s.grade)) ? s.name : `${s.grade}-${s.name}`;

/** Finds the section, or makes it. Call inside a transaction. */
function sectionFor(schoolId: number, c: ClassRef, made: string[]): number {
  const have = q.all<Sec>('SELECT id, grade, name FROM sections WHERE school_id = ? AND grade = ?', schoolId, c.grade).find(s => letterOf(c.grade, s.name) === c.letter);
  if (have) return have.id;
  made.push(`${c.grade}-${c.letter}`);
  return q.run('INSERT INTO sections (school_id, grade, name, teacher_id, created_at) VALUES (?, ?, ?, NULL, ?)', schoolId, c.grade, `${c.grade}-${c.letter}`, now()).id;
}

/** Teachers with their classes: "Meera Iyer, 3-A, 4-B". Someone who has a login already only gets the classes. */
export async function addTeachersAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('school'), schoolId = user.schoolId!;
  const lines = readRoster(String(form.get('list') ?? '').slice(0, 60_000), sectionsOfSchool(schoolId));
  if (!lines.length) return { error: "Type the teacher's name." };
  if (lines.length > ROSTER_MAX) return { error: `Add up to ${ROSTER_MAX} teachers at a time.` };
  const bad = lines.find(l => l.problem); if (bad) return { error: `${bad.name}: ${bad.problem}` };
  const passwords = lines.map(tempPassword), hashes = await hashPasswords(passwords), code = q.get<{ code: string }>('SELECT code FROM schools WHERE id = ?', schoolId)!.code;
  const made: string[] = [], known: string[] = [], creds: Cred[] = [];
  tx(() => lines.forEach((l, i) => {
    const old = q.get<{ id: number }>("SELECT id FROM users WHERE school_id = ? AND role = 'teacher' AND active = 1 AND name = ? COLLATE NOCASE", schoolId, l.name);
    let id = old?.id;
    if (id) { if (!creds.some(c => c.name.toLowerCase() === l.name.toLowerCase())) known.push(l.name); }
    else { const username = usernameFor(code, l.name, 'teacher'); id = createUser({ role: 'teacher', name: l.name, username, password: passwords[i], hash: hashes[i], schoolId, mustChange: true }); creds.push({ name: l.name, username, password: passwords[i], note: l.classes.map(c => c.label).join(', ') }); }
    for (const c of l.classes) q.run('UPDATE sections SET teacher_id = ? WHERE id = ?', id, sectionFor(schoolId, c, made));
  }));
  refresh();
  return { ok: [creds.length && `${n(creds.length, 'teacher login')} ready.`, made.length && `New ${made.length === 1 ? 'section' : 'sections'}: ${made.join(', ')}.`, known.length && `${list(known)} already had a login, so only the classes were updated.`].filter(Boolean).join(' '), creds };
}

/** Students of one section, or of many: "Aarav Kumar, 3-A". A name that is already in the section is left out, so pressing twice does no harm. */
export async function addStudentsAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('teacher', 'school'), only = intParam(form.get('sectionId')), one = only ? getSection(only) : undefined;
  if (only && (!one || !canManageSection(user, one))) return { error: 'You cannot add students to this class.' };
  const schoolId = one?.school_id ?? user.schoolId!, mine = user.role === 'school' ? sectionsOfSchool(schoolId) : sectionsOfTeacher(user.id);
  const lines = readRoster(String(form.get('list') ?? '').slice(0, 60_000), mine);
  if (!lines.length) return { error: 'Type at least one name, one on each line.' };
  if (lines.length > ROSTER_MAX) return { error: `Add up to ${ROSTER_MAX} students at a time.` };
  for (const l of lines) {
    if (one) { if (l.problem?.includes('name')) return { error: `${l.name}: ${l.problem}` }; continue; }
    if (l.problem) return { error: `${l.name}: ${l.problem}` };
    if (l.classes.length !== 1) return { error: `${l.name}: ${l.classes.length ? 'a student has only one class.' : 'write the class after the name, like "Aarav Kumar, 3-A".'}` };
    if (user.role === 'teacher' && !l.classes[0].id) return { error: `${l.name}: ${l.classes[0].label} is not one of your classes. Ask your school to add it.` };
  }
  const passwords = lines.map(kidPassword), hashes = await hashPasswords(passwords), code = q.get<{ code: string }>('SELECT code FROM schools WHERE id = ?', schoolId)!.code;
  const made: string[] = [], there: string[] = [], creds: Cred[] = [];
  tx(() => lines.forEach((l, i) => {
    const sectionId = one?.id ?? sectionFor(schoolId, l.classes[0], made);
    if (q.get("SELECT 1 FROM users WHERE section_id = ? AND role = 'student' AND active = 1 AND name = ? COLLATE NOCASE", sectionId, l.name)) { there.push(l.name); return; }
    const username = usernameFor(code, l.name);
    createUser({ role: 'student', name: l.name, username, password: passwords[i], hash: hashes[i], schoolId, sectionId });
    creds.push({ name: l.name, username, password: passwords[i], note: one ? label(one) : l.classes[0].label });
  }));
  refresh();
  const skipped = there.length ? `${list(there)} ${there.length === 1 ? 'was' : 'were'} already in the class, so nothing changed for them. Is it another child with the same name? Add a letter, like "${there[0]} B".` : '';
  if (!creds.length) return { error: skipped };
  return { ok: [`${n(creds.length, 'student login')} ready.`, made.length && `New ${made.length === 1 ? 'section' : 'sections'}: ${made.join(', ')}.`, skipped].filter(Boolean).join(' '), creds };
}

/** Which classes a teacher has: the ticked ones, and no others. */
export async function setTeacherClassesAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('school'), schoolId = user.schoolId!;
  const t = q.get<{ id: number; name: string }>("SELECT id, name FROM users WHERE id = ? AND role = 'teacher' AND active = 1 AND school_id = ?", intParam(form.get('teacherId')), schoolId);
  if (!t) return { error: 'Choose a teacher.' };
  const all = sectionsOfSchool(schoolId), picked = new Set(form.getAll('sectionIds').map(Number)), mine = all.filter(s => picked.has(s.id));
  tx(() => { q.run('UPDATE sections SET teacher_id = NULL WHERE school_id = ? AND teacher_id = ?', schoolId, t.id); for (const s of mine) q.run('UPDATE sections SET teacher_id = ? WHERE id = ?', t.id, s.id); });
  refresh();
  return { ok: mine.length ? `${t.name} now has ${mine.map(label).join(', ')}.` : `${t.name} has no classes now.` };
}

/** A teacher who left: no login any more, their sections wait for someone else, and all results stay. */
export async function removeTeacherAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('school'), schoolId = user.schoolId!;
  const t = q.get<{ id: number; name: string }>("SELECT id, name FROM users WHERE id = ? AND role = 'teacher' AND active = 1 AND school_id = ?", intParam(form.get('teacherId')), schoolId);
  if (!t) return { error: 'Choose a teacher.' };
  tx(() => { q.run('UPDATE sections SET teacher_id = NULL WHERE teacher_id = ?', t.id); q.run('UPDATE users SET active = 0 WHERE id = ?', t.id); q.run('DELETE FROM sessions WHERE user_id = ?', t.id); });
  refresh();
  return { ok: `${t.name} can no longer sign in. Give their classes to another teacher.` };
}

/** "Class 3: 2 sections" makes 3-A and 3-B. What is there already stays as it is. */
export async function makeSectionsAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('school'), schoolId = user.schoolId!, made: string[] = [];
  tx(() => {
    for (let g = 3; g <= 8; g++) {
      const want = Math.min(12, intParam(form.get('g' + g))), have = q.all<Sec>('SELECT id, grade, name FROM sections WHERE school_id = ? AND grade = ?', schoolId, g).map(s => letterOf(g, s.name));
      for (let i = 0, count = have.length; count < want && i < 26; i++) { const letter = String.fromCharCode(65 + i); if (have.includes(letter)) continue; sectionFor(schoolId, { grade: g, letter, label: `${g}-${letter}`, id: null }, made); count++; }
    }
  });
  if (!made.length) return { error: 'You have all of these already. Choose a higher number to add more.' };
  refresh();
  return { ok: `${n(made.length, 'section')} ready: ${made.join(', ')}.` };
}

/** Lost cards: every student of the section gets a new password, on new cards. */
export async function newCardsAction(_p: ActionState, form: FormData): Promise<ActionState> {
  const ro = await demoBlock(); if (ro) return ro;
  const user = await requireRole('teacher', 'school'), s = getSection(intParam(form.get('sectionId')));
  if (!s || !canManageSection(user, s)) return { error: 'You cannot change this class.' };
  if (String(form.get('confirm') ?? '') !== 'yes') return { error: 'Tick the box first. The old passwords stop working.' };
  const kids = q.all<{ id: number; name: string; username: string }>("SELECT id, name, username FROM users WHERE section_id = ? AND role = 'student' AND active = 1 ORDER BY name", s.id);
  if (!kids.length) return { error: 'There are no students in this class yet.' };
  const passwords = kids.map(kidPassword), hashes = await hashPasswords(passwords);
  tx(() => kids.forEach((k, i) => { q.run('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE id = ?', hashes[i], k.id); q.run('DELETE FROM sessions WHERE user_id = ?', k.id); q.run('DELETE FROM login_failures WHERE username = ?', k.username); }));
  return { ok: `New cards for ${n(kids.length, 'student')} of ${label(s)}.`, creds: kids.map((k, i) => ({ name: k.name, username: k.username, password: passwords[i], note: label(s) })) };
}
