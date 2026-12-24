import type { Show } from '@/data/ct/kit';

/** Pictures for the thinking puzzles. No state, so the same drawings work on the server, in the player and in print. */
export function Cells({ p, size = 26 }: { p: string; size?: number }) {
  const rows = p.split('|'), w = Math.max(...rows.map(r => r.length));
  const says = rows.map((r, i) => `row ${i + 1}: ${r.split('').map(c => (c === '#' ? 'filled' : c === '?' ? 'covered' : 'empty')).join(', ')}`).join('; ');
  return (
    <svg className="lc-cells" role="img" aria-label={`Grid, ${says}`} width={w * size} height={rows.length * size} viewBox={`0 0 ${w * 10} ${rows.length * 10}`}>
      {rows.flatMap((r, y) => r.split('').map((c, x) => (
        <g key={`${x}-${y}`}>
          <rect x={x * 10 + 0.5} y={y * 10 + 0.5} width={9} height={9} rx={1.4} className={c === '#' ? 'on' : c === '?' ? 'hid' : 'off'} />
          {c === '?' && <text x={x * 10 + 5} y={y * 10 + 7.4} textAnchor="middle" className="q">?</text>}
        </g>
      )))}
    </svg>
  );
}

/** Towers of cubes seen from the front right, from above. h[row][column], back row first. */
export function Cubes({ h }: { h: number[][] }) {
  const S = 26, dx = S * 0.866, dy = S * 0.5, rows = h.length, cols = h[0].length, top = Math.max(...h.flat());
  const P = (c: number, r: number, z: number): [number, number] => [(c - r) * dx, (c + r) * dy - z * S];
  const poly = (...pts: [number, number][]) => pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
  const list = h.flatMap((row, r) => row.flatMap((n, c) => Array.from({ length: n }, (_, z) => ({ r, c, z })))).sort((a, b) => a.r + a.c - b.r - b.c || a.z - b.z);
  const x0 = -rows * dx - 30, x1 = cols * dx + 8, y0 = -top * S - 6, y1 = (rows + cols) * dy + 26, front = P(cols / 2, rows, 0);
  const says = `Cube towers. ${h.map((r, i) => `${i === 0 ? 'Back' : i === rows - 1 ? 'Front' : 'Middle'} row, left to right: ${r.join(', ')} cubes high`).join('. ')}.`;
  return (
    <svg className="lc-cubes" role="img" aria-label={says} width={(x1 - x0) * 1.25} height={(y1 - y0) * 1.25} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`}>
      <polygon className="ground" points={poly(P(0, 0, 0), P(cols, 0, 0), P(cols, rows, 0), P(0, rows, 0))} />
      {list.map(({ r, c, z }) => (
        <g key={`${r}-${c}-${z}`}>
          <polygon className="t" points={poly(P(c, r, z + 1), P(c + 1, r, z + 1), P(c + 1, r + 1, z + 1), P(c, r + 1, z + 1))} />
          <polygon className="f" points={poly(P(c, r + 1, z + 1), P(c + 1, r + 1, z + 1), P(c + 1, r + 1, z), P(c, r + 1, z))} />
          <polygon className="s" points={poly(P(c + 1, r, z + 1), P(c + 1, r + 1, z + 1), P(c + 1, r + 1, z), P(c + 1, r, z))} />
        </g>
      ))}
      <text className="lbl" x={front[0] - 14} y={front[1] + 18} textAnchor="middle">↗ front</text>
    </svg>
  );
}

const FACING = '^>v<';
function Board({ map, moves }: { map: string[]; moves?: string }) {
  const g = map.map(r => r.split(''));
  return (
    <div className="lc-board-wrap">
      <div className="lc-board" role="img" aria-label={`Board with columns A to ${'ABCDEFGH'[g[0].length - 1]} and rows 1 to ${g.length}. ${g.flatMap((r, y) => r.map((c, x) => (FACING.includes(c) ? `Start at ${'ABCDEFGH'[x]}${y + 1}, facing ${['up', 'right', 'down', 'left'][FACING.indexOf(c)]}` : ''))).join('')}`} style={{ gridTemplateColumns: `22px repeat(${g[0].length}, 38px)` }}>
        <span />{g[0].map((_, x) => <span key={x} className="lb">{'ABCDEFGH'[x]}</span>)}
        {g.map((r, y) => [<span key={`r${y}`} className="lb">{y + 1}</span>, ...r.map((c, x) => <span key={`${x}-${y}`} className={'c' + (c === '#' ? ' wall' : '')}>{FACING.includes(c) ? <b>{'▲▶▼◀'[FACING.indexOf(c)]}</b> : c === '.' || c === '#' ? '' : c}</span>)])}
      </div>
      {moves && <ol className="lc-moves" aria-label="Moves">{moves.split('').map((m, i) => <li key={i} className={m}>{m === 'F' ? '↑ forward' : m === 'L' ? '↶ left' : '↷ right'}</li>)}</ol>}
    </div>
  );
}

export default function PuzzleShow({ show }: { show: Show }) {
  switch (show.t) {
    case 'seq': return <ol className="lc-seq">{show.items.map((x, i) => <li key={i} className={x === '?' ? 'miss' : undefined}>{x}</li>)}</ol>;
    case 'table': return <div className="table-wrap"><table className="lc-table"><tbody>{show.rows.map((r, i) => <tr key={i}>{r.map((c, k) => (i === 0 || k === 0 ? <th key={k} scope={i === 0 ? 'col' : 'row'}>{c}</th> : <td key={k} className={c === '?' ? 'miss' : undefined}>{c}</td>))}</tr>)}</tbody></table></div>;
    case 'cells': return <Cells p={show.p} />;
    case 'cubes': return <Cubes h={show.h} />;
    case 'board': return <Board map={show.map} moves={show.moves} />;
    case 'art': return <div className="lc-art">{show.lines.map((l, i) => <div key={i}>{l}</div>)}</div>;
  }
}
export const OptionText = ({ o, size }: { o: string; size?: number }) => (o.startsWith('@') ? <Cells p={o.slice(1)} size={size ?? 20} /> : <>{o}</>);
