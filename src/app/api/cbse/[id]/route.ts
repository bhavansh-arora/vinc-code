import { getCurrentUser } from '@/lib/auth';
import { canSeeSection, getSection } from '@/lib/data';
import { classRecord, logOf, observationsOf, projectStatus, rubricTotal } from '@/lib/cbse';
import { OBS_LEVELS, STRAND_NAME, TARGET_HOURS, schoolYear, strandsFor, today } from '@/lib/cbse-rules';
import { SKILL_INFO, SKILL_LIST, type Skill } from '@/data/ct/kit';
import { projectById } from '@/data/projects';

/** One CSV cell. Text that a spreadsheet would run as a formula is made plain. */
const cell = (v: string | number | null | undefined) => { let s = v === null || v === undefined ? '' : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await getCurrentUser(), sec = getSection(Number((await params).id));
  if (!u) return new Response('Log in first.', { status: 401 });
  if (!sec || !canSeeSection(u, sec)) return new Response('Not found.', { status: 404 });
  const rec = classRecord(sec), strands = strandsFor(sec.grade), senior = sec.grade >= 6, year = schoolYear().label;
  const rows: (string | number | null | undefined)[][] = [
    ['CT and AI class record', sec.school_name, `Class ${sec.grade} ${sec.name}`, `School year ${year}`, `Made on ${today()}`], [],
    ['Hours taught', 'Hours', 'Suggested by CBSE', 'Average minutes per student on VINC Code (not added)'],
    ...strands.map(s => [STRAND_NAME[s], Math.round(rec.taught[s] / 6) / 10, TARGET_HOURS(sec.grade)[s], Math.round(rec.avgMinutes[s])]), [],
    ['Student', ...SKILL_LIST.flatMap(k => [`${SKILL_INFO[k].name} %`, `${SKILL_INFO[k].name} tasks`]), 'Puzzles solved', 'Puzzles in class', ...strands.map(s => `Minutes: ${STRAND_NAME[s]}`), ...(senior ? [...(rec.rows[0]?.modules.map(m => `AI module ${m.n} %`) ?? []), 'Projects'] : [])],
    ...rec.rows.map(r => [r.name, ...SKILL_LIST.flatMap(k => [r.skills[k].pct === null ? '' : Math.round(r.skills[k].pct!), r.skills[k].items]), r.puzzles, r.puzzlesTotal, ...strands.map(s => r.minutes[s]),
      ...(senior ? [...r.modules.map(m => Math.round(m.done / m.total * 100)), r.projects.map(p => `${projectById(p.project_id)!.title}: ${p.marked_at ? rubricTotal(p.rubric) + ' of 20' : projectStatus(p)}`).join('; ')] : [])]), [],
    ['Observation journal'], ['Day', 'Student', 'Skill', 'Level', 'Note', 'Teacher'],
    ...observationsOf(sec.id).map(o => [o.day, o.student_name ?? 'Whole class', SKILL_INFO[o.skill as Skill]?.name ?? o.skill, OBS_LEVELS[o.level - 1], o.note, o.by_name]), [],
    ['Lesson log'], ['Day', 'About', 'Minutes', 'What was taught', 'Note', 'Teacher'],
    ...logOf(sec.id).map(l => [l.day, STRAND_NAME[l.strand], l.minutes, l.topic, l.note, l.by_name])
  ];
  return new Response('\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="ct-ai-record-class-${sec.grade}-${sec.name.replace(/[^A-Za-z0-9-]/g, '')}-${today()}.csv"`, 'Cache-Control': 'private, no-store' }
  });
}
