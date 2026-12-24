import ActionForm from '@/components/ActionForm';
import { SKILL_INFO, type Skill } from '@/data/ct/kit';
import { OBS_LEVELS } from '@/lib/cbse-rules';
import type { ObsRow } from '@/lib/cbse';
import { when } from '@/components/ui';
import { deleteObservationAction } from '@/app/classes/cbse-actions';

export const Level = ({ n }: { n: number }) => <span className="small"><span className="lvl" aria-hidden="true">{[1, 2, 3, 4].map(i => <i key={i} className={i <= n ? 'on' : ''} />)}</span> {OBS_LEVELS[n - 1]}</span>;
export default function Observations({ rows, sectionId, manage }: { rows: ObsRow[]; sectionId: number; manage: boolean }) {
  if (!rows.length) return <p className="small muted">No notes yet.</p>;
  return (
    <div className="log-list">{rows.map(o => (
      <div className="log-item" key={o.id}><span className="small muted">{when(o.day)}</span>
        <div><b>{o.student_name ?? 'Whole class'}</b> · {SKILL_INFO[o.skill as Skill]?.name ?? o.skill} · <Level n={o.level} /><p style={{ whiteSpace: 'pre-wrap' }}>{o.note}</p>{o.by_name && <span className="small muted">{o.by_name}</span>}</div>
        {manage && <div className="no-print"><ActionForm action={deleteObservationAction} submit="Remove" className="row" buttonClass="btn small quiet"><input type="hidden" name="sectionId" value={sectionId} /><input type="hidden" name="id" value={o.id} /></ActionForm></div>}</div>))}</div>
  );
}
