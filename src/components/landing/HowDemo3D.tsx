'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Board3D from '@/components/lessons/Board3D';
import { flatten, parseBlocks, runOnBoard, type Block, type TraceStep } from '@/lib/blocks';
import { highlight, parse, runScript } from '@/lib/vincscript';

/**
 * "Write the code. Watch Vinc run it.": the three ways children code, each running live in its own 3D world.
 * The program's lines light up as Vinc follows them; then the next track plays.
 */
type Demo = { key: string; tab: string; who: string; theme: string; map: string[]; kind: 'blocks' | 'code'; code: string; note: string };
const DEMOS: Demo[] = [
  { key: 'junior', tab: 'Junior blocks', who: 'Classes 3–4', theme: 'meadow', kind: 'blocks', map: ['....#', '..*..', '#....', '.....', '>..#.'],
    code: 'step()\nstep()\nturnLeft()\nrepeat 3:\n  step()', note: 'Drag picture blocks. A repeat does the same thing again and again.' },
  { key: 'adventure', tab: 'Adventure code', who: 'Classes 5–8', theme: 'beach', kind: 'code', map: ['>..*', '....', '....', '*..*'],
    code: 'for side in range(4):\n    step(3)\n    turn_right()', note: 'Type real code. One loop walks all four sides of the square.' },
  { key: 'python', tab: 'Python Quest', who: 'Classes 5–8', theme: 'canyon', kind: 'code', map: ['.#..*', '.....', '..#..', '>....'],
    code: 'while not at_spark():\n    if blocked():\n        turn_left()\n    else:\n        step()', note: 'Vinc’s sensors decide: the same program works on any path.' }
];
const ICON: Record<string, string> = { step: '⬆', turnLeft: '↺', turnRight: '↻', jump: '⤴', repeat: '🔁' };
const NAME: Record<string, string> = { step: 'step', turnLeft: 'turn left', turnRight: 'turn right', jump: 'jump', repeat: 'repeat' };

function run(d: Demo): { trace: TraceStep[]; blocks: Block[] } {
  if (d.kind === 'blocks') { const blocks = parseBlocks(d.code); return { trace: runOnBoard(d.map, blocks).trace, blocks }; }
  return { trace: runScript(d.map, parse(d.code)).trace, blocks: [] };
}

export default function HowDemo3D() {
  const [i, setI] = useState(0);
  const [frame, setFrame] = useState(-1);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const d = DEMOS[i];
  const { trace, blocks } = useMemo(() => run(d), [d]);
  const flat = useMemo(() => flatten(blocks), [blocks]);
  const reduce = useRef(false);

  // Only animate while the demo is on screen.
  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = box.current; if (!el || !('IntersectionObserver' in window)) { setVisible(true); return; }
    const io = new IntersectionObserver(es => setVisible(es[0].isIntersecting), { threshold: 0.25 });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (reduce.current) { setFrame(trace.length - 1); return; }
    setFrame(-1);
    let f = -1, hold = 0;
    const t = setInterval(() => {
      if (f < trace.length - 1) { f++; setFrame(f); return; }
      if (++hold > 6) { clearInterval(t); setI(n => (n + 1) % DEMOS.length); }
    }, 480);
    return () => clearInterval(t);
  }, [i, trace, visible]);

  const step = trace[frame];
  const line = step?.line ?? null;
  const done = frame >= 0 && frame === trace.length - 1;
  const lines = d.code.split('\n');

  return (
    <div className="hd" ref={box} aria-label="Three short programs, each running in its own 3D world">
      <div className="hd-tabs" role="tablist" aria-label="Ways to code">
        {DEMOS.map((x, k) => (
          <button key={x.key} type="button" role="tab" aria-selected={k === i} className={'hd-tab' + (k === i ? ' on' : '')} onClick={() => setI(k)}>
            <b>{k + 1}. {x.tab}</b><span>{x.who}</span>
            {k === i && <i className="hd-progress" style={{ width: `${trace.length ? Math.max(0, frame + 1) / trace.length * 100 : 0}%` }} />}
          </button>
        ))}
      </div>
      <div className="hd-body">
        <div className={'hd-code' + (d.kind === 'blocks' ? ' blocks' : '')} key={d.key}>
          <div className="hd-bar"><span /><span /><span /> <b>{d.kind === 'blocks' ? 'my blocks' : d.key === 'python' ? 'quest.py' : 'adventure.py'}</b></div>
          {d.kind === 'blocks'
            ? flat.map((b, k) => (
              <div key={b.id} className={'hd-block b-' + b.t + (line === k + 1 ? ' on' : '') + (k > 3 ? ' inner' : '')} style={{ animationDelay: k * 90 + 'ms' }}>
                <span aria-hidden="true">{ICON[b.t]}</span>{b.t === 'repeat' ? `repeat ${(b as Extract<Block, { t: 'repeat' }>).n} times` : NAME[b.t]}
              </div>
            ))
            : lines.map((l, k) => (
              <div key={k} className={'hd-line' + (line === k + 1 ? ' on' : '')} style={{ animationDelay: k * 90 + 'ms' }}>
                <span className="ln">{k + 1}</span><code>{highlight(l).map(([t, c], j) => <span key={j} className={c}>{t}</span>)}</code>
              </div>
            ))}
          <p className="hd-note">{d.note}</p>
        </div>
        <div className={'hd-stage gm-theme-' + d.theme}>
          <Board3D map={d.map} trace={trace} frame={frame} won={done} stepMs={430} theme={d.theme} className="hd-board" hint={false} />
          <div className={'hd-win' + (done ? ' show' : '')}>★★★ Spark collected!</div>
        </div>
      </div>
    </div>
  );
}
