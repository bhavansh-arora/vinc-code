'use client';
import { useState } from 'react';
import { sfx } from '@/components/play/fx';

type Kind = 'bar' | 'line' | 'pie';
const START = [{ label: 'Summer', value: 12 }, { label: 'Monsoon', value: 17 }, { label: 'Winter', value: 9 }];
const nice = (m: number) => { const p = 10 ** Math.floor(Math.log10(m)), k = m / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 4 ? 4 : k <= 5 ? 5 : k <= 8 ? 8 : 10) * p; };
const fmt = (n: number) => (Number.isInteger(n) ? n.toLocaleString('en-IN') : n.toFixed(1));

/** Students type a small table and see it as a bar chart, a line graph or a pie chart. Nothing leaves the page. */
export default function ChartLab({ onDone, trick }: { onDone: () => void; trick: boolean }) {
  const [rows, setRows] = useState(START), [kind, setKind] = useState<Kind>('bar'), [title, setTitle] = useState('Our favourite season'), [unit, setUnit] = useState('students');
  const [cut, setCut] = useState(false), [seen, setSeen] = useState<Kind[]>(['bar']), [hot, setHot] = useState<number | null>(null);
  const good = rows.filter(r => r.label.trim() && r.value >= 0), max = Math.max(1, ...good.map(r => r.value)), min = Math.min(...good.map(r => r.value)), total = good.reduce((t, r) => t + r.value, 0);
  const base = cut && kind !== 'pie' && max > min ? Math.max(0, min - (max - min) * 0.15) : 0, top = base ? max : nice(max);
  const W = 520, H = 280, L = 56, B = 40, T = 16, iw = W - L - 12, ih = H - T - B, Y = (v: number) => T + ih - (v - base) / (top - base) * ih, slot = iw / Math.max(1, good.length), X = (i: number) => L + slot * (i + 0.5), bw = Math.min(24, slot * 0.6);
  const choose = (k: Kind) => { setKind(k); setHot(null); sfx('pop'); if (!seen.includes(k)) { const s = [...seen, k]; setSeen(s); if (s.length === 3 && good.length >= 3) { sfx('win'); onDone(); } } };
  const edit = (i: number, p: Partial<(typeof START)[number]>) => setRows(r => r.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const short = (s: string) => (s.length > Math.floor(slot / 7) ? s.slice(0, Math.max(3, Math.floor(slot / 7) - 1)) + '…' : s);
  let ang = -Math.PI / 2;
  const slices = good.map(r => { const a0 = ang, a1 = (ang += (total ? r.value / total : 0) * Math.PI * 2); return { ...r, a0, a1 }; });
  const arc = (a0: number, a1: number) => (a1 - a0 > Math.PI * 2 - 1e-6 ? 'M140,20 A110,110 0 1 1 139.9,20 Z' : `M140,130 L${140 + 110 * Math.cos(a0)},${130 + 110 * Math.sin(a0)} A110,110 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${140 + 110 * Math.cos(a1)},${130 + 110 * Math.sin(a1)} Z`);
  const says = `${title}: ${good.map(r => `${r.label} ${fmt(r.value)} ${unit}`).join(', ')}`;
  const Tip = ({ i }: { i: number }) => { const t = `${good[i].label}: ${fmt(good[i].value)} ${unit}`, w = Math.max(70, t.length * 7 + 14), x = Math.max(L, Math.min(W - w - 4, X(i) - w / 2)), y = Math.max(2, Y(good[i].value) - 44); return <g pointerEvents="none"><rect className="tipbox" x={x} y={y} width={w} height={24} rx={6} /><text className="tip" x={x + w / 2} y={y + 16} textAnchor="middle">{t}</text></g>; };
  return (
    <div className="lab-chart">
      <div className="stack" style={{ gap: 10 }}>
        <div className="field"><label htmlFor="ct">Title</label><input id="ct" className="input" maxLength={50} value={title} onChange={e => setTitle(e.target.value)} /></div>
        <table className="lab-rows"><thead><tr><th>Label</th><th>Number of <input aria-label="Unit" className="input" maxLength={14} value={unit} onChange={e => setUnit(e.target.value)} /></th><th /></tr></thead><tbody>
          {rows.map((r, i) => <tr key={i}><td><input className="input" aria-label={`Label ${i + 1}`} maxLength={16} value={r.label} onChange={e => edit(i, { label: e.target.value })} /></td><td><input className="input" aria-label={`Number ${i + 1}`} type="number" min={0} max={100000} value={r.value} onChange={e => edit(i, { value: Math.max(0, Math.min(100000, Number(e.target.value) || 0)) })} /></td><td><button type="button" className="btn small quiet" aria-label={`Remove row ${i + 1}`} disabled={rows.length <= 2} onClick={() => { setHot(null); setRows(x => x.filter((_, k) => k !== i)); }}>✕</button></td></tr>)}</tbody></table>
        {rows.length < 6 && <div><button type="button" className="btn small" onClick={() => setRows(r => [...r, { label: `Item ${r.length + 1}`, value: 5 }])}>+ Add a row</button></div>}
      </div>
      <div className="stack" style={{ gap: 10 }}>
        <div className="row" role="group" aria-label="Kind of chart">{(['bar', 'line', 'pie'] as Kind[]).map(k => <button type="button" key={k} aria-pressed={kind === k} className={'btn small' + (kind === k ? ' primary' : '')} onClick={() => choose(k)}>{k === 'bar' ? 'Bar chart' : k === 'line' ? 'Line graph' : 'Pie chart'}{seen.includes(k) ? ' ✓' : ''}</button>)}</div>
        <figure className="lab-plot"><figcaption><b>{title || 'Give your chart a title'}</b></figcaption>
          {kind === 'pie' ? (
            <div className="lab-pie"><svg viewBox="0 0 280 260" role="img" aria-label={says} onPointerLeave={() => setHot(null)}>{slices.map((s, i) => (s.value ? <path key={i} className={`slice p${i + 1}${hot === i ? ' hot' : ''}`} d={arc(s.a0, s.a1)} onPointerEnter={() => setHot(i)} /> : null))}</svg>
              <ul>{slices.map((s, i) => <li key={i} className={hot === i ? 'hot' : ''}><i className={`p${i + 1}`} />{s.label}<b>{total ? Math.round(s.value / total * 100) : 0}%</b><span className="small muted">{fmt(s.value)}</span></li>)}</ul></div>
          ) : (
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={says} onPointerLeave={() => setHot(null)}>
              {[0, 0.25, 0.5, 0.75, 1].map(f => { const v = base + (top - base) * f; return <g key={f}><line className="grid" x1={L} x2={W - 12} y1={Y(v)} y2={Y(v)} /><text className="ax" x={L - 8} y={Y(v) + 4} textAnchor="end">{fmt(v)}</text></g>; })}
              {good.map((r, i) => <text key={i} className="ax" x={X(i)} y={H - 18} textAnchor="middle">{short(r.label)}</text>)}
              {kind === 'bar' ? good.map((r, i) => { const y = Y(r.value), h = Math.max(0, T + ih - y), k = Math.min(4, h); return <g key={i}><path className="mark" d={`M${X(i) - bw / 2},${y + h} v${-(h - k)} q0,${-k} ${k},${-k} h${bw - 2 * k} q${k},0 ${k},${k} v${h - k} z`} /><text className="val" x={X(i)} y={y - 5} textAnchor="middle">{fmt(r.value)}</text></g>; })
                : <><polyline className="line" points={good.map((r, i) => `${X(i)},${Y(r.value)}`).join(' ')} />{good.map((r, i) => <circle key={i} className="dot" cx={X(i)} cy={Y(r.value)} r={5} />)}</>}
              {good.map((_, i) => <rect key={i} className="hit" x={L + slot * i} y={T} width={slot} height={ih} onPointerEnter={() => setHot(i)} />)}
              {hot !== null && good[hot] && <Tip i={hot} />}
            </svg>)}
        </figure>
        {trick && kind !== 'pie' && <label className="choice"><input type="checkbox" checked={cut} onChange={e => setCut(e.target.checked)} /> Glitch&apos;s trick: do not start at zero</label>}
        <p className="small muted">{cut && kind !== 'pie' ? `Look at the numbers on the left: they start at ${fmt(base)}, so small differences look huge.` : kind === 'bar' ? 'Bars compare amounts.' : kind === 'line' ? 'Lines show change over time. Does your data go in order, like days or months? If not, bars are better.' : 'A pie shows parts of one whole. It only makes sense if everyone is counted once.'} {seen.length < 3 ? 'Look at all three charts to finish this lab.' : ''}</p>
      </div>
    </div>
  );
}
