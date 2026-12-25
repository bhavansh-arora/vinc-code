import { LAB_PARTS } from '@/data/ailab';
import { talkAbout, type LabStudent } from '@/lib/ailab/progress';

/** A class in the AI Lab: who has finished what, and which mission to talk about. Needs ailab.css. */
export default function LabTable({ rows }: { rows: LabStudent[] }) {
  const talk = talkAbout(rows);
  return <>
    <div className="table-wrap"><table className="data al-table"><thead><tr><th>Student</th>{LAB_PARTS.map(p => <th key={p.id} title={p.title}><span aria-hidden="true">{p.icon}</span><span className="al-sr">{p.title}</span></th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.id}><td>{r.name}</td>{LAB_PARTS.map(p => { const d = r.done.find(x => x.id === p.id); return <td key={p.id}>{d ? <span className="al-yes">★{d.tries > 1 && <small aria-hidden="true">{d.tries}</small>}<span className="al-sr"> done{d.tries > 1 ? `, ${d.tries} tries at the question` : ''}</span></span> : <span className="muted">·<span className="al-sr"> not yet</span></span>}</td>; })}</tr>)}
        <tr className="al-sum"><td>Class</td>{LAB_PARTS.map(p => <td key={p.id}>{rows.filter(r => r.done.some(x => x.id === p.id)).length}/{rows.length}</td>)}</tr></tbody></table></div>
    <p className="small muted">★ finished. A small number shows how many tries the last question took.</p>
    {talk && <div className="al-talk"><b>Talk about it in class: {talk.m.icon} {talk.m.title}</b><p>{talk.m.talk}</p><p className="small muted">{talk.done} of {rows.length} have finished this mission{talk.hard ? `, and ${talk.hard} needed more than one try at its question` : ''}. The idea behind it: {talk.m.idea}</p></div>}
  </>;
}
