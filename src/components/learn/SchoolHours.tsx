import Link from 'next/link';
import type { Section } from '@/lib/data';
import { q } from '@/lib/db';
import { taughtMinutes } from '@/lib/cbse';
import { STRAND_NAME, TARGET_HOURS, hrs, strandsFor } from '@/lib/cbse-rules';

/** Every section with its logged hours and what still needs marking. */
export default function SchoolHours({ sections }: { sections: Section[] }) {
  return (
    <div className="table-wrap"><table className="data"><thead><tr><th>Section</th><th>Teacher</th><th>Hours taught, of the hours CBSE suggests</th><th className="num">To mark</th><th /></tr></thead>
      <tbody>{sections.map(s => { const t = taughtMinutes(s.id), m = q.get<{ n: number }>(`SELECT COUNT(*) AS n FROM project_work w JOIN users u ON u.id = w.student_id WHERE u.section_id = ? AND w.submitted_at IS NOT NULL AND w.marked_at IS NULL`, s.id)!.n; return (
        <tr key={s.id}><td><b>Class {s.grade} · {s.name}</b></td><td className="small">{s.teacher_name ?? '—'}</td><td className="small">{strandsFor(s.grade).map(x => `${STRAND_NAME[x]} ${hrs(t[x])}/${TARGET_HOURS(s.grade)[x]}`).join(' · ')}</td><td className="num">{m || '—'}</td><td className="num"><Link className="btn small" href={`/classes/${s.id}/cbse`}>Open record</Link></td></tr>); })}</tbody></table></div>
  );
}
