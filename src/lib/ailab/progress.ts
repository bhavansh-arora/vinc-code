import 'server-only';
import { q } from '@/lib/db';
import { LAB_PARTS, missionKey } from '@/data/ailab';

/** For a class: which missions each student has finished. */
export function classLab(sectionId: number): { id: number; name: string; done: string[] }[] {
  const keys = LAB_PARTS.map(p => missionKey(p.id)), rows = q.all<{ student_id: number; item_id: string }>(`SELECT r.student_id, r.item_id FROM learn_results r JOIN users u ON u.id = r.student_id WHERE u.section_id = ? AND u.role = 'student' AND r.solved_at IS NOT NULL AND r.item_id IN (${keys.map(() => '?').join(',')})`, sectionId, ...keys);
  return q.all<{ id: number; name: string }>("SELECT id, name FROM users WHERE section_id = ? AND role = 'student' ORDER BY name", sectionId).map(s => ({ id: s.id, name: s.name, done: rows.filter(r => r.student_id === s.id).map(r => r.item_id.slice(4)) }));
}
