import { RUBRIC, RUBRIC_LEVELS, RUBRIC_MAX } from '@/data/projects';

/** The project rubric. With marks, the chosen level of each row is highlighted and the total shown. */
export default function RubricTable({ marks }: { marks?: Record<string, number> }) {
  return (
    <>
      <div className="table-wrap"><table className="data rubric"><thead><tr><th>Criterion</th>{RUBRIC_LEVELS.map((l, i) => <th key={l}>{i + 1} · {l}</th>)}</tr></thead>
        <tbody>{RUBRIC.map(r => <tr key={r.id}><td><b>{r.name}</b></td>{r.levels.map((l, i) => <td key={i} className={marks?.[r.id] === i + 1 ? 'got' : undefined}>{marks?.[r.id] === i + 1 && <b aria-label="Level reached">✓ </b>}{l}</td>)}</tr>)}</tbody></table></div>
      {marks && <p><b>Total: {Object.values(marks).reduce((a, b) => a + b, 0)} of {RUBRIC_MAX}</b></p>}
    </>
  );
}
