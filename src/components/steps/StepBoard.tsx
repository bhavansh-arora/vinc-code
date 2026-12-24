'use client';
/** A light, flat board for questions and extra steps. Squares can be buttons, so it works by tap, mouse and keyboard. */
import { useMemo, useRef } from 'react';
import type { TraceStep } from '@/lib/blocks';

const TILE: Record<string, string> = { r: 'red', g: 'green', b: 'blue' };
export interface Cell { r: number; c: number }
const same = (a: Cell | null | undefined, r: number, c: number) => !!a && a.r === r && a.c === c;

/** Vinc seen from above: the eyes and the arrow show which way Vinc looks. */
function TopVinc() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="4" y="13" width="7" height="24" rx="3" fill="#3A2416" /><rect x="37" y="13" width="7" height="24" rx="3" fill="#3A2416" />
      <rect x="9" y="9" width="30" height="32" rx="9" fill="#F0A83A" stroke="#7A4A0C" strokeWidth="2.5" />
      <rect x="13" y="12" width="22" height="11" rx="5" fill="#2B1A10" /><circle cx="19" cy="17.5" r="2.8" fill="#8EF0E0" /><circle cx="29" cy="17.5" r="2.8" fill="#8EF0E0" />
      <path d="M24 1 L31 9 H17 Z" fill="#E9558E" stroke="#7D1F49" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="24" cy="32" r="4.5" fill="#FFF3D6" stroke="#7A4A0C" strokeWidth="1.5" />
    </svg>
  );
}

export default function StepBoard({ map, trace = [], frame = -1, picked, truth, onPick, label = 'Board' }: {
  map: string[]; trace?: TraceStep[]; frame?: number; picked?: Cell | null; truth?: Cell | null; onPick?: (c: Cell) => void; label?: string;
}) {
  const start = useMemo(() => { for (let r = 0; r < map.length; r++) for (let c = 0; c < map[r].length; c++) { const i = '^>v<'.indexOf(map[r][c]); if (i >= 0) return { r, c, d: i }; } return { r: 0, c: 0, d: 1 }; }, [map]);
  const cur = frame >= 0 && trace[frame] ? trace[Math.min(frame, trace.length - 1)] : { ...start, a: 'start' };
  const got = useMemo(() => { const s = new Set<string>(); for (let i = 0; i <= frame && i < trace.length; i++) s.add(trace[i].r + ',' + trace[i].c); return s; }, [trace, frame]);
  // Keep turning the short way: 3 → 0 must not spin all the way back.
  const angle = useRef(start.d * 90), lastMap = useRef(map);
  if (lastMap.current !== map) { lastMap.current = map; angle.current = start.d * 90; }
  const diff = (((cur.d * 90 - angle.current) % 360) + 540) % 360 - 180; angle.current += diff;
  const cols = map[0].length, rows = map.length;
  return (
    <div className="dl-board" style={{ ['--cols' as string]: cols, ['--rows' as string]: rows }} role={onPick ? 'group' : 'img'} aria-label={label}>
      {map.flatMap((row, r) => [...row].map((ch, c) => {
        const k = r + ',' + c, crate = ch === '#', spark = ch === '*';
        const cls = 'dl-cell' + ((r + c) % 2 ? ' odd' : '') + (crate ? ' crate' : '') + (TILE[ch] ? ' t-' + TILE[ch] : '') + (same(picked, r, c) ? ' picked' : '') + (same(truth, r, c) ? ' truth' : '');
        const inside = <>{spark && <span className={'dl-spark' + (got.has(k) ? ' got' : '')} aria-hidden="true">✦</span>}{same(picked, r, c) && <span className="dl-flag" aria-hidden="true">🚩</span>}</>;
        const what = `Row ${r + 1}, column ${c + 1}${crate ? ', crate' : spark ? ', spark' : ''}${start.r === r && start.c === c ? ', Vinc starts here' : ''}`;
        return onPick && !crate ? <button key={k} type="button" className={cls} onClick={() => onPick({ r, c })} aria-label={what} aria-pressed={same(picked, r, c)}>{inside}</button>
          : <span key={k} className={cls}>{inside}</span>;
      }))}
      <span className={'dl-vinc' + (cur.a === 'bump' ? ' bump' : cur.a === 'jump' ? ' jump' : '')} style={{ left: `calc(${cur.c} * (100% / var(--cols)))`, top: `calc(${cur.r} * (100% / var(--rows)))` }} aria-hidden="true">
        <span style={{ transform: `rotate(${angle.current}deg)` }}><TopVinc /></span>
      </span>
    </div>
  );
}
