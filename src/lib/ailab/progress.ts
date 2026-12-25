import 'server-only';
import { q } from '@/lib/db';
import { LAB_PARTS, MISSIONS, missionKey, type Mission } from '@/data/ailab';

/** `tries` is the number of answers it took at the last question of the mission. */
export interface LabDone { id: string; tries: number; at: string }
export interface LabStudent { id: number; name: string; done: LabDone[] }
interface Row { student_id: number; item_id: string; tries: number; solved_at: string }
const KEYS = LAB_PARTS.map(p => missionKey(p.id)), IN = KEYS.map(() => '?').join(','), toDone = (r: Row): LabDone => ({ id: r.item_id.slice(4), tries: r.tries, at: r.solved_at });

/** For a class: which missions each student has finished. */
export function classLab(sectionId: number): LabStudent[] {
  const rows = q.all<Row>(`SELECT r.student_id, r.item_id, r.tries, r.solved_at FROM learn_results r JOIN users u ON u.id = r.student_id WHERE u.section_id = ? AND u.role = 'student' AND r.solved_at IS NOT NULL AND r.item_id IN (${IN})`, sectionId, ...KEYS);
  return q.all<{ id: number; name: string }>("SELECT id, name FROM users WHERE section_id = ? AND role = 'student' ORDER BY name", sectionId).map(s => ({ ...s, done: rows.filter(r => r.student_id === s.id).map(toDone) }));
}
/** For one student, the newest first. */
export const studentLab = (id: number): LabDone[] => q.all<Row>(`SELECT student_id, item_id, tries, solved_at FROM learn_results WHERE student_id = ? AND solved_at IS NOT NULL AND item_id IN (${IN}) ORDER BY solved_at DESC`, id, ...KEYS).map(toDone);
/** The mission that is worth a talk in class: at least a third of the class has finished it, and most needed more than one try. Otherwise the one most students have finished. */
export function talkAbout(rows: LabStudent[]): { m: Mission; done: number; hard: number } | null {
  const all = MISSIONS.map(m => { const d = rows.flatMap(r => r.done.filter(x => x.id === m.id)); return { m, done: d.length, hard: d.filter(x => x.tries > 1).length }; }).filter(x => x.done > 0);
  return all.filter(x => x.done * 3 >= rows.length && x.hard > 0).sort((a, b) => b.hard - a.hard || b.done - a.done)[0] ?? all.sort((a, b) => b.done - a.done || b.m.n - a.m.n)[0] ?? null;
}
