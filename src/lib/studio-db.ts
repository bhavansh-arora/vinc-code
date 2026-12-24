import 'server-only';
import { q } from './db';
import { canManageSection, canSeeSection, getSection, type Section } from './data';
import { cleanData, forPlayers, parOf, type Kind, type LevelData, type Reaction, type Status, type StudioData } from './studio';
import type { User } from './types';

export const MAX_ITEMS = 60;
export interface ItemRow {
  id: number; student_id: number; kind: Kind; title: string; data: string; status: Status; sent_at: string | null; feedback: string | null;
  live_title: string | null; live_data: string | null; live_section: number | null; live_at: string | null; remix_of: number | null; created_at: string; updated_at: string;
  author: string; section_id: number | null; author_active: number;
}
const SELECT = `SELECT i.*, u.name AS author, u.section_id, u.active AS author_active FROM studio_items i JOIN users u ON u.id = i.student_id`;
export const getItem = (id: number) => (Number.isInteger(id) && id > 0 ? q.get<ItemRow>(`${SELECT} WHERE i.id = ?`, id) : undefined);
export const itemsOf = (studentId: number) => q.all<ItemRow>(`${SELECT} WHERE i.student_id = ? ORDER BY i.updated_at DESC`, studentId);
export const readData = (kind: Kind, json: string): StudioData => { try { return cleanData(kind, JSON.parse(json)); } catch { return cleanData(kind, {}); } };

/** On show: approved for the class the student is still in. After a move to another class, it needs that teacher's yes. */
export const isLive = (i: ItemRow) => !!i.live_data && i.live_section !== null && i.live_section === i.section_id && !!i.author_active;
const LIVE = `i.live_data IS NOT NULL AND i.live_section = u.section_id AND u.active = 1`;

export interface Access { owner: boolean; classmate: boolean; staff: boolean; manage: boolean; parent: boolean; section: Section | undefined }
/** Who may see an item: its maker, their teacher and school, classmates and the maker's parents once it is approved. */
export function accessTo(user: User, i: ItemRow): Access | null {
  const section = i.section_id ? getSection(i.section_id) : undefined, live = isLive(i);
  const a: Access = {
    owner: user.role === 'student' && user.id === i.student_id,
    classmate: user.role === 'student' && user.id !== i.student_id && live && user.sectionId === i.live_section,
    // Teachers see work once it is sent or shared, not a child's private drafts.
    staff: !!section && canSeeSection(user, section) && (live || i.status === 'sent' || i.status === 'returned'),
    manage: !!section && canManageSection(user, section),
    parent: user.role === 'parent' && live && !!q.get('SELECT 1 FROM parent_links WHERE parent_id = ? AND student_id = ?', user.id, i.student_id),
    section
  };
  return a.owner || a.classmate || a.staff || a.parent ? a : null;
}

export interface Card { id: number; kind: Kind; title: string; author: string; mine: boolean; theme: string; art: string; at: string; plays: number; done: number; mineStars: number; mineDone: boolean; reactions: Partial<Record<Reaction, number>>; remixOf: string | null }
/** The look of a card: the world and the main character. */
export function face(kind: Kind, d: StudioData): { theme: string; art: string } {
  if (kind === 'level') return { theme: (d as LevelData).theme, art: (d as LevelData).tutor };
  if (kind === 'game') { const g = d as import('./gamekit').GameData; return { theme: g.theme, art: g.hero }; }
  const s = (d as import('./studio').StoryData).scenes[0];
  return { theme: s.bg, art: s.actors.find(a => !['rocket', 'part', 'crate', 'spark', 'chest', 'map'].includes(a.who))?.who ?? 'vinc' };
}
/** "Class 5-A", whether the section is called "5-A" or just "A". */
export const className = (s: { grade: number; name: string }) => (s.name.startsWith(String(s.grade)) ? `Class ${s.name}` : `Class ${s.grade} ${s.name}`);
export const sharedFirst = (name: string) => name.split(' ')[0];

/** Everything on show in one class, newest first. */
export function gallery(sectionId: number, viewer: number): Card[] {
  const rows = q.all<ItemRow & { plays: number; done: number; m_stars: number | null; m_done: number | null }>(`SELECT i.*, u.name AS author, u.section_id, u.active AS author_active,
      (SELECT COUNT(*) FROM studio_plays p WHERE p.item_id = i.id) AS plays, (SELECT COUNT(*) FROM studio_plays p WHERE p.item_id = i.id AND p.done = 1) AS done,
      m.stars AS m_stars, m.done AS m_done
    FROM studio_items i JOIN users u ON u.id = i.student_id LEFT JOIN studio_plays m ON m.item_id = i.id AND m.student_id = ?
    WHERE ${LIVE} AND i.live_section = ? ORDER BY i.live_at DESC LIMIT 200`, viewer, sectionId);
  const re = q.all<{ item_id: number; reaction: Reaction; n: number }>(`SELECT p.item_id, p.reaction, COUNT(*) AS n FROM studio_plays p JOIN studio_items i ON i.id = p.item_id WHERE i.live_section = ? AND p.reaction IS NOT NULL GROUP BY p.item_id, p.reaction`, sectionId);
  return rows.map(r => ({
    id: r.id, kind: r.kind, title: r.live_title!, author: r.author, mine: r.student_id === viewer, ...face(r.kind, readData(r.kind, r.live_data!)), at: r.live_at!, plays: r.plays, done: r.done,
    mineStars: r.m_stars ?? 0, mineDone: !!r.m_done, reactions: Object.fromEntries(re.filter(x => x.item_id === r.id).map(x => [x.reaction, x.n])), remixOf: remixName(r)
  }));
}
/** "Made from Riya's level", as long as the first one can still be named. */
export function remixName(i: ItemRow): string | null {
  if (!i.remix_of) return null;
  const o = q.get<{ author: string; student_id: number }>('SELECT u.name AS author, i.student_id FROM studio_items i JOIN users u ON u.id = i.student_id WHERE i.id = ?', i.remix_of);
  return o && o.student_id !== i.student_id ? sharedFirst(o.author) : null;
}

/** Sections whose work this person looks after or can look at. */
export function studioSections(user: User): Section[] {
  const ids = user.role === 'teacher' ? q.all<{ id: number }>('SELECT id FROM sections WHERE teacher_id = ? ORDER BY grade, name', user.id)
    : user.role === 'school' ? q.all<{ id: number }>('SELECT id FROM sections WHERE school_id = ? ORDER BY grade, name', user.schoolId) : [];
  return ids.map(x => getSection(x.id)!).filter(Boolean);
}
export const waitingIn = (sectionIds: number[]) => (sectionIds.length ? q.all<ItemRow>(`${SELECT} WHERE i.status = 'sent' AND u.active = 1 AND u.section_id IN (${sectionIds.map(() => '?').join(',')}) ORDER BY i.sent_at`, ...sectionIds) : []);

export function reactionsOf(id: number): Partial<Record<Reaction, number>> {
  return Object.fromEntries(q.all<{ reaction: Reaction; n: number }>('SELECT reaction, COUNT(*) AS n FROM studio_plays WHERE item_id = ? AND reaction IS NOT NULL GROUP BY reaction', id).map(x => [x.reaction, x.n]));
}
export const myPlay = (id: number, studentId: number) => q.get<{ done: number; stars: number; score: number; reaction: Reaction | null }>('SELECT done, stars, score, reaction FROM studio_plays WHERE item_id = ? AND student_id = ?', id, studentId);
/** The best score in the class, for a game. */
/** A plain object: database rows cannot be handed to a client component. */
export const topScore = (id: number) => { const r = q.get<{ score: number; name: string }>(`SELECT p.score, u.name FROM studio_plays p JOIN users u ON u.id = p.student_id JOIN studio_items i ON i.id = p.item_id WHERE p.item_id = ? AND p.score > 0 AND u.section_id = i.live_section ORDER BY p.score DESC, p.updated_at LIMIT 1`, id); return r ? { score: r.score, name: r.name } : undefined; };

/** What the player page needs: the approved copy for classmates, the sent copy for the teacher. */
export function playable(i: ItemRow, a: Access, want?: string) {
  const draft = a.owner || (a.staff && i.status !== 'draft');
  const useDraft = draft && !(want === 'live' && isLive(i)) && (i.status !== 'live');
  const raw = useDraft || !i.live_data ? { title: i.title, json: i.data } : { title: i.live_title!, json: i.live_data };
  const data = readData(i.kind, raw.json), par = i.kind === 'level' ? parOf(data as LevelData) : 0;
  return { title: raw.title || 'No name yet', live: !useDraft && isLive(i), par, data: a.staff ? data : forPlayers(i.kind, data) };
}
